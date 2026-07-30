export type SpendStatus = "OK" | "TIGHT" | "CRITICAL" | "DANGER";
export type WeekStatus = "GREEN" | "YELLOW" | "RED";

export type BreakdownLine = {
  label: string;
  amountCad: number;
  description?: string;
};

export type SafeToSpendResult = {
  amountCad: number;
  status: SpendStatus;
  headline: string;
  breakdown: BreakdownLine[];
  asOf: string;
};

export type RentWeek = {
  weekStart: string;
  netCashflowCad: number;
  bufferDays: number | null;
  status: WeekStatus;
  negativeBalance: boolean;
};

export type BillPayCollision = {
  obligationName: string;
  dueDate: string;
  expectedPayDate: string;
  gapDays: number;
  amountCad: number;
};

export type WorkerProfile = {
  workerId: string;
  occupation: string;
  city: string;
  province: string;
  rentBurdenBand: string;
  payType: string;
};

export type AdvanceInsight = {
  selection: "outstanding" | "recent" | "median" | "none";
  amountCad: number | null;
  feeCad: number | null;
  hasOutstanding: boolean;
};

export type ActionKind = "dont_spend" | "gap" | "advance";

export type ActionAdvice = {
  kind: ActionKind;
  label: string;
  detail: string;
};

export type TransactionRow = {
  workerId: string;
  txnTs: Date;
  direction: string;
  amountCad: number;
  isEssential: number;
  runningBalanceCad: number;
};

export type EarningsRow = {
  workerId: string;
  workDate: Date;
  netPayCad: number;
  paidSameDay: number;
};

export type ObligationRow = {
  workerId: string;
  name: string;
  category: string;
  amountCad: number;
  dueDayOfMonth: number;
};

export type WeeklyCashflowRow = {
  workerId: string;
  weekStart: Date;
  netCashflowCad: number;
  bufferDaysEstimate: number | null;
  negativeBalanceFlag: number;
};

export type AdvanceRow = {
  workerId: string;
  requestedAt: Date;
  amountCad: number;
  feeCad: number;
  status: string;
  reasonCode: string;
};

export type WorkerData = {
  workerId: string;
  worker: WorkerProfile;
  dailyEarnings: EarningsRow[];
  transactions: TransactionRow[];
  obligations: ObligationRow[];
  weeklyCashflow: WeeklyCashflowRow[];
  advances: AdvanceRow[];
};

export type DashboardPayload = {
  worker: WorkerProfile;
  asOf: string;
  safeToSpend: SafeToSpendResult;
  rentWeeks: RentWeek[];
  collisions: BillPayCollision[];
  advances: AdvanceInsight;
  actions: ActionAdvice[];
};
