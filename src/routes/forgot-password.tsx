import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/layout/auth-layout";
import { mockApi } from "@/mocks/api";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — Heath & Keane" },
      { name: "description", content: "Request a password reset link for your procurement workspace." },
      { property: "og:title", content: "Reset your password — Heath & Keane" },
      { property: "og:description", content: "Request a password reset link for your procurement workspace." },
    ],
  }),
  component: ForgotPasswordPage,
});

const schema = z.object({ email: z.string().min(1, "Email is required").email("Enter a valid email address") });

function ForgotPasswordPage() {
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { email: "" } });
  const request = useMutation({
    mutationFn: (values: z.infer<typeof schema>) => mockApi.requestPasswordReset(values.email),
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <AuthLayout title="Reset your password" subtitle="We'll email you a secure link to choose a new password.">
      {request.isSuccess ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" strokeWidth={1.5} aria-hidden="true" />
            <p className="text-sm text-muted-foreground">
              If an account exists for that address, a reset link is on its way.
            </p>
          </div>
          <Button asChild variant="outline" className="w-full">
            <Link to="/reset-password">Open reset link (demo)</Link>
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link to="/auth">
              <ArrowLeft strokeWidth={1.5} />
              Back to sign in
            </Link>
          </Button>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={form.handleSubmit((v) => request.mutate(v))} noValidate>
          <div className="space-y-2">
            <Label htmlFor="email">Work email</Label>
            <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
            {form.formState.errors.email ? (
              <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
            ) : null}
          </div>
          <Button type="submit" className="w-full" disabled={request.isPending}>
            {request.isPending ? <Loader2 className="animate-spin" strokeWidth={1.5} /> : null}
            Send reset link
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link to="/auth">
              <ArrowLeft strokeWidth={1.5} />
              Back to sign in
            </Link>
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}