"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useAuth } from "../hooks/use-auth";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../schemas/auth.schema";
import { AuthCard } from "./auth-card";
import { AuthFormField } from "./auth-form-field";

export function ForgotPasswordForm() {
  const { forgotPassword, isSendingResetEmail } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitSuccessful },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  return (
    <AuthCard
      title="Forgot password"
      description="Enter your email and we'll send you a reset link."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Remember your password?{" "}
          <Link href={routes.login} className="font-medium text-primary hover:underline">
            Back to sign in
          </Link>
        </p>
      }
    >
      <form
        onSubmit={handleSubmit((values) => forgotPassword(values))}
        className="space-y-4"
      >
        <AuthFormField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register("email")}
        />

        {isSubmitSuccessful && (
          <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            Check your inbox for a password reset link if an account exists.
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isSendingResetEmail}>
          {isSendingResetEmail ? "Sending..." : "Send reset link"}
        </Button>
      </form>
    </AuthCard>
  );
}
