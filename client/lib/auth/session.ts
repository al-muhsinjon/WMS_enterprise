import type { AuthUser } from "@/stores/auth.store";
import {
  clearAllTokens,
  clearRoleCookie,
  setRoleCookie,
  setTokenPair,
  type TokenPair,
} from "./token";

export function establishSession(
  user: AuthUser,
  tokens: TokenPair | string,
): void {
  if (typeof tokens === "string") {
    setTokenPair({ accessToken: tokens, refreshToken: "" });
  } else {
    setTokenPair(tokens);
  }
  setRoleCookie(user.roleName);
}

export function destroySession(): void {
  clearAllTokens();
  clearRoleCookie();
}
