import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle, Download, FolderOpen, Search, Trash2, Upload } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { StatusBadge } from "@/components/common/status-badge";
import { ErrorState, TableCard, TableSkeleton } from "@/components/common/table-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { UploadDocumentDialog } from "@/components/documents/upload-document-dialog";
import {
  DOCUMENT_LINK_LABELS,
  DOCUMENT_TYPE_LABELS,
  expiryState,
  formatDate,
  formatSize,
  type ExpiryState,
} from "@/components/documents/document-utils";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { mockApi } from "@/mocks/api";
import { DOCUMENT_TYPES, type DocumentLinkType, type DocumentRecord, type DocumentType } from "@/types";

export const Route = createFileRoute("/_authenticated/documents")({
  head: () => ({
    meta: [
      { title: "Documents — Heath & Keane Procurement" },
      { name: "description", content: "Store, search and track contracts, certificates and invoices." },
      { property: "og:title", content: "Documents — Heath & Keane Procurement" },
      { property: "og:description", content: "Store, search and track procurement documents." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DocumentsPage,
});

const EXPIRY_LABEL: Record<ExpiryState, string> = {
  none: "No expiry",
  valid: "Valid",
  expiring: "Expiring",
  expired: "Expired",
};

function LinkedRecord({ doc }: { doc: DocumentRecord }) {
  const label = doc.linkLabel ?? DOCUMENT_LINK_LABELS[doc.linkType];
  if (!doc.linkId) return <span className="text-muted-foreground">{label}</span>;
  const cls = "text-foreground underline-offset-4 hover:underline";
  if (doc.linkType === "rfq")
    return <Link to="/rfqs/$id" params={{ id: doc.linkId }} className={cls}>{label}</Link>;
  if (doc.linkType === "purchase_order")
    return <Link to="/purchase-orders/$id" params={{ id: doc.linkId }} className={cls}>{label}</Link>;
  if (doc.linkType === "shipment")
    return <Link to="/shipments/$id" params={{ id: doc.linkId }} className={cls}>{label}</Link>;
  if (doc.linkType === "supplier") return <Link to="/suppliers" className={cls}>{label}</Link>;
  return <span>{label}</span>;
}

function DocumentsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search, 250);
  const [type, setType] = useState<DocumentType | "all">("all");
  const [linkType, setLinkType] = useState<DocumentLinkType | "all">("all");
  const [expiry, setExpiry] = useState<ExpiryState | "all" | "attention">("all");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selected, setSelected] = useState<DocumentRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const docs = useQuery({
    queryKey: ["documents", "library", debounced, type, linkType],
    queryFn: () => mockApi.listDocuments({ search: debounced, type, linkType }),
  });
  const all = useQuery({ queryKey: ["documents", "all"], queryFn: () => mockApi.listDocuments({}) });

  const attention = useMemo(
    () => (all.data ?? []).filter((d) => ["expiring", "expired"].includes(expiryState(d))),
    [all.data],
  );

  const rows = useMemo(() => {
    const list = docs.data ?? [];
    if (expiry === "all") return list;
    if (expiry === "attention")
      return list.filter((d) => ["expiring", "expired"].includes(expiryState(d)));
    return list.filter((d) => expiryState(d) === expiry);
  }, [docs.data, expiry]);

  const remove = useMutation({
    mutationFn: (id: string) => mockApi.deleteDocument(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document deleted");
      setConfirmDelete(false);
      setSelected(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function download(doc: DocumentRecord) {
    if (doc.url) {
      const a = document.createElement("a");
      a.href = doc.url;
      a.download = doc.name;
      a.click();
    } else {
      toast.info("Sample document — no file is stored in the preview.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description="Contracts, certificates, invoices and packing lists in one place."
        actions={
          <Button onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" strokeWidth={1.5} /> Upload document
          </Button>
        }
      />

      {attention.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm">
          <AlertTriangle className="h-4 w-4 text-warning" strokeWidth={1.5} />
          <span className="flex-1">
            {attention.length} document{attention.length === 1 ? "" : "s"} expired or expiring within 60 days.
          </span>
          <Button size="sm" variant="outline" onClick={() => setExpiry("attention")}>
            Show only these
          </Button>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name, record or owner"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={type} onValueChange={(v) => setType(v as DocumentType | "all")}>
          <SelectTrigger className="w-[160px]" aria-label="Document type"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {DOCUMENT_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{DOCUMENT_TYPE_LABELS[t]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={linkType} onValueChange={(v) => setLinkType(v as DocumentLinkType | "all")}>
          <SelectTrigger className="w-[170px]" aria-label="Linked to"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any record</SelectItem>
            {(Object.keys(DOCUMENT_LINK_LABELS) as DocumentLinkType[]).map((l) => (
              <SelectItem key={l} value={l}>{DOCUMENT_LINK_LABELS[l]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={expiry} onValueChange={(v) => setExpiry(v as typeof expiry)}>
          <SelectTrigger className="w-[170px]" aria-label="Expiry"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any expiry</SelectItem>
            <SelectItem value="attention">Needs attention</SelectItem>
            <SelectItem value="valid">Valid</SelectItem>
            <SelectItem value="expiring">Expiring</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="none">No expiry</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <TableCard>
        {docs.isLoading ? (
          <TableSkeleton cols={7} />
        ) : docs.isError ? (
          <ErrorState message="Couldn't load documents." onRetry={() => void docs.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState icon={FolderOpen} title="No documents found" description="Try different filters or upload a file." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Linked to</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead className="text-right">Size</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Uploaded</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((doc) => {
                const state = expiryState(doc);
                return (
                  <TableRow key={doc.id} className="cursor-pointer" onClick={() => setSelected(doc)}>
                    <TableCell className="font-medium">{doc.name}</TableCell>
                    <TableCell>{DOCUMENT_TYPE_LABELS[doc.type]}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}><LinkedRecord doc={doc} /></TableCell>
                    <TableCell>{doc.owner}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatSize(doc.sizeKb)}</TableCell>
                    <TableCell>
                      {state === "none" ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <StatusBadge status={EXPIRY_LABEL[state]} />
                          <span className="text-xs text-muted-foreground">{formatDate(doc.expiresAt)}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{formatDate(doc.uploadedAt)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </TableCard>

      <UploadDocumentDialog open={uploadOpen} onOpenChange={setUploadOpen} />

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {selected ? (
            <>
              <SheetHeader>
                <SheetTitle className="break-all">{selected.name}</SheetTitle>
                <SheetDescription>{DOCUMENT_TYPE_LABELS[selected.type]}</SheetDescription>
              </SheetHeader>
              <dl className="mt-6 grid grid-cols-[120px_1fr] gap-y-3 px-4 text-sm">
                <dt className="text-muted-foreground">Linked to</dt>
                <dd><LinkedRecord doc={selected} /></dd>
                <dt className="text-muted-foreground">Owner</dt>
                <dd>{selected.owner}</dd>
                <dt className="text-muted-foreground">Size</dt>
                <dd>{formatSize(selected.sizeKb)}</dd>
                <dt className="text-muted-foreground">Uploaded</dt>
                <dd>{formatDate(selected.uploadedAt)}</dd>
                <dt className="text-muted-foreground">Expiry</dt>
                <dd>
                  {selected.expiresAt
                    ? `${formatDate(selected.expiresAt)} · ${EXPIRY_LABEL[expiryState(selected)]}`
                    : "No expiry"}
                </dd>
              </dl>
              {selected.versions.length ? (
                <div className="mt-6 px-4">
                  <h3 className="mb-2 text-sm font-medium">Versions</h3>
                  <ul className="space-y-2 text-sm">
                    {selected.versions.map((v) => (
                      <li key={v.version} className="rounded-lg border border-border px-3 py-2">
                        <div className="font-medium">v{v.version} · {formatDate(v.uploadedAt)}</div>
                        <div className="text-xs text-muted-foreground">{v.uploadedBy} — {v.note}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="mt-6 flex gap-2 px-4 pb-6">
                <Button variant="outline" onClick={() => download(selected)}>
                  <Download className="h-4 w-4" strokeWidth={1.5} /> Download
                </Button>
                <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} /> Delete
                </Button>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this document?</AlertDialogTitle>
            <AlertDialogDescription>
              {selected?.name} will be removed from the library and any linked records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => selected && remove.mutate(selected.id)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
