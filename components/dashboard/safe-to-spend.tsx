import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCad, formatCadBreakdown, formatCadHero } from "@/lib/format-cad";
import type { AdvanceInsight, SafeToSpendResult, SpendStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type SafeToSpendPanelProps = {
  result: SafeToSpendResult;
  advances: AdvanceInsight;
};

function statusBadgeVariant(
  status: SpendStatus,
): "destructive" | "outline" | "secondary" {
  switch (status) {
    case "DANGER":
    case "CRITICAL":
      return "destructive";
    case "TIGHT":
      return "outline";
    case "OK":
      return "secondary";
  }
}

function statusBadgeClass(status: SpendStatus): string {
  switch (status) {
    case "OK":
      return "border-success/30 bg-success/10 text-success";
    case "TIGHT":
      return "border-warning/40 bg-warning/10 text-warning-foreground";
    default:
      return "";
  }
}

function statusBorderClass(status: SpendStatus): string {
  switch (status) {
    case "DANGER":
    case "CRITICAL":
      return "ring-destructive/40";
    case "TIGHT":
      return "ring-warning/40";
    case "OK":
      return "ring-success/30";
  }
}

function statusAmountClass(status: SpendStatus): string {
  switch (status) {
    case "DANGER":
    case "CRITICAL":
      return "text-destructive";
    case "TIGHT":
      return "text-warning-foreground";
    case "OK":
      return "text-success";
  }
}

function breakdownDisplayAmount(label: string, amountCad: number): string {
  const lower = label.toLowerCase();
  const isDeduction =
    amountCad < 0 ||
    lower.includes("bill") ||
    lower.includes("essential") ||
    lower.includes("obligation");

  if (isDeduction) {
    return formatCadBreakdown(-Math.abs(amountCad));
  }

  const prefix = lower.includes("expected") && amountCad >= 0 ? "+" : "";
  return `${prefix}${formatCadBreakdown(amountCad)}`;
}

export function SafeToSpendPanel({ result, advances }: SafeToSpendPanelProps) {
  return (
    <Card className={cn("ring-2", statusBorderClass(result.status))}>
      <CardHeader className="items-center text-center">
        <CardDescription className="text-xs font-medium uppercase tracking-widest">
          Safe to spend today
        </CardDescription>
        <div className="flex flex-col items-center gap-3 pt-2">
          <p
            className={cn(
              "font-mono text-5xl font-bold tracking-tight sm:text-6xl",
              statusAmountClass(result.status),
            )}
          >
            {formatCadHero(result.amountCad)}
          </p>
          <Badge
            variant={statusBadgeVariant(result.status)}
            className={statusBadgeClass(result.status)}
          >
            {result.status}
          </Badge>
        </div>
        <CardTitle className="max-w-xl pt-2 text-base font-normal text-foreground/90">
          {result.headline}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Accordion>
          <AccordionItem value="why">
            <AccordionTrigger>Why this number?</AccordionTrigger>
            <AccordionContent>
              <ul className="flex flex-col gap-3">
                {result.breakdown.map((line) => (
                  <li
                    key={line.label}
                    className="flex flex-col gap-0.5 border-b border-border/60 pb-3 last:border-0 last:pb-0"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-medium">{line.label}</span>
                      <span className="shrink-0 font-mono text-sm tabular-nums">
                        {breakdownDisplayAmount(line.label, line.amountCad)}
                      </span>
                    </div>
                    {line.description ? (
                      <p className="text-xs text-muted-foreground">
                        {line.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {advances.hasOutstanding &&
        advances.amountCad != null &&
        advances.feeCad != null ? (
          <p className="text-sm text-muted-foreground">
            Outstanding advance on file: {formatCad(advances.amountCad)} +{" "}
            {formatCad(advances.feeCad)} fee
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
