import type { BackendError, BackendResult } from "@transport/shared";

export type BackendStateKind = "loading" | "empty" | "denied" | "error";

export type BackendState = {
  kind: BackendStateKind;
  message: string;
};

export function loadingState(message = "Loading backend data..."): BackendState {
  return { kind: "loading", message };
}

export function emptyState(message = "No backend data is available yet."): BackendState {
  return { kind: "empty", message };
}

export function mapBackendErrorState(error: BackendError): BackendState {
  if (error.code === "DENIED" || error.code === "UNAUTHENTICATED") {
    return {
      kind: "denied",
      message: error.message || "This session is not allowed to load that backend data."
    };
  }

  return {
    kind: "error",
    message: error.message || "Backend data could not be loaded."
  };
}

export function mapBackendResultState<T>(
  result: BackendResult<T[]>,
  emptyMessage = "No backend records matched this view."
): BackendState | undefined {
  if (!result.ok) {
    return mapBackendErrorState(result.error);
  }

  return result.data.length === 0 ? emptyState(emptyMessage) : undefined;
}

export function backendStateMessage(state: BackendState | undefined): string | undefined {
  return state?.message;
}
