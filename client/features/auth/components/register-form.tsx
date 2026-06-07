"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useAuth } from "../hooks/use-auth";
import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/auth.schema";
import { AuthCard } from "./auth-card";
import { AuthFormField } from "./auth-form-field";

export function RegisterForm() {
  const { register: registerUser, isRegistering } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  return (
    <AuthCard
      title="Create account"
      description="Register to manage warehouse operations."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href={routes.login} className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <form
        onSubmit={handleSubmit(({ confirmPassword: _, ...values }) =>
          registerUser(values),
        )}
        className="space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthFormField
            label="First name"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <AuthFormField
            label="Last name"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </div>

        <AuthFormField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <AuthFormField
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <AuthFormField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button type="submit" className="w-full" disabled={isRegistering}>
          {isRegistering ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
