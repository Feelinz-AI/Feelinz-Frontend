"use client";

import { Button } from "@/components/ui/button";
import { InputField } from "@/components/atoms/fields";
import { Link } from "next-view-transitions";
import React, { useState } from "react";
import { useTransitionRouter } from "next-view-transitions";

export default function LoginPage() {
  const router = useTransitionRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/dashboard");
  };

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in to your account</p>
      </div>

      <div className="space-y-3 pt-2">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-muted-foreground">Email</label>
          <InputField
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            isFormField
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-muted-foreground">Password</label>
          <InputField
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            isFormField
          />
        </div>
      </div>

      <Button type="submit" className="w-full mt-2 font-semibold">
        Sign In
      </Button>
    </form>
  );
}
