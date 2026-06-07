import axios from "axios";
import { env } from "@/config/env";
import { destroySession } from "@/lib/auth/session";
import {
  getRefreshToken,
  setTokenPair,
  type TokenPair,
} from "@/lib/auth/token";
import type { RefreshTokenResponse } from "../types/http.types";

let refreshPromise: Promise<TokenPair | null> | null = null;

type SessionExpiredCallback = () => void;
let onSessionExpired: SessionExpiredCallback | null = null;

export function registerSessionExpiredHandler(
  callback: SessionExpiredCallback,
): void {
  onSessionExpired = callback;
}

function handleSessionExpired(): void {
  if (onSessionExpired) {
    onSessionExpired();
  } else {
    destroySession();
  }
}

async function performRefresh(): Promise<TokenPair | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    handleSessionExpired();
    return null;
  }

  try {
    const { data } = await axios.post<RefreshTokenResponse>(
      `${env.apiUrl}/api/auth/refresh`,
      { refreshToken },
      {
        timeout: env.requestTimeoutMs,
        headers: { "Content-Type": "application/json" },
      },
    );

    const tokens: TokenPair = {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    };

    setTokenPair(tokens);
    return tokens;
  } catch {
    handleSessionExpired();
    return null;
  }
}

export async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }

  const tokens = await refreshPromise;
  return tokens?.accessToken ?? null;
}
