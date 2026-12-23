/**
 * Client HTTP minimal de l'API de la station.
 * - HTTPS obligatoire ;
 * - délai maximal explicite (AbortController) ;
 * - erreurs typées, jamais de payload non validé transmis à l'interface.
 * Aucune clé, aucun secret : l'API AzuraCast de la station est publique.
 */

export type ApiErrorKind =
  | 'invalid-url'
  | 'http'
  | 'invalid-payload'
  | 'timeout'
  | 'aborted'
  | 'network';

export interface ApiErrorOptions {
  status?: number;
  cause?: unknown;
}

/** Erreur de récupération typée, affichable selon sa nature. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | undefined;

  constructor(kind: ApiErrorKind, message: string, options: ApiErrorOptions = {}) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    this.name = 'ApiError';
    this.kind = kind;
    this.status = options.status;
  }
}

export interface FetchJsonOptions {
  /** Délai maximal en millisecondes (défaut : 15 s). */
  timeoutMs?: number;
  /** Signal d'annulation fourni par l'appelant (démontage d'écran, etc.). */
  signal?: AbortSignal;
}

export const DEFAULT_API_TIMEOUT_MS = 15_000;

/** Récupère une réponse JSON d'une URL HTTPS de la station, avec délai maximal. */
export async function fetchJson(
  url: string,
  { timeoutMs = DEFAULT_API_TIMEOUT_MS, signal }: FetchJsonOptions = {},
): Promise<unknown> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new ApiError('invalid-url', `URL invalide : ${url}`);
  }
  if (parsedUrl.protocol !== 'https:') {
    throw new ApiError('invalid-url', 'Seules les URLs HTTPS sont autorisées.');
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const forwardAbort = (): void => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', forwardAbort);
  }

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new ApiError('http', `Réponse HTTP ${response.status}`, { status: response.status });
    }
    try {
      return (await response.json()) as unknown;
    } catch (error) {
      throw new ApiError('invalid-payload', 'La réponse n’est pas un JSON valide.', {
        cause: error,
      });
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (timedOut) throw new ApiError('timeout', 'Délai de réponse dépassé.', { cause: error });
    if (signal?.aborted) throw new ApiError('aborted', 'Requête annulée.', { cause: error });
    throw new ApiError('network', 'Réseau indisponible.', { cause: error });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', forwardAbort);
  }
}
