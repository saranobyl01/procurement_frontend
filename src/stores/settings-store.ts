import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "@/types";

export type NotificationKey =
  | "rfqResponses"
  | "quoteExpiry"
  | "orderUpdates"
  | "shipmentDelays"
  | "certificateExpiry"
  | "weeklyBriefing";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  invited?: boolean;
}

interface SettingsState {
  notifications: Record<NotificationKey, boolean>;
  themeMode: "light" | "dark" | "system";
  compactTables: boolean;
  team: TeamMember[];
  setNotification: (key: NotificationKey, value: boolean) => void;
  setThemeMode: (mode: "light" | "dark" | "system") => void;
  setCompactTables: (value: boolean) => void;
  inviteMember: (member: Omit<TeamMember, "id" | "invited">) => void;
  removeMember: (id: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      notifications: {
        rfqResponses: true,
        quoteExpiry: true,
        orderUpdates: true,
        shipmentDelays: true,
        certificateExpiry: true,
        weeklyBriefing: false,
      },
      themeMode: "light",
      compactTables: false,
      team: [
        { id: "u-1", name: "Amelia Hart", email: "amelia.hart@heathkeane.com", role: "buyer" },
        { id: "u-2", name: "Oliver Keane", email: "oliver.keane@heathkeane.com", role: "admin" },
        { id: "u-3", name: "Priya Nair", email: "priya.nair@heathkeane.com", role: "buyer" },
      ],
      setNotification: (key, value) =>
        set((s) => ({ notifications: { ...s.notifications, [key]: value } })),
      setThemeMode: (themeMode) => set({ themeMode }),
      setCompactTables: (compactTables) => set({ compactTables }),
      inviteMember: (member) =>
        set((s) => ({ team: [...s.team, { ...member, id: `u-${Date.now()}`, invited: true }] })),
      removeMember: (id) => set((s) => ({ team: s.team.filter((m) => m.id !== id) })),
    }),
    { name: "hk.settings" },
  ),
);
