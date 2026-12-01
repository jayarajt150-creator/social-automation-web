"use client";

import Link from "next/link";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type Values = z.infer<typeof schema>;

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { toast } = useToast();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });
  const onSubmit = form.handleSubmit(() => {
    toast({ title: mode === "login" ? "Logged in (demo)" : "Account created (demo)", description: "This is a placeholder. Real authentication will be connected later.", variant: "success" });
  });

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link href="/" className="mx-auto flex w-fit items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary"><Sparkles className="size-4" aria-hidden="true" /></div>
          <span className="font-display text-lg font-semibold">Pulse</span>
        </Link>
        <Card>
          <CardHeader>
            <CardTitle>{mode === "login" ? "Log in" : "Create your account"}</CardTitle>
            <CardDescription>{mode === "login" ? "Welcome back. Enter your details to continue." : "Start setting up your social automation."}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" className="w-full" type="button" onClick={() => toast({ title: "Google sign-in coming soon", description: "This is a placeholder button." })}>
              Continue with Google
            </Button>
            <div className="flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border" />or<div className="h-px flex-1 bg-border" /></div>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
                {form.formState.errors.email && <p className="text-sm text-red-400">{form.formState.errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} {...form.register("password")} />
                {form.formState.errors.password && <p className="text-sm text-red-400">{form.formState.errors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full">{mode === "login" ? "Log in" : "Create account"}</Button>
            </form>
            <p className="text-center text-sm text-muted-foreground">
              {mode === "login" ? (
                <>Don't have an account? <Link href="/auth/signup" className="text-primary underline underline-offset-4">Sign up</Link></>
              ) : (
                <>Already have an account? <Link href="/auth/login" className="text-primary underline underline-offset-4">Log in</Link></>
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
