import type {
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  MeResponse,
  MessageResponse,
  RegisterPayload,
  ResetPasswordPayload,
} from "@/features/auth/types/auth.types";
import type { RefreshTokenResponse } from "../types/http.types";
import { BaseService } from "./base.service";

const AUTH_BASE = "/api/auth";

export class AuthService extends BaseService {
  login(payload: LoginPayload) {
    return this.post<AuthResponse>(`${AUTH_BASE}/login`, payload, {
      _skipAuthRefresh: true,
    });
  }

  register(payload: RegisterPayload) {
    return this.post<AuthResponse>(`${AUTH_BASE}/register`, payload, {
      _skipAuthRefresh: true,
    });
  }

  refresh(refreshToken: string) {
    return this.post<RefreshTokenResponse>(
      `${AUTH_BASE}/refresh`,
      { refreshToken },
      { _skipAuthRefresh: true },
    );
  }

  me() {
    return this.get<MeResponse>(`${AUTH_BASE}/me`);
  }

  logout() {
    return this.post<MessageResponse>(`${AUTH_BASE}/logout`);
  }

  forgotPassword(payload: ForgotPasswordPayload) {
    return this.post<MessageResponse>(`${AUTH_BASE}/forgot-password`, payload, {
      _skipAuthRefresh: true,
    });
  }

  resetPassword(payload: ResetPasswordPayload) {
    return this.post<MessageResponse>(`${AUTH_BASE}/reset-password`, payload, {
      _skipAuthRefresh: true,
    });
  }
}
