# Next step — B. Documents hub & Settings pages

The quick search (A) is done. Next on the roadmap is turning the two remaining placeholder pages into working screens. Both still show "coming soon" today.

## Documents (`/documents`)
- Library table: name, type, linked record, owner, size, expiry, uploaded date.
- Search box plus filters for document type, linked record type and expiry status.
- Warning strip at the top for certificates expired or expiring within 60 days, with a "Show only these" shortcut.
- "Upload document" button using the existing upload box (drag-and-drop, type, expiry, link to a supplier / RFQ / order / shipment).
- Click a row to open a side panel: details, linked record (clickable), download, delete with confirmation.
- Sidebar icon for Documents changed from the truck to a folder icon.

## Settings (`/settings`)
Tabbed page:
- **Profile** — name, email, company, role (read-only), save button.
- **Team** — list of workspace users with role badges; invite form (name, email, role) adding to the list.
- **Notifications** — on/off switches for RFQ responses, quote expiry, order updates, shipment delays, certificate expiry, weekly AI briefing.
- **Appearance** — light / dark / follow system, compact table density.
- **Integrations** — cards for email, ERP and accounting with "Connect" buttons marked as coming soon.
All settings are saved in this browser only until a real backend is connected.

## After this
Once you approve, I'll move on to C — lifecycle steppers and quick row actions.

## Technical notes
- Documents: rewrite `_authenticated/documents.tsx` using `mockApi` document methods, `UploadDocumentDialog`, `document-utils`, `TableCard`, `StatusBadge`, `Sheet`; queries under `["documents"]`.
- Settings: rewrite `_authenticated/settings.tsx` with `Tabs`; new persisted `settings-store` (zustand, localStorage `hk.settings`); profile edits update `useAuthStore` user; theme reuses existing `ui-store` dark mode.
- Keep `head()` metadata on both routes; type check and Playwright click-through of both pages before handing back.
