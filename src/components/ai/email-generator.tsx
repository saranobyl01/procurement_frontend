import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Copy, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mockApi } from "@/mocks/api";
import { generateEmail } from "@/mocks/ai";
import { AiDisclaimer } from "./ai-markdown";
import { EMAIL_PURPOSES, type EmailDraftInput, type EmailPurpose, type EmailTone } from "@/types";

const TONES: { value: EmailTone; label: string }[] = [
  { value: "formal", label: "Formal" },
  { value: "direct", label: "Direct" },
  { value: "warm", label: "Warm" },
];

export function EmailGenerator({
  supplierId: fixedSupplierId,
  rfqId,
  purchaseOrderId,
  defaultPurpose,
}: {
  supplierId?: string;
  rfqId?: string;
  purchaseOrderId?: string;
  defaultPurpose?: EmailPurpose;
}) {
  const suppliersQuery = useQuery({
    queryKey: ["suppliers", "all"],
    queryFn: () => mockApi.listSuppliers({ pageSize: 100 }),
  });
  const suppliers = suppliersQuery.data?.items ?? [];

  const [supplierId, setSupplierId] = useState(fixedSupplierId ?? "");
  const [purpose, setPurpose] = useState<EmailPurpose>(defaultPurpose ?? "rfq_invitation");
  const [tone, setTone] = useState<EmailTone>("formal");
  const [instructions, setInstructions] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  const effectiveSupplierId = fixedSupplierId ?? supplierId;

  async function generate() {
    if (!effectiveSupplierId) {
      toast.error("Pick a supplier first");
      return;
    }
    setBusy(true);
    try {
      const input: EmailDraftInput = {
        supplierId: effectiveSupplierId,
        purpose,
        tone,
        ...(instructions.trim() ? { instructions } : {}),
        ...(rfqId ? { rfqId } : {}),
        ...(purchaseOrderId ? { purchaseOrderId } : {}),
      };
      const draft = await generateEmail(input);
      setSubject(draft.subject);
      setBody(draft.body);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    toast.success("Draft copied to clipboard");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Draft an email</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {fixedSupplierId ? null : (
            <div className="space-y-2">
              <Label>Supplier</Label>
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a supplier" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Purpose</Label>
            <Select value={purpose} onValueChange={(value) => setPurpose(value as EmailPurpose)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EMAIL_PURPOSES.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Tone</Label>
            <Select value={tone} onValueChange={(value) => setTone(value as EmailTone)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TONES.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Extra instructions (optional)</Label>
            <Textarea
              rows={3}
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              placeholder="Mention the new packaging spec…"
            />
          </div>

          <Button onClick={() => void generate()} disabled={busy} className="w-full">
            <Sparkles className="mr-1.5 h-4 w-4" />
            {busy ? "Drafting…" : body ? "Regenerate" : "Generate draft"}
          </Button>
          <AiDisclaimer />
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Draft</CardTitle>
          {body ? (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => void generate()} disabled={busy}>
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Regenerate
              </Button>
              <Button variant="outline" size="sm" onClick={() => void copy()}>
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Copy
              </Button>
            </div>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          {body ? (
            <>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input value={subject} onChange={(event) => setSubject(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Body</Label>
                <Textarea
                  rows={18}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  className="font-sans leading-relaxed"
                />
              </div>
            </>
          ) : (
            <p className="py-16 text-center text-sm text-muted-foreground">
              Choose a supplier and purpose, then generate a draft you can edit and copy.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
