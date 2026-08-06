import { createFileRoute, Outlet } from "@tanstack/react-router";
import { queryOptions } from "@tanstack/react-query";
import { mockApi } from "@/mocks/api";

export const rfqQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ["rfq", id],
    queryFn: () => mockApi.getRfq(id),
  });

export const Route = createFileRoute("/_authenticated/rfqs/$id")({
  loader: async ({ params, context }) => {
    await context.queryClient.ensureQueryData(rfqQueryOptions(params.id));
  },
  component: RfqLayout,
});

function RfqLayout() {
  return <Outlet />;
}
