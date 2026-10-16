import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Mail, Plug, Receipt, Server, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { useSettingsStore, type NotificationKey } from "@/stores/settings-store";
import type { Role } from "@/types";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Heath & Keane Procurement" },
      { name: "description", content: "Profile, team, notification and appearance settings." },
      { property: "og:title", content: "Settings — Heath & Keane Procurement" },
      { property: "og:description", content: "Manage your profile, team and notifications." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

const NOTIFICATIONS: { key: NotificationKey; label: string; hint: string }[] = [
  { key: "rfqResponses", label: "RFQ responses", hint: "When a supplier responds to an RFQ." },
  { key: "quoteExpiry", label: "Quote expiry", hint: "Three days before a quotation expires." },
  { key: "orderUpdates", label: "Order updates", hint: "Confirmations and status changes on orders." },
  { key: "shipmentDelays", label: "Shipment delays", hint: "When a shipment misses a milestone." },
  { key: "certificateExpiry", label: "Certificate expiry", hint: "Certificates expiring within 60 days." },
  { key: "weeklyBriefing", label: "Weekly AI briefing", hint: "A Monday summary of your procurement." },
];

function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Your profile, team, notifications and appearance." />
      <Tabs defaultValue="profile">
        <TabsList className="flex-wrap">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-6"><ProfileTab /></TabsContent>
        <TabsContent value="team" className="mt-6"><TeamTab /></TabsContent>
        <TabsContent value="notifications" className="mt-6"><NotificationsTab /></TabsContent>
        <TabsContent value="appearance" className="mt-6"><AppearanceTab /></TabsContent>
        <TabsContent value="integrations" className="mt-6"><IntegrationsTab /></TabsContent>
      </Tabs>
      <p className="text-xs text-muted-foreground">Settings are saved in this browser until the API is connected.</p>
    </div>
  );
}

function ProfileTab() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const setSession = useAuthStore((s) => s.setSession);
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [company, setCompany] = useState(user?.company ?? "");

  function save() {
    if (!user || !token) return;
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Enter a name and a valid email.");
      return;
    }
    const initials = name.trim().split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
    setSession({ user: { ...user, name: name.trim(), email: email.trim(), company: company.trim(), avatarInitials: initials }, token });
    toast.success("Profile saved");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>How you appear to colleagues and suppliers.</CardDescription>
      </CardHeader>
      <CardContent className="grid max-w-2xl gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="name">Name</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="company">Company</Label><Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} /></div>
        <div className="space-y-2"><Label>Role</Label><Input value={user?.role ?? ""} disabled className="capitalize" /></div>
        <div className="sm:col-span-2"><Button onClick={save}>Save profile</Button></div>
      </CardContent>
    </Card>
  );
}

function TeamTab() {
  const team = useSettingsStore((s) => s.team);
  const invite = useSettingsStore((s) => s.inviteMember);
  const remove = useSettingsStore((s) => s.removeMember);
  const currentId = useAuthStore((s) => s.user?.id);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("buyer");

  function submit() {
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Enter a name and a valid email.");
      return;
    }
    if (team.some((m) => m.email.toLowerCase() === email.trim().toLowerCase())) {
      toast.error("That person is already on the team.");
      return;
    }
    invite({ name: name.trim(), email: email.trim(), role });
    toast.success(`Invitation sent to ${email.trim()}`);
    setName("");
    setEmail("");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Team members</CardTitle><CardDescription>{team.length} people in this workspace.</CardDescription></CardHeader>
        <CardContent className="divide-y divide-border">
          {team.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <div className="font-medium">{m.name}</div>
                <div className="text-sm text-muted-foreground">{m.email}</div>
              </div>
              {m.invited ? <StatusBadge status="pending" /> : null}
              <span className="rounded-full border border-border px-2.5 py-0.5 text-xs capitalize">{m.role}</span>
              <Button variant="ghost" size="icon" aria-label={`Remove ${m.name}`} disabled={m.id === currentId} onClick={() => remove(m.id)}>
                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Invite someone</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-[1fr_1fr_160px_auto] sm:items-end">
          <div className="space-y-2"><Label htmlFor="inv-name">Name</Label><Input id="inv-name" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="inv-email">Email</Label><Input id="inv-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Select value={role} onValueChange={(v) => setRole(v as Role)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="buyer">Buyer</SelectItem>
                <SelectItem value="supplier">Supplier</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={submit}>Send invite</Button>
        </CardContent>
      </Card>
    </div>
  );
}

function NotificationsTab() {
  const notifications = useSettingsStore((s) => s.notifications);
  const setNotification = useSettingsStore((s) => s.setNotification);
  return (
    <Card>
      <CardHeader><CardTitle>Email notifications</CardTitle><CardDescription>Choose what you're told about.</CardDescription></CardHeader>
      <CardContent className="divide-y divide-border">
        {NOTIFICATIONS.map((n) => (
          <div key={n.key} className="flex items-center justify-between gap-4 py-3">
            <div>
              <Label htmlFor={n.key} className="font-medium">{n.label}</Label>
              <p className="text-sm text-muted-foreground">{n.hint}</p>
            </div>
            <Switch id={n.key} checked={notifications[n.key]} onCheckedChange={(v) => setNotification(n.key, v)} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function AppearanceTab() {
  const themeMode = useSettingsStore((s) => s.themeMode);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);
  const compact = useSettingsStore((s) => s.compactTables);
  const setCompact = useSettingsStore((s) => s.setCompactTables);
  const setTheme = useUiStore((s) => s.setTheme);

  useEffect(() => {
    if (themeMode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => setTheme(mq.matches ? "dark" : "light");
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [themeMode, setTheme]);

  return (
    <Card>
      <CardHeader><CardTitle>Appearance</CardTitle></CardHeader>
      <CardContent className="space-y-6">
        <RadioGroup
          value={themeMode}
          onValueChange={(v) => {
            const mode = v as "light" | "dark" | "system";
            setThemeMode(mode);
            if (mode !== "system") setTheme(mode);
          }}
          className="flex flex-wrap gap-6"
        >
          {(["light", "dark", "system"] as const).map((m) => (
            <div key={m} className="flex items-center gap-2">
              <RadioGroupItem value={m} id={`theme-${m}`} />
              <Label htmlFor={`theme-${m}`}>{m === "system" ? "Follow system" : m === "light" ? "Light" : "Dark"}</Label>
            </div>
          ))}
        </RadioGroup>
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="compact" className="font-medium">Compact tables</Label>
            <p className="text-sm text-muted-foreground">Fit more rows on screen.</p>
          </div>
          <Switch id="compact" checked={compact} onCheckedChange={setCompact} />
        </div>
      </CardContent>
    </Card>
  );
}

function IntegrationsTab() {
  const items = [
    { icon: Mail, name: "Email", hint: "Send RFQs and orders from your own mailbox." },
    { icon: Server, name: "ERP", hint: "Sync purchase orders and stock with your ERP." },
    { icon: Receipt, name: "Accounting", hint: "Push approved invoices to your accounts." },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((i) => (
        <Card key={i.name}>
          <CardHeader>
            <i.icon className="h-5 w-5 text-gold" strokeWidth={1.5} />
            <CardTitle className="mt-2">{i.name}</CardTitle>
            <CardDescription>{i.hint}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" disabled><Plug className="h-4 w-4" strokeWidth={1.5} /> Coming soon</Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
