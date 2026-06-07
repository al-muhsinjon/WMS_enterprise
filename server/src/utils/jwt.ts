import jwt, { type SignOptions } from "jsonwebtoken";

export interface JwtPayload {
  sub: string;
  email: string;
  roleId: string;
  roleName: string;
}

export interface RefreshTokenPayload extends JwtPayload {
  type: "refresh";
}

export interface PasswordResetPayload {
  sub: string;
  email: string;
  purpose: "password_reset";
}

function getJwtSecret(): string {
  const secret = process.env["JWT_SECRET"];
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not set");
  }
  return secret;
}

function getAccessTokenExpiry(): string {
  return process.env["JWT_EXPIRES_IN"] ?? "15m";
}

function getRefreshTokenExpiry(): string {
  return process.env["JWT_REFRESH_EXPIRES_IN"] ?? "30d";
}

function buildExpiryOptions(expiresIn: string): SignOptions {
  return {
    expiresIn: expiresIn as NonNullable<SignOptions["expiresIn"]>,
  };
}

export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(
    payload,
    getJwtSecret(),
    buildExpiryOptions(getAccessTokenExpiry()),
  );
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, getJwtSecret()) as JwtPayload;
}

export function signRefreshToken(payload: JwtPayload): string {
  const refreshPayload: RefreshTokenPayload = {
    ...payload,
    type: "refresh",
  };
  return jwt.sign(
    refreshPayload,
    getJwtSecret(),
    buildExpiryOptions(getRefreshTokenExpiry()),
  );
}

export function verifyRefreshToken(token: string): JwtPayload {
  const payload = jwt.verify(token, getJwtSecret()) as RefreshTokenPayload;
  if (payload.type !== "refresh") {
    throw new Error("INVALID_REFRESH_TOKEN");
  }
  return payload;
}

export function signPasswordResetToken(payload: {
  sub: string;
  email: string;
}): string {
  const resetPayload: PasswordResetPayload = {
    ...payload,
    purpose: "password_reset",
  };
  return jwt.sign(resetPayload, getJwtSecret(), { expiresIn: "1h" });
}

export function verifyPasswordResetToken(token: string): PasswordResetPayload {
  const payload = jwt.verify(token, getJwtSecret()) as PasswordResetPayload;
  if (payload.purpose !== "password_reset") {
    throw new Error("INVALID_RESET_TOKEN");
  }
  return payload;
}
