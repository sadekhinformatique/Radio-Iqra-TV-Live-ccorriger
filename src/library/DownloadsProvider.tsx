import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  deleteDownloadedFile,
  downloadedFileExists,
  startDownload,
  type DownloadHandle,
} from '@/offline/downloadFile';
import {
  loadDownloadsIndex,
  pruneDownloadsIndex,
  saveDownloadsIndex,
  type DownloadEntry,
  type DownloadsIndex,
} from '@/storage/library';

export type DownloadResult = 'done' | 'failed' | 'cancelled' | 'storage-error' | 'busy';
export type DownloadError = 'download' | 'storage' | 'cancelled';

export interface ActiveDownload {
  trackId: string;
  /** 0–1, ou `null` si la taille totale n'est pas communiquée. */
  progress: number | null;
}

export interface DownloadInput {
  trackId: string;
  title: string;
  artist: string;
  url: string;
}

export interface DownloadsContextValue {
  downloads: DownloadsIndex;
  hydrated: boolean;
  active: ActiveDownload | null;
  lastError: DownloadError | null;
  totalSize: number;
  download: (input: DownloadInput) => Promise<DownloadResult>;
  cancel: () => void;
  /** Supprime le fichier et l'entrée ; `false` si le stockage a échoué. */
  remove: (trackId: string) => Promise<boolean>;
  /** Supprime tous les téléchargements ; `false` si un téléchargement est en cours ou si le stockage a échoué. */
  removeAll: () => Promise<boolean>;
  clearError: () => void;
}

const DownloadsContext = createContext<DownloadsContextValue | null>(null);

function isAbortError(error: unknown): boolean {
  return error instanceof Error && (error.name === 'AbortError' || error.message.includes('cancel'));
}

/** Téléchargements hors ligne : une seule tâche à la fois, progression réelle, annulation. */
export function DownloadsProvider({ children }: PropsWithChildren) {
  const [downloads, setDownloads] = useState<DownloadsIndex>({});
  const [hydrated, setHydrated] = useState(false);
  const [active, setActive] = useState<ActiveDownload | null>(null);
  const [lastError, setLastError] = useState<DownloadError | null>(null);
  const indexRef = useRef<DownloadsIndex>({});
  const handleRef = useRef<DownloadHandle | null>(null);
  const activeRef = useRef<ActiveDownload | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadDownloadsIndex()
      .then((index) => {
        if (cancelled) return;
        // Réconciliation : un fichier absent de l'appareil ne reste pas listé.
        const reconciled = pruneDownloadsIndex(index, downloadedFileExists);
        indexRef.current = reconciled;
        setDownloads(reconciled);
        if (Object.keys(reconciled).length !== Object.keys(index).length) {
          void saveDownloadsIndex(reconciled).catch(() => undefined);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const download = useCallback(async (input: DownloadInput): Promise<DownloadResult> => {
    if (handleRef.current !== null) return 'busy';
    setLastError(null);
    const handle = startDownload({
      url: input.url,
      trackId: input.trackId,
      onProgress: (progress) => {
        const next = { trackId: input.trackId, progress };
        activeRef.current = next;
        setActive(next);
      },
    });
    handleRef.current = handle;
    activeRef.current = { trackId: input.trackId, progress: null };
    setActive(activeRef.current);

    try {
      const outcome = await handle.promise;
      const entry: DownloadEntry = {
        trackId: input.trackId,
        title: input.title,
        artist: input.artist,
        fileUri: outcome.fileUri,
        size: outcome.size,
        downloadedAt: Date.now(),
      };
      const next = { ...indexRef.current, [input.trackId]: entry };
      try {
        await saveDownloadsIndex(next);
      } catch {
        deleteDownloadedFile(outcome.fileUri);
        setLastError('storage');
        return 'storage-error';
      }
      indexRef.current = next;
      setDownloads(next);
      return 'done';
    } catch (error) {
      deleteDownloadedFile(handle.fileUri);
      if (isAbortError(error)) {
        setLastError('cancelled');
        return 'cancelled';
      }
      setLastError('download');
      return 'failed';
    } finally {
      handleRef.current = null;
      activeRef.current = null;
      setActive(null);
    }
  }, []);

  const cancel = useCallback((): void => {
    handleRef.current?.cancel();
  }, []);

  const remove = useCallback(async (trackId: string): Promise<boolean> => {
    if (activeRef.current?.trackId === trackId) return false;
    const entry = indexRef.current[trackId];
    if (entry === undefined) return true;
    const next = { ...indexRef.current };
    delete next[trackId];
    try {
      await saveDownloadsIndex(next);
    } catch {
      setLastError('storage');
      return false;
    }
    indexRef.current = next;
    setDownloads(next);
    try {
      deleteDownloadedFile(entry.fileUri);
    } catch {
      // Le fichier sera réconcilié au prochain lancement.
    }
    return true;
  }, []);

  const removeAll = useCallback(async (): Promise<boolean> => {
    if (activeRef.current !== null) return false;
    const entries = Object.values(indexRef.current);
    if (entries.length === 0) return true;
    try {
      await saveDownloadsIndex({});
    } catch {
      setLastError('storage');
      return false;
    }
    indexRef.current = {};
    setDownloads({});
    for (const entry of entries) {
      try {
        deleteDownloadedFile(entry.fileUri);
      } catch {
        // Le fichier sera réconcilié au prochain lancement.
      }
    }
    return true;
  }, []);

  const clearError = useCallback((): void => setLastError(null), []);

  const totalSize = useMemo(
    () => Object.values(downloads).reduce((sum, entry) => sum + entry.size, 0),
    [downloads],
  );

  const value = useMemo<DownloadsContextValue>(
    () => ({
      downloads,
      hydrated,
      active,
      lastError,
      totalSize,
      download,
      cancel,
      remove,
      removeAll,
      clearError,
    }),
    [downloads, hydrated, active, lastError, totalSize, download, cancel, remove, removeAll, clearError],
  );

  return <DownloadsContext.Provider value={value}>{children}</DownloadsContext.Provider>;
}

export function useDownloads(): DownloadsContextValue {
  const value = useContext(DownloadsContext);
  if (value === null) throw new Error('useDownloads doit être utilisé dans <DownloadsProvider>.');
  return value;
}
