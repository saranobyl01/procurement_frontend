import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { EyeIcon, EyeOffIcon, Key, Loader2, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
      {
        property: "og:description",
        content: "Sign in to the Heath & Keane procurement workspace.",
      },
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
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [remember, setRemember] = useState(true);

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
      title="Welcome back"
      subtitle="Enter your details to access your workspace."
    >
      <Card className="w-full shadow-2xs">
        <CardContent className="space-y-4 py-6 sm:space-y-5">
          <form
            className="space-y-4 sm:space-y-5"
            onSubmit={form.handleSubmit((values) => signIn.mutate(values))}
            noValidate
          >
            <div className="space-y-2">
              <Label htmlFor="email">Work email</Label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="h-11 pl-9 sm:h-9"
                  {...form.register("email")}
                />
              </div>
              {form.formState.errors.email ? (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="password"
                  type={isPasswordVisible ? "text" : "password"}
                  autoComplete="current-password"
                  className="h-11 pl-9 pe-9 sm:h-9"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordVisible((prev) => !prev)}
                  aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                  aria-pressed={isPasswordVisible}
                  className="absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md text-muted-foreground/80 outline-none transition-[color,box-shadow] hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isPasswordVisible ? (
                    <EyeOffIcon aria-hidden="true" size={16} />
                  ) : (
                    <EyeIcon aria-hidden="true" size={16} />
                  )}
                </button>
              </div>
              {form.formState.errors.password ? (
                <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
              ) : null}
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={remember}
                onCheckedChange={(value) => setRemember(value === true)}
              />
              <Label htmlFor="remember" className="text-sm font-normal">
                Remember me
              </Label>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-xs font-medium text-muted-foreground">Preview as</legend>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRole(option.value)}
                    aria-pressed={role === option.value}
                    className={`flex min-h-11 items-center justify-center rounded-md border px-3 py-2 text-sm transition-colors duration-150 sm:min-h-9 ${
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

            <div className="space-y-2">
              <Button
                type="submit"
                className="w-full min-h-11 sm:min-h-9"
                disabled={signIn.isPending}
              >
                {signIn.isPending ? <Loader2 className="animate-spin" strokeWidth={1.5} /> : null}
                Sign in
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full min-h-11 sm:min-h-9"
                disabled={signIn.isPending}
              >
                <Key className="mr-2 h-4 w-4" />
                Single sign-on (SSO)
              </Button>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              Demo environment — any valid email with a 6+ character password signs you in.
            </p>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center border-t py-4">
          <p className="text-sm text-muted-foreground">
            New to Heath & Keane?{" "}
            <Link to="/forgot-password" className="text-primary hover:underline">
              Get started
            </Link>
          </p>
        </CardFooter>
      </Card>
    </AuthLayout>
  );
}
