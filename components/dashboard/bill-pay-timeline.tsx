import { CheckCircle2Icon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { BillPayCollision } from "@/lib/types";

type BillPayTimelineProps = {
  collisions: BillPayCollision[];
};

function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
}

function formatCad(amount: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function CollisionTrack({ collision }: { collision: BillPayCollision }) {
  const gapLabel =
    collision.gapDays === 1
      ? "1-day gap"
      : `${collision.gapDays}-day gap`;

  return (
    <div className="flex flex-col gap-2">
      <div
        className="relative flex items-center gap-2"
        aria-hidden="true"
      >
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <span className="size-3 shrink-0 rounded-full bg-destructive ring-2 ring-destructive/30" />
          <span className="text-center text-xs font-medium text-foreground">
            Due
          </span>
          <span className="text-center text-xs text-muted-foreground">
            {formatShortDate(collision.dueDate)}
          </span>
        </div>

        <div className="flex min-w-[4rem] flex-col items-center gap-0.5 px-1">
          <div className="h-0.5 w-full rounded-full bg-warning/60" />
          <span className="whitespace-nowrap text-xs font-semibold text-warning-foreground">
            {gapLabel}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <span className="size-3 shrink-0 rounded-full bg-success ring-2 ring-success/30" />
          <span className="text-center text-xs font-medium text-foreground">
            Pay
          </span>
          <span className="text-center text-xs text-muted-foreground">
            {formatShortDate(collision.expectedPayDate)}
          </span>
        </div>
      </div>

      <p className="text-center text-sm font-medium text-foreground">
        {collision.obligationName}{" "}
        <span className="font-mono tabular-nums text-muted-foreground">
          ({formatCad(collision.amountCad)})
        </span>
      </p>
    </div>
  );
}

export function BillPayTimeline({ collisions }: BillPayTimelineProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bill vs Pay</CardTitle>
        <CardDescription>
          Bills due before your next pay lands — timing gaps in the next 14 days
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {collisions.length === 0 ? (
          <Alert className="border-success/40 bg-success/10 text-success-foreground">
            <CheckCircle2Icon className="text-success" />
            <AlertTitle className="text-success-foreground">
              All clear
            </AlertTitle>
            <AlertDescription className="text-success-foreground/90">
              No bill/pay collisions in the next 14 days — you&apos;re aligned.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <div className="flex flex-col gap-6" aria-hidden="true">
              {collisions.map((collision) => (
                <CollisionTrack
                  key={`${collision.obligationName}-${collision.dueDate}`}
                  collision={collision}
                />
              ))}
            </div>

            <ul
              className="flex flex-col gap-2 border-t border-border pt-4"
              aria-label="Bill and pay collision details"
            >
              {collisions.map((collision) => (
                <li
                  key={`list-${collision.obligationName}-${collision.dueDate}`}
                  className="text-sm text-foreground"
                >
                  <span className="font-medium">{collision.obligationName}</span>{" "}
                  ({formatCad(collision.amountCad)}) due{" "}
                  <time dateTime={collision.dueDate}>
                    {formatShortDate(collision.dueDate)}
                  </time>{" "}
                  before pay lands{" "}
                  <time dateTime={collision.expectedPayDate}>
                    {formatShortDate(collision.expectedPayDate)}
                  </time>{" "}
                  —{" "}
                  <span className="font-medium text-warning-foreground">
                    {collision.gapDays}-day gap
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
