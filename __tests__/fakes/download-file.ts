/**
 * Double du module de téléchargement natif (`expo-file-system`) pour Jest :
 * aucune opération de fichier réelle, tâche contrôlable depuis les tests.
 */

export const DOWNLOADS_DIRECTORY_NAME = 'emissions';

interface FakeFile {
  fileUri: string;
  size: number;
}

const files = new Map<string, FakeFile>();

interface FakeControls {
  resolve: ((size?: number) => void) | null;
  reject: ((error: Error) => void) | null;
  onProgress: ((progress: number | null) => void) | null;
}

let controls: FakeControls = { resolve: null, reject: null, onProgress: null };

export function sanitizeFileSegment(value: string): string {
  return value.replace(/[^A-Za-z0-9_-]/g, '_');
}

export function startDownload({
  trackId,
  onProgress,
}: {
  url: string;
  trackId: string;
  onProgress?: (progress: number | null) => void;
}) {
  const fileUri = `file:///documents/emissions/${sanitizeFileSegment(trackId)}.mp3`;
  let resolvePromise!: (value: FakeFile) => void;
  let rejectPromise!: (error: Error) => void;
  const promise = new Promise<FakeFile>((resolve, reject) => {
    resolvePromise = resolve;
    rejectPromise = reject;
  });
  controls = {
    resolve: (size = 2048) => {
      const file = { fileUri, size };
      files.set(fileUri, file);
      resolvePromise(file);
    },
    reject: rejectPromise,
    onProgress: onProgress ?? null,
  };
  return {
    fileUri,
    promise,
    cancel: () => {
      const error = new Error('Téléchargement annulé.');
      error.name = 'AbortError';
      rejectPromise(error);
    },
  };
}

export function downloadedFileExists(fileUri: string): boolean {
  return files.has(fileUri);
}

export function deleteDownloadedFile(fileUri: string): void {
  files.delete(fileUri);
}

/** Simule une progression réelle (0–1 ou null si taille inconnue). */
export function simulateDownloadProgress(progress: number | null): void {
  controls.onProgress?.(progress);
}

/** Termine la tâche en cours avec la taille donnée. */
export function resolveFakeDownload(size?: number): void {
  controls.resolve?.(size);
}

/** Fait échouer la tâche en cours. */
export function rejectFakeDownload(): void {
  controls.reject?.(new Error('Échec réseau simulé.'));
}

export function resetFakeDownloadFile(): void {
  files.clear();
  controls = { resolve: null, reject: null, onProgress: null };
}
