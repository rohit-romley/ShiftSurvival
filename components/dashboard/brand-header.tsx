import type { WorkerProfile } from "@/lib/types";

type BrandHeaderProps = {
  worker: WorkerProfile;
};

export function BrandHeader({ worker }: BrandHeaderProps) {
  return (
    <header className="flex flex-col gap-2 border-b border-border pb-6">
      <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
        ShiftSurvival
      </h1>
      <p className="max-w-2xl text-lg text-foreground/85">
        Know if you&apos;ll survive until rent — before you&apos;re broke.
      </p>
      <p className="text-sm text-muted-foreground">
        {worker.occupation} · {worker.city}, {worker.province} · rent burden:{" "}
        {worker.rentBurdenBand} · pay: {worker.payType}
      </p>
    </header>
  );
}
