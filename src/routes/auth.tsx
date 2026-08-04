import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/layout/auth-layout";
import { mockApi } from "@/mocks/api";
import { useAuthStore } from "@/stores/auth-store";
import type { Role } from "@/types";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Heath & Keane Procurement" },
      { name: "description", content: "Sign in to the Heath & Keane procurement workspace." },
      { property: "og:title", content: "Sign in — Heath & Keane Procurement" },
      { property: "og:description", content: "Sign in to the Heath & Keane procurement workspace." },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type FormValues = z.infer<typeof schema>;

const ROLES: { value: Role; label: string }[] = [
  { value: "buyer", label: "Buyer" },
  { value: "supplier", label: "Supplier" },
  { value: "admin", label: "Admin" },
];

function AuthPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const token = useAuthStore((s) => s.token);
  const hydrated = useAuthStore((s) => s.hydrated);
  const [role, setRole] = useState<Role>("buyer");

  useEffect(() => {
    if (hydrated && token) navigate({ to: "/dashboard", replace: true });
  }, [hydrated, token, navigate]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "amelia.hart@heathkeane.com", password: "procurement" },
  });

  const signIn = useMutation({
    mutationFn: async (values: FormValues) => {
      const result = await mockApi.login(values.email, values.password);
      return { ...result, user: { ...result.user, role } };
    },
    onSuccess: (result) => {
      setSession(result);
      toast.success(`Welcome back, ${result.user.name.split(" ")[0]}`);
      navigate({ to: "/dashboard", replace: true });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <AuthLayout
      title="Sign in to your workspace"
      subtitle="Procurement operations for global manufacturing and trade."
    >
      <form className="space-y-5" onSubmit={form.handleSubmit((values) => signIn.mutate(values))} noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Work email</Label>
          <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
          {form.formState.errors.email ? (
            <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-muted-foreground underline-offset-4 hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input id="password" type="password" autoComplete="current-password" {...form.register("password")} />
          {form.formState.errors.password ? (
            <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
          ) : null}
        </div>

        <fieldset className="space-y-2">
          <legend className="text-xs tracking-[0.12em] text-muted-foreground uppercase">Preview as</legend>
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setRole(option.value)}
                aria-pressed={role === option.value}
                className={`rounded-md border px-3 py-2 text-sm transition-colors duration-150 ${
                  role === option.value
                    ? "border-gold bg-gold/10 font-medium text-foreground"
                    : "border-border text-muted-foreground hover:bg-accent"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        <Button type="submit" className="w-full" disabled={signIn.isPending}>
          {signIn.isPending ? <Loader2 className="animate-spin" strokeWidth={1.5} /> : null}
          Sign in
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Demo environment — any valid email with a 6+ character password signs you in.
        </p>
      </form>
    </AuthLayout>
  );
}