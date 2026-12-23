import { Directory, DownloadTask, File, Paths } from 'expo-file-system';

/**
 * Téléchargements des émissions vers le stockage durable de l'application
 * (`expo-file-system`, API File/Directory/DownloadTask du SDK 58).
 * Isolé dans ce module pour rester testable par substitution.
 */

export const DOWNLOADS_DIRECTORY_NAME = 'emissions';

/** Nettoie un identifiant pour en faire un nom de fichier sûr. */
export function sanitizeFileSegment(value: string): string {
  return value.replace(/[^A-Za-z0-9_-]/g, '_');
}

function downloadsDirectory(): Directory {
  const directory = new Directory(Paths.document, DOWNLOADS_DIRECTORY_NAME);
  if (!directory.exists) directory.create();
  return directory;
}

export interface DownloadRequest {
  url: string;
  trackId: string;
  /** Progression 0–1, ou `null` quand la taille totale est inconnue. */
  onProgress?: (progress: number | null) => void;
}

export interface DownloadOutcome {
  fileUri: string;
  size: number;
}

export interface DownloadHandle {
  fileUri: string;
  promise: Promise<DownloadOutcome>;
  cancel: () => void;
}

/** Démarre un téléchargement annulable avec progression réelle. */
export function startDownload({ url, trackId, onProgress }: DownloadRequest): DownloadHandle {
  const directory = downloadsDirectory();
  const target = new File(directory, `${sanitizeFileSegment(trackId)}.mp3`);
  if (target.exists) target.delete();

  const controller = new AbortController();
  const task = new DownloadTask(url, target, {
    signal: controller.signal,
    onProgress: ({ bytesWritten, totalBytes }) => {
      onProgress?.(totalBytes > 0 ? Math.min(1, bytesWritten / totalBytes) : null);
    },
  });

  const promise = task.downloadAsync().then((file) => {
    if (file === null) throw new Error('Téléchargement interrompu.');
    return { fileUri: file.uri, size: file.size };
  });

  return {
    fileUri: target.uri,
    promise,
    cancel: () => {
      controller.abort();
      task.cancel();
    },
  };
}

export function downloadedFileExists(fileUri: string): boolean {
  try {
    return new File(fileUri).exists;
  } catch {
    return false;
  }
}

export function deleteDownloadedFile(fileUri: string): void {
  const file = new File(fileUri);
  if (file.exists) file.delete();
}
