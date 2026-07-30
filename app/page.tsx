import { ActionStrip } from "@/components/dashboard/action-strip";
import { BrandHeader } from "@/components/dashboard/brand-header";
import { BillPayTimeline } from "@/components/dashboard/bill-pay-timeline";
import { RentWeekRadar } from "@/components/dashboard/rent-week-radar";
import { SafeToSpendPanel } from "@/components/dashboard/safe-to-spend";
import { WorkerControls } from "@/components/dashboard/worker-controls";
import { buildDashboard } from "@/lib/calculations/build-dashboard";
import { DEFAULT_WORKER_ID } from "@/lib/config";
import { loadDataStore } from "@/lib/data/loader";

type SearchParams = Promise<{ worker?: string; demo?: string }>;

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const workerId = sp.worker ?? DEFAULT_WORKER_ID;
  const useDemo = sp.demo !== "0";
  const asOf = useDemo ? new Date(2026, 3, 28) : new Date();

  const store = await loadDataStore();
  const workerIds = store.listWorkerIds();
  const resolvedWorkerId = workerIds.includes(workerId)
    ? workerId
    : DEFAULT_WORKER_ID;

  const payload = await buildDashboard(resolvedWorkerId, asOf);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <BrandHeader worker={payload.worker} />
      <WorkerControls
        workerIds={workerIds}
        workerId={resolvedWorkerId}
        demo={useDemo}
      />
      <ActionStrip actions={payload.actions} />
      <SafeToSpendPanel
        result={payload.safeToSpend}
        advances={payload.advances}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <RentWeekRadar weeks={payload.rentWeeks} />
        <BillPayTimeline collisions={payload.collisions} />
      </div>
    </main>
  );
}
