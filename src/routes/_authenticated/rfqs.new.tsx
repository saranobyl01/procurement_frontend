import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { RfqForm, type RfqFormValues } from "@/components/rfqs/rfq-form";
import { mockApi } from "@/mocks/api";

export const Route = createFileRoute("/_authenticated/rfqs/new")({
  head: () => ({
    meta: [
      { title: "Create RFQ — Heath & Keane Procurement" },
      { name: "description", content: "Create a new request for quotation and invite suppliers." },
    ],
  }),
  component: RfqNewPage,
});

function RfqNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: (values: RfqFormValues) =>
      mockApi.createRfq({
        ...values,
        items: values.items.map((item, index) => ({ ...item, id: item.id || `li-${Date.now()}-${index}` })),
      }),
    onSuccess: (rfq) => {
      void queryClient.invalidateQueries({ queryKey: ["rfqs"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("RFQ created");
      navigate({ to: "/rfqs/$id", params: { id: rfq.id } });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Create RFQ" description="Build a new sourcing event in three steps." />
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <RfqForm
          onSubmit={(values) => create.mutate(values)}
          isSubmitting={create.isPending}
        />
      </div>
    </div>
  );
}
