import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { getRouteApi } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { RfqForm, type RfqFormValues } from "@/components/rfqs/rfq-form";
import { mockApi } from "@/mocks/api";
import { rfqQueryOptions } from "./rfqs.$id";

const routeApi = getRouteApi("/_authenticated/rfqs/$id");

export const Route = createFileRoute("/_authenticated/rfqs/$id/edit")({
  head: () => ({
    meta: [
      { title: "Edit RFQ — Heath & Keane Procurement" },
      { name: "description", content: "Edit RFQ details, line items and invited suppliers." },
    ],
  }),
  component: RfqEditPage,
});

function RfqEditPage() {
  const { id } = routeApi.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: rfq } = useSuspenseQuery(rfqQueryOptions(id));

  const update = useMutation({
    mutationFn: (values: RfqFormValues) =>
      mockApi.updateRfq(id, {
        ...values,
        status: values.status === "sent" && rfq.status === "draft" ? "sent" : rfq.status,
        items: values.items.map((item, index) => ({ ...item, id: item.id || `li-${Date.now()}-${index}` })),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["rfqs"] });
      void queryClient.invalidateQueries({ queryKey: ["rfq", id] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("RFQ updated");
      navigate({ to: "/rfqs/$id", params: { id } });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Edit RFQ" description={`Update ${rfq.reference}.`} />
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <RfqForm
          initialRfq={rfq}
          onSubmit={(values, action) => update.mutate(values)}
          isSubmitting={update.isPending}
        />
      </div>
    </div>
  );
}
