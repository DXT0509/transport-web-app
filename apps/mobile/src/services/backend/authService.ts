import type { AppUser, BackendResult } from "@transport/shared";

import type { AuthenticatedSession, SignInCredentials } from "../auth/sessionService";

export type BackendAuthService = {
  signIn(credentials: SignInCredentials): Promise<BackendResult<AuthenticatedSession>>;
  getCurrentAppUser(): Promise<BackendResult<AppUser>>;
  signOut(): Promise<BackendResult<void>>;
};
