import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/layout/auth-layout";
import { mockApi } from "@/mocks/api";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — Heath & Keane" },
      { name: "description", content: "Set a new password for your Heath & Keane procurement account." },
      { property: "og:title", content: "Choose a new password — Heath & Keane" },
      { property: "og:description", content: "Set a new password for your Heath & Keane procurement account." },
    ],
  }),
  component: ResetPasswordPage,
});

const schema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters"),
    confirm: z.string().min(1, "Confirm your password"),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

function ResetPasswordPage() {
  const navigate = useNavigate();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });

  const reset = useMutation({
    mutationFn: (values: z.infer<typeof schema>) => mockApi.resetPassword(values.password),
    onSuccess: () => {
      toast.success("Password updated. Please sign in.");
      navigate({ to: "/auth", replace: true });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <AuthLayout title="Choose a new password" subtitle="Your new password must be at least 8 characters long.">
      <form className="space-y-5" onSubmit={form.handleSubmit((v) => reset.mutate(v))} noValidate>
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" type="password" autoComplete="new-password" {...form.register("password")} />
          {form.formState.errors.password ? (
            <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirm password</Label>
          <Input id="confirm" type="password" autoComplete="new-password" {...form.register("confirm")} />
          {form.formState.errors.confirm ? (
            <p className="text-xs text-destructive">{form.formState.errors.confirm.message}</p>
          ) : null}
        </div>
        <Button type="submit" className="w-full" disabled={reset.isPending}>
          {reset.isPending ? <Loader2 className="animate-spin" strokeWidth={1.5} /> : null}
          Update password
        </Button>
        <Button asChild variant="ghost" className="w-full">
          <Link to="/auth">Back to sign in</Link>
        </Button>
      </form>
    </AuthLayout>
  );
}