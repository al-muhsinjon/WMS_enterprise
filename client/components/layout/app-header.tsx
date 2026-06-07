"use client";

import { HelpCircle, LogOut, Menu, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { ROLE_LABELS } from "@/config/roles";
import { routes } from "@/config/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { useUiStore } from "@/stores/ui.store";
import { Button } from "@/components/ui/button";

export function AppHeader() {
  const { toggleSidebar } = useUiStore();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={toggleSidebar}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <p className="hidden text-sm text-muted-foreground sm:block">
          Warehouse Management System
        </p>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-muted-foreground">
              {ROLE_LABELS[user.roleName as keyof typeof ROLE_LABELS] ??
                user.roleName}
            </p>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          asChild
          data-tour="help-button"
        >
          <Link href={routes.help} aria-label="Help and guidelines">
            <HelpCircle className="h-4 w-4" />
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
        <Button variant="outline" size="sm" onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </header>
  );
}
