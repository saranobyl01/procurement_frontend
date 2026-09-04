import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mockApi } from "@/mocks/api";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { Rfq, RfqResponse } from "@/types";
import { useNavigate } from "@tanstack/react-router";

function bestBy(responses: RfqResponse[], key: keyof Pick<RfqResponse, "unitPrice" | "leadTimeDays">) {
  if (!responses.length) return null;
  const sorted = [...responses].sort((a, b) => (a[key] as number) - (b[key] as number));
  return sorted[0]!;
}

export function RfqResponseComparison({ rfq }: { rfq: Rfq }) {
  const responses = rfq.responses;
  const cheapest = bestBy(responses, "unitPrice");
  const fastest = bestBy(responses, "leadTimeDays");
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const createQuote = useMutation({
    mutationFn: (response: RfqResponse) => mockApi.createQuotationFromRfqResponse(rfq.id, response),
    onSuccess: (quotation) => {
      void queryClient.invalidateQueries({ queryKey: ["quotations"] });
      void queryClient.invalidateQueries({ queryKey: ["rfq", rfq.id] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Quotation ${quotation.reference} created`);
      navigate({ to: "/quotations/$id", params: { id: quotation.id } });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (!responses.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Supplier responses</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No responses yet. Responses will appear here once suppliers submit their quotations.
          </p>
        </CardContent>
      </Card>
    );
  }

  const totalQuantity = rfq.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Supplier responses</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
              <tr className="text-xs text-muted-foreground uppercase">
                <th className="px-4 py-3 font-medium">Supplier</th>
                <th className="px-4 py-3 font-medium">Unit price</th>
                <th className="px-4 py-3 font-medium">Total price</th>
                <th className="px-4 py-3 font-medium">Lead time</th>
                <th className="px-4 py-3 font-medium">Incoterm</th>
                <th className="px-4 py-3 font-medium">Valid until</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {responses.map((response) => {
                const isCheapest = response === cheapest;
                const isFastest = response === fastest;
                return (
                  <tr key={response.supplierId} className="hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium">{response.supplierName}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {isCheapest ? (
                        <Badge variant="secondary" className="mr-2 bg-success/10 text-success border-success/30">
                          Best price
                        </Badge>
                      ) : null}
                      {rfq.currency} {response.unitPrice.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {rfq.currency} {response.totalPrice.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {isFastest ? (
                        <Badge variant="secondary" className="mr-2 bg-info/10 text-info border-info/30">
                          Fastest
                        </Badge>
                      ) : null}
                      {response.leadTimeDays} days
                    </td>
                    <td className="px-4 py-3">{response.incoterm}</td>
                    <td className="px-4 py-3">{new Date(response.validUntil).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => createQuote.mutate(response)}
                        disabled={createQuote.isPending}
                      >
                        <Plus className="mr-1 h-3.5 w-3.5" />
                        Create quote
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Based on a total quantity of {totalQuantity.toLocaleString()} units across {rfq.items.length} line item
          {rfq.items.length === 1 ? "" : "s"}.
        </p>
      </CardContent>
    </Card>
  );
}
