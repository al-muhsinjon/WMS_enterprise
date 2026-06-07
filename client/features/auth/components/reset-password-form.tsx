"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useAuth } from "../hooks/use-auth";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "../schemas/auth.schema";
import { AuthCard } from "./auth-card";
import { AuthFormField } from "./auth-form-field";

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const { resetPassword, isResettingPassword } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  if (!token) {
    return (
      <AuthCard
        title="Invalid reset link"
        description="This password reset link is missing or invalid."
        footer={
          <p className="text-center text-sm text-muted-foreground">
            <Link href={routes.forgotPassword} className="font-medium text-primary hover:underline">
              Request a new reset link
            </Link>
          </p>
        }
      >
        <p className="text-sm text-muted-foreground">
          Reset links expire after 1 hour for security.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset password"
      description="Choose a new password for your account."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          <Link href={routes.login} className="font-medium text-primary hover:underline">
            Back to sign in
          </Link>
        </p>
      }
    >
      <form
        onSubmit={handleSubmit(({ confirmPassword: _, password }) =>
          resetPassword({ token, password }),
        )}
        className="space-y-4"
      >
        <AuthFormField
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <AuthFormField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button type="submit" className="w-full" disabled={isResettingPassword}>
          {isResettingPassword ? "Resetting..." : "Reset password"}
        </Button>
      </form>
    </AuthCard>
  );
}
