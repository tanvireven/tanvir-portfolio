"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/features/auth/actions";

export function LogoutButton() {
  return (
    <form action={signOutAction}>
      <Button type="submit" variant="secondary" size="sm">
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Logout</span>
      </Button>
    </form>
  );
}