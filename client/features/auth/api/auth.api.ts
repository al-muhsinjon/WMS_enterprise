import { api } from "@/lib/api";
import type {
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
} from "../types/auth.types";

export const authApi = {
  login: (payload: LoginPayload) => api.auth.login(payload),
  register: (payload: RegisterPayload) => api.auth.register(payload),
  refresh: (refreshToken: string) => api.auth.refresh(refreshToken),
  me: () => api.secureAuth.me(),
  logout: () => api.secureAuth.logout(),
  forgotPassword: (payload: ForgotPasswordPayload) =>
    api.auth.forgotPassword(payload),
  resetPassword: (payload: ResetPasswordPayload) =>
    api.auth.resetPassword(payload),
};
