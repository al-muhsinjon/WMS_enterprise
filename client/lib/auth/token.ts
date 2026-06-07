const TOKEN_KEY = "wms_access_token";
const REFRESH_TOKEN_KEY = "wms_refresh_token";
const TOKEN_COOKIE = "wms_token";
const ROLE_COOKIE = "wms_role";

const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setAccessToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
  document.cookie = `${TOKEN_COOKIE}=${token}; path=/; max-age=${SESSION_MAX_AGE}; SameSite=Lax`;
}

export function setRefreshToken(token: string): void {
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function setTokenPair({ accessToken, refreshToken }: TokenPair): void {
  setAccessToken(accessToken);
  setRefreshToken(refreshToken);
}

export function clearAccessToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0`;
}

export function clearRefreshToken(): void {
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function clearAllTokens(): void {
  clearAccessToken();
  clearRefreshToken();
}

export function setRoleCookie(roleName: string): void {
  document.cookie = `${ROLE_COOKIE}=${roleName.toLowerCase()}; path=/; max-age=${SESSION_MAX_AGE}; SameSite=Lax`;
}

export function clearRoleCookie(): void {
  document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0`;
}

export function getAuthCookieName(): string {
  return TOKEN_COOKIE;
}

export function getRoleCookieName(): string {
  return ROLE_COOKIE;
}

export function decodeTokenExpiry(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const decoded = JSON.parse(atob(payload)) as { exp?: number };
    return decoded.exp ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isTokenExpiringSoon(
  token: string | null,
  thresholdMs = 60_000,
): boolean {
  if (!token) return true;
  const expiry = decodeTokenExpiry(token);
  if (!expiry) return true;
  return expiry - Date.now() <= thresholdMs;
}
