import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import type { AppUser, UserRole } from "@transport/shared";

import { createMockSession } from "../../app/mockSession";
import type { CustomerProfile, DriverProfile, User } from "../../types/mobile";
import { getSupabaseClient } from "../backend/supabaseClient";

type AppUserRow = {
  id: string;
  auth_user_id: string;
  display_name: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  customer_profiles?: CustomerProfileRow[] | CustomerProfileRow | null;
  driver_profiles?: DriverProfileRow[] | DriverProfileRow | null;
};

type CustomerProfileRow = {
  id: string;
  user_id: string;
  default_contact_name: string | null;
  default_contact_phone: string | null;
  created_at: string;
  updated_at: string;
};

type DriverProfileRow = {
  id: string;
  user_id: string;
  availability: DriverProfile["availability"];
  vehicle_label: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type AuthenticatedSession = {
  role: UserRole;
  user: User;
  appUser: AppUser;
  authSession?: Session;
  customerProfile?: CustomerProfile;
  driverProfile?: DriverProfile;
  source: "backend" | "mockDev";
};

export type SignInCredentials = {
  email: string;
  password: string;
};

export type AuthSessionErrorCode =
  | "CONFIGURATION"
  | "UNAUTHENTICATED"
  | "MISSING_APP_PROFILE"
  | "MISSING_ROLE_PROFILE"
  | "INACTIVE_PROFILE"
  | "UNKNOWN";

export type AuthSessionResult =
  | { ok: true; data: AuthenticatedSession }
  | { ok: false; error: { code: AuthSessionErrorCode; message: string } };

export type SessionChangeHandler = (message: string) => void;

const appUserSelect = `
  id,
  auth_user_id,
  display_name,
  phone,
  role,
  is_active,
  created_at,
  updated_at,
  customer_profiles (
    id,
    user_id,
    default_contact_name,
    default_contact_phone,
    created_at,
    updated_at
  ),
  driver_profiles (
    id,
    user_id,
    availability,
    vehicle_label,
    is_active,
    created_at,
    updated_at
  )
`;
const authRequestTimeoutMs = 10000;

export async function signInWithPassword(credentials: SignInCredentials): Promise<AuthSessionResult> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await withAuthTimeout(supabase.auth.signInWithPassword(credentials), "Sign-in request timed out. Check that your phone can reach the local Supabase URL.");

    if (error || !data.session?.user) {
      return {
        ok: false,
        error: {
          code: "UNAUTHENTICATED",
          message: error?.message ?? "Sign-in did not return an authenticated session."
        }
      };
    }

    return loadAuthenticatedSession(data.session);
  } catch (error) {
    return mapAuthException(error);
  }
}

export async function getCurrentAuthenticatedSession(): Promise<AuthSessionResult> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await withAuthTimeout(supabase.auth.getSession(), "Session restore timed out. Check the local Supabase URL.");

    if (error || !data.session?.user) {
      return {
        ok: false,
        error: {
          code: "UNAUTHENTICATED",
          message: error?.message ?? "No active session."
        }
      };
    }

    return loadAuthenticatedSession(data.session);
  } catch (error) {
    return mapAuthException(error);
  }
}

export async function signOutAuthenticatedSession(): Promise<void> {
  const supabase = getSupabaseClient();
  await supabase.auth.signOut();
}

export function subscribeToSessionExpiry(onExpired: SessionChangeHandler): () => void {
  const supabase = getSupabaseClient();
  const { data } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, session) => {
    if ((event === "SIGNED_OUT" || event === "TOKEN_REFRESHED") && !session) {
      onExpired("Your session ended. Please sign in again.");
    }
  });

  return () => data.subscription.unsubscribe();
}

export function createDevMockAuthenticatedSession(role: UserRole): AuthenticatedSession {
  const mockSession = createMockSession(role);

  return {
    ...mockSession,
    appUser: {
      authUserId: `dev-auth-${role.toLowerCase()}`,
      createdAt: new Date(0).toISOString(),
      displayName: mockSession.user.displayName,
      id: mockSession.user.id,
      isActive: true,
      phone: mockSession.user.contact,
      role,
      updatedAt: new Date(0).toISOString()
    },
    source: "mockDev"
  };
}

async function loadAuthenticatedSession(authSession: Session): Promise<AuthSessionResult> {
  const supabase = getSupabaseClient();
  const { data, error } = await withAuthTimeout(
    supabase.from("app_users").select(appUserSelect).eq("auth_user_id", authSession.user.id).maybeSingle<AppUserRow>(),
    "Profile request timed out. Check that your phone can reach the local Supabase URL."
  );

  if (error) {
    return {
      ok: false,
      error: {
        code: "UNKNOWN",
        message: error.message
      }
    };
  }

  if (!data) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: {
        code: "MISSING_APP_PROFILE",
        message: "This account is authenticated but has no app profile."
      }
    };
  }

  if (!data.is_active) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: {
        code: "INACTIVE_PROFILE",
        message: "This app profile is inactive. Contact an administrator."
      }
    };
  }

  const customerProfile = firstRelated(data.customer_profiles);
  const driverProfile = firstRelated(data.driver_profiles);

  if (data.role === "CUSTOMER" && !customerProfile) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: {
        code: "MISSING_ROLE_PROFILE",
        message: "This customer account is missing a customer profile."
      }
    };
  }

  if (data.role === "DRIVER" && (!driverProfile || !driverProfile.is_active)) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: {
        code: driverProfile ? "INACTIVE_PROFILE" : "MISSING_ROLE_PROFILE",
        message: driverProfile ? "This driver profile is inactive." : "This driver account is missing a driver profile."
      }
    };
  }

  return {
    ok: true,
    data: {
      role: data.role,
      user: {
        active: data.is_active,
        contact: data.phone ?? authSession.user.email ?? "",
        displayName: data.display_name,
        id: data.id,
        role: data.role
      },
      appUser: mapAppUser(data),
      authSession,
      customerProfile: customerProfile ? mapCustomerProfile(customerProfile) : undefined,
      driverProfile: driverProfile ? mapDriverProfile(driverProfile) : undefined,
      source: "backend"
    }
  };
}

function firstRelated<T>(value: T[] | T | null | undefined): T | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value ?? undefined;
}

function mapAppUser(row: AppUserRow): AppUser {
  return {
    authUserId: row.auth_user_id,
    createdAt: row.created_at,
    displayName: row.display_name,
    id: row.id,
    isActive: row.is_active,
    phone: row.phone,
    role: row.role,
    updatedAt: row.updated_at
  };
}

function mapCustomerProfile(row: CustomerProfileRow): CustomerProfile {
  return {
    defaultContactName: row.default_contact_name ?? "",
    defaultContactPhone: row.default_contact_phone ?? "",
    id: row.id,
    userId: row.user_id
  };
}

function mapDriverProfile(row: DriverProfileRow): DriverProfile {
  return {
    availability: row.availability,
    id: row.id,
    userId: row.user_id,
    vehicleLabel: row.vehicle_label ?? "Driver vehicle"
  };
}

function mapAuthException(error: unknown): AuthSessionResult {
  const message = error instanceof Error ? error.message : "Unexpected authentication error.";

  return {
    ok: false,
    error: {
      code: message.includes("EXPO_PUBLIC_SUPABASE") ? "CONFIGURATION" : "UNKNOWN",
      message
    }
  };
}

function withAuthTimeout<T>(promise: PromiseLike<T>, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(message)), authRequestTimeoutMs);

    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timeout);
        resolve(value);
      },
      (error) => {
        clearTimeout(timeout);
        reject(error);
      }
    );
  });
}
