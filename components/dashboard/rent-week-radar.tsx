"use client";

import { useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RentWeek, WeekStatus } from "@/lib/types";

type RentWeekRadarProps = {
  weeks: RentWeek[];
};

const STATUS_VARIANT: Record<
  WeekStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  GREEN: "default",
  YELLOW: "secondary",
  RED: "destructive",
};

function formatWeekStart(isoDate: string): string {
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

export function RentWeekRadar({ weeks }: RentWeekRadarProps) {
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rent Week Radar</CardTitle>
        <CardDescription>
          Weekly runway — buffer days before rent pressure hits
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {weeks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No weekly cashflow data for this worker yet.
          </p>
        ) : (
          <>
            <div
              className="flex gap-2 overflow-x-auto pb-1"
              role="list"
              aria-label="Rent week runway"
            >
              {weeks.map((week) => {
                const isSelected = selectedWeek === week.weekStart;
                return (
                  <button
                    key={week.weekStart}
                    type="button"
                    role="listitem"
                    data-status={week.status}
                    aria-pressed={isSelected}
                    aria-label={`Week of ${formatWeekStart(week.weekStart)}, ${week.status}, net ${formatCad(week.netCashflowCad)}`}
                    onClick={() =>
                      setSelectedWeek(isSelected ? null : week.weekStart)
                    }
                    className={cn(
                      "week-cell flex min-w-[5.5rem] flex-col gap-1.5 rounded-lg border border-border border-l-4 px-3 py-2.5 text-left transition-colors hover:ring-2 hover:ring-ring/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected && "ring-2 ring-ring/50",
                    )}
                  >
                    <Badge variant={STATUS_VARIANT[week.status]} className="w-fit">
                      {week.status}
                    </Badge>
                    <span className="text-xs font-medium text-foreground">
                      {formatWeekStart(week.weekStart)}
                    </span>
                    <span className="font-mono text-sm font-semibold tabular-nums">
                      {formatCad(week.netCashflowCad)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {week.bufferDays !== null
                        ? `${week.bufferDays.toFixed(1)}d buffer`
                        : "No buffer data"}
                    </span>
                  </button>
                );
              })}
            </div>
            {selectedWeek !== null && (
              <p className="text-sm text-muted-foreground">
                {weeks.find((w) => w.weekStart === selectedWeek)?.negativeBalance
                  ? "This week ends with a negative balance — rent pressure is high."
                  : "This week stays above zero, but watch buffer days before spending."}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
