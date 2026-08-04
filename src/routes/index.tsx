import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Heath & Keane — Procurement Platform" },
      {
        name: "description",
        content: "Sign in to manage suppliers, RFQs, quotations, purchase orders and shipments.",
      },
      { property: "og:title", content: "Heath & Keane — Procurement Platform" },
      {
        property: "og:description",
        content: "Sign in to manage suppliers, RFQs, quotations, purchase orders and shipments.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const hydrated = useAuthStore((s) => s.hydrated);
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (!hydrated) return;
    navigate({ to: token ? "/dashboard" : "/auth", replace: true });
  }, [hydrated, token, navigate]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <p className="font-display text-lg text-muted-foreground">Heath &amp; Keane</p>
    </div>
  );
}
