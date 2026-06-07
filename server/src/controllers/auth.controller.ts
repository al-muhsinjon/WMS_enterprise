import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { sendPasswordResetEmail } from "../services/email.service.js";
import {
  signAccessToken,
  signPasswordResetToken,
  signRefreshToken,
  verifyPasswordResetToken,
  verifyRefreshToken,
  type JwtPayload,
} from "../utils/jwt.js";

const SALT_ROUNDS = 10;
const DEFAULT_REGISTER_ROLE = process.env["DEFAULT_REGISTER_ROLE"] ?? "manager";

interface RegisterBody {
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  roleId?: string;
}

interface LoginBody {
  email?: string;
  password?: string;
}

interface ForgotPasswordBody {
  email?: string;
}

interface ResetPasswordBody {
  token?: string;
  password?: string;
}

interface RefreshTokenBody {
  refreshToken?: string;
}

function issueAuthTokens(user: {
  id: string;
  email: string;
  roleId: string;
  role: { name: string };
}) {
  const payload: JwtPayload = {
    sub: user.id,
    email: user.email,
    roleId: user.roleId,
    roleName: user.role.name,
  };

  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

async function getOrCreateRole(name: string, description: string): Promise<string> {
  const role = await prisma.role.upsert({
    where: { name },
    update: {},
    create: { name, description },
  });
  return role.id;
}

async function resolveRoleId(roleId?: string): Promise<string> {
  if (roleId) {
    const role = await prisma.role.findUnique({ where: { id: roleId } });
    if (!role) {
      throw new Error("ROLE_NOT_FOUND");
    }
    return role.id;
  }

  const userCount = await prisma.user.count();

  if (userCount === 0) {
    return getOrCreateRole("admin", "Full system access — all permissions");
  }

  if (DEFAULT_REGISTER_ROLE === "admin") {
    return getOrCreateRole("admin", "Full system access — all permissions");
  }

  if (DEFAULT_REGISTER_ROLE === "user") {
    return getOrCreateRole("user", "View-only access");
  }

  return getOrCreateRole(
    "manager",
    "Manage products, inventory, and warehouse operations",
  );
}

function formatUserResponse(user: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roleId: string;
  createdAt: Date;
  updatedAt: Date;
  role: { name: string };
}) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    roleId: user.roleId,
    roleName: user.role.name,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  const { email, password, firstName, lastName, roleId } =
    req.body as RegisterBody;

  if (!email || !password || !firstName || !lastName) {
    res.status(400).json({
      message: "email, password, firstName, and lastName are required",
    });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    res.status(409).json({ message: "Email is already registered" });
    return;
  }

  let resolvedRoleId: string;

  try {
    resolvedRoleId = await resolveRoleId(roleId);
  } catch (error) {
    if (error instanceof Error && error.message === "ROLE_NOT_FOUND") {
      res.status(400).json({ message: "Invalid roleId" });
      return;
    }
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      password: hashedPassword,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      roleId: resolvedRoleId,
    },
    include: { role: true },
  });

  const tokens = issueAuthTokens(user);

  res.status(201).json({
    user: formatUserResponse(user),
    ...tokens,
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as LoginBody;

  if (!email || !password) {
    res.status(400).json({ message: "email and password are required" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    include: { role: true },
  });

  if (!user) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  const tokens = issueAuthTokens(user);

  res.json({
    user: formatUserResponse(user),
    ...tokens,
  });
}

export async function refreshToken(req: Request, res: Response): Promise<void> {
  const { refreshToken: token } = req.body as RefreshTokenBody;

  if (!token) {
    res.status(400).json({ message: "refreshToken is required" });
    return;
  }

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    res.status(401).json({ message: "Invalid or expired refresh token" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { role: true },
  });

  if (!user) {
    res.status(401).json({ message: "Invalid or expired refresh token" });
    return;
  }

  const tokens = issueAuthTokens(user);

  res.json(tokens);
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.json({ message: "Logged out successfully" });
}

export async function getProfile(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.sub },
    include: { role: true },
  });

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.json({ user: formatUserResponse(user) });
}

export async function forgotPassword(
  req: Request,
  res: Response,
): Promise<void> {
  const { email } = req.body as ForgotPasswordBody;

  if (!email) {
    res.status(400).json({ message: "email is required" });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (user) {
    const resetToken = signPasswordResetToken({
      sub: user.id,
      email: user.email,
    });
    const frontendUrl =
      process.env["FRONTEND_URL"] ?? "http://localhost:3001";
    const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

    try {
      await sendPasswordResetEmail(user.email, resetUrl);
    } catch (error) {
      console.error("Forgot password email error:", error);
    }
  }

  res.json({
    message:
      "If an account exists with that email, a password reset link has been sent.",
    devHint:
      process.env["NODE_ENV"] === "development"
        ? "Development mode: check the server terminal for the reset link."
        : undefined,
  });
}

export async function resetPassword(
  req: Request,
  res: Response,
): Promise<void> {
  const { token, password } = req.body as ResetPasswordBody;

  if (!token || !password) {
    res.status(400).json({ message: "token and password are required" });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({
      message: "password must be at least 6 characters",
    });
    return;
  }

  let payload;
  try {
    payload = verifyPasswordResetToken(token);
  } catch {
    res.status(400).json({ message: "Invalid or expired reset token" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
  });

  if (!user) {
    res.status(400).json({ message: "Invalid or expired reset token" });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword },
  });

  res.json({ message: "Password has been reset successfully" });
}
