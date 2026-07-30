import {
  EARNINGS_FORECAST_DAYS,
  EARNINGS_ROLLING_DAYS,
  ESSENTIAL_BURN_LOOKBACK_DAYS,
  OBLIGATIONS_LOOKAHEAD_DAYS,
  STATUS_CRITICAL,
  STATUS_OK,
  STATUS_TIGHT,
} from "@/lib/config";
import {
  addDays,
  obligationDueDate,
  toISODate,
  toUtcCalendarIso,
} from "@/lib/calculations/dates";
import type {
  BreakdownLine,
  ObligationRow,
  SafeToSpendResult,
  SpendStatus,
  TransactionRow,
  WorkerData,
} from "@/lib/types";

type ObligationDetail = {
  name: string;
  category: string;
  dueDate: Date;
  amountCad: number;
};

function statusForAmount(amount: number): SpendStatus {
  if (amount >= STATUS_OK) {
    return "OK";
  }
  if (amount >= STATUS_TIGHT) {
    return "TIGHT";
  }
  if (amount >= STATUS_CRITICAL) {
    return "CRITICAL";
  }
  return "DANGER";
}

function currentBalance(
  transactions: TransactionRow[],
  asOf: Date,
): number {
  if (transactions.length === 0) {
    return 0;
  }

  const asOfIso = toISODate(asOf);
  const eligible = transactions.filter(
    (txn) => toISODate(txn.txnTs) <= asOfIso,
  );
  if (eligible.length === 0) {
    return 0;
  }

  eligible.sort((a, b) => a.txnTs.getTime() - b.txnTs.getTime());
  return eligible[eligible.length - 1].runningBalanceCad;
}

function expectedEarnings(
  dailyEarnings: WorkerData["dailyEarnings"],
  asOf: Date,
): number {
  if (dailyEarnings.length === 0) {
    return 0;
  }

  const windowStart = addDays(asOf, -(EARNINGS_ROLLING_DAYS - 1));
  const windowStartIso = toISODate(windowStart);
  const asOfIso = toISODate(asOf);

  const inWindow = dailyEarnings.filter((row) => {
    const workDayIso = toUtcCalendarIso(row.workDate);
    return workDayIso >= windowStartIso && workDayIso <= asOfIso;
  });

  const rollingAvg =
    inWindow.reduce((sum, row) => sum + row.netPayCad, 0) /
    EARNINGS_ROLLING_DAYS;
  return rollingAvg * EARNINGS_FORECAST_DAYS;
}

function obligationsDue(
  obligations: ObligationRow[],
  asOf: Date,
  lookaheadDays: number,
): { total: number; details: ObligationDetail[] } {
  if (obligations.length === 0) {
    return { total: 0, details: [] };
  }

  const horizon = addDays(asOf, lookaheadDays);
  const horizonIso = toISODate(horizon);
  let total = 0;
  const details: ObligationDetail[] = [];

  for (const row of obligations) {
    const dueDate = obligationDueDate(asOf, row.dueDayOfMonth);
    if (toISODate(dueDate) > horizonIso) {
      continue;
    }
    total += row.amountCad;
    details.push({
      name: row.name,
      category: row.category,
      dueDate,
      amountCad: row.amountCad,
    });
  }

  return { total, details };
}

function essentialDailyBurn(
  transactions: TransactionRow[],
  asOf: Date,
): number {
  if (transactions.length === 0) {
    return 0;
  }

  const windowStart = addDays(asOf, -ESSENTIAL_BURN_LOOKBACK_DAYS);
  const windowStartIso = toISODate(windowStart);
  const asOfIso = toISODate(asOf);

  const essentialDebits = transactions.filter((txn) => {
    const txnDateIso = toISODate(txn.txnTs);
    return (
      txnDateIso > windowStartIso &&
      txnDateIso <= asOfIso &&
      txn.direction === "debit" &&
      txn.isEssential === 1
    );
  });

  if (essentialDebits.length === 0) {
    return 0;
  }

  const sum = essentialDebits.reduce((acc, txn) => acc + txn.amountCad, 0);
  return sum / ESSENTIAL_BURN_LOOKBACK_DAYS;
}

function headline(
  obligationDetails: ObligationDetail[],
  asOf: Date,
): string {
  const housing: { name: string; dueDate: Date }[] = [];
  for (const item of obligationDetails) {
    if (item.category.toLowerCase() === "housing") {
      housing.push({ name: item.name, dueDate: item.dueDate });
    }
  }

  if (housing.length === 0) {
    return "Watch essentials and upcoming bills.";
  }

  housing.sort(
    (a, b) => a.dueDate.getTime() - b.dueDate.getTime(),
  );
  const rentName = housing[0].name;
  const rentDue = housing[0].dueDate;
  const daysUntil = Math.round(
    (rentDue.getTime() - asOf.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysUntil <= 0) {
    return `${rentName} due — spend carefully`;
  }
  if (daysUntil === 1) {
    return `${rentName} tomorrow — spend carefully`;
  }
  return `${rentName} in ${daysUntil} days — spend carefully`;
}

export function computeSafeToSpend(
  data: WorkerData,
  asOf: Date,
): SafeToSpendResult {
  const balance = currentBalance(data.transactions, asOf);
  const earnings = expectedEarnings(data.dailyEarnings, asOf);
  const { total: obligationsTotal, details: obligationDetails } =
    obligationsDue(data.obligations, asOf, OBLIGATIONS_LOOKAHEAD_DAYS);
  const dailyBurn = essentialDailyBurn(data.transactions, asOf);
  const essentialsReserve = dailyBurn * OBLIGATIONS_LOOKAHEAD_DAYS;

  const amount =
    balance + earnings - obligationsTotal - essentialsReserve;
  const status = statusForAmount(amount);
  const headlineText = headline(obligationDetails, asOf);

  const breakdown: BreakdownLine[] = [
    { label: "Balance now", amountCad: balance },
    {
      label: `Expected earnings (${EARNINGS_FORECAST_DAYS} days)`,
      amountCad: earnings,
    },
    {
      label: `Upcoming bills (${OBLIGATIONS_LOOKAHEAD_DAYS} days)`,
      amountCad: -obligationsTotal,
    },
    { label: "Daily essentials reserve", amountCad: -essentialsReserve },
  ];

  return {
    amountCad: amount,
    status,
    headline: headlineText,
    breakdown,
    asOf: toISODate(asOf),
  };
}
