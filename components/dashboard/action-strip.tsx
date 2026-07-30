import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import type { ActionAdvice, ActionKind } from "@/lib/types";
import { cn } from "@/lib/utils";

type ActionStripProps = {
  actions: ActionAdvice[];
};

function actionBadgeVariant(
  kind: ActionKind,
): "destructive" | "outline" | "secondary" {
  switch (kind) {
    case "dont_spend":
      return "destructive";
    case "gap":
      return "outline";
    case "advance":
      return "secondary";
  }
}

function actionAlertVariant(
  kind: ActionKind,
): "default" | "destructive" {
  return kind === "dont_spend" ? "destructive" : "default";
}

function actionBadgeClass(kind: ActionKind): string {
  if (kind === "gap") {
    return "border-warning/40 bg-warning/10 text-warning-foreground";
  }
  return "";
}

export function ActionStrip({ actions }: ActionStripProps) {
  if (actions.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="action-strip-heading" className="flex flex-col gap-3">
      <h2
        id="action-strip-heading"
        className="font-heading text-sm font-semibold uppercase tracking-wide text-muted-foreground"
      >
        What should I do today?
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {actions.map((action) => (
          <Alert
            key={action.kind}
            variant={actionAlertVariant(action.kind)}
            className={cn(
              "h-full",
              action.kind === "gap" &&
                "border-warning/30 bg-warning/5 text-foreground",
            )}
          >
            <Badge
              variant={actionBadgeVariant(action.kind)}
              className={actionBadgeClass(action.kind)}
            >
              {action.label}
            </Badge>
            <AlertDescription className="mt-2">{action.detail}</AlertDescription>
          </Alert>
        ))}
      </div>
    </section>
  );
}
