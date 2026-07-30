import { parse } from "csv-parse/sync";
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "@/lib/config";
import type {
  AdvanceRow,
  EarningsRow,
  ObligationRow,
  TransactionRow,
  WeeklyCashflowRow,
  WorkerData,
  WorkerProfile,
} from "@/lib/types";

type CsvRecord = Record<string, string>;

function readCsv(fileName: string): CsvRecord[] {
  const filePath = path.join(DATA_DIR, fileName);
  const content = fs.readFileSync(filePath, "utf-8");
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as CsvRecord[];
}

function parseNumber(value: string): number {
  return Number(value);
}

function parseOptionalNumber(value: string): number | null {
  if (value === "" || value === undefined) {
    return null;
  }
  return Number(value);
}

function parseDate(value: string): Date {
  const v = value.trim();
  // Date-only CSV fields must stay on the calendar day (avoid UTC midnight shift).
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
    const [y, m, d] = v.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  const dt = new Date(v);
  if (Number.isNaN(dt.getTime())) {
    throw new Error(`Invalid date: ${value}`);
  }
  return dt;
}

function mapWorkers(rows: CsvRecord[]): WorkerProfile[] {
  return rows.map((row) => ({
    workerId: row.worker_id,
    occupation: row.occupation,
    city: row.city,
    province: row.province,
    rentBurdenBand: row.rent_burden_band,
    payType: row.pay_type,
  }));
}

function mapDailyEarnings(rows: CsvRecord[]): EarningsRow[] {
  return rows.map((row) => ({
    workerId: row.worker_id,
    workDate: parseDate(row.work_date),
    netPayCad: parseNumber(row.net_pay_cad),
    paidSameDay: parseNumber(row.paid_same_day),
  }));
}

function mapTransactions(rows: CsvRecord[]): TransactionRow[] {
  return rows.map((row) => ({
    workerId: row.worker_id,
    txnTs: parseDate(row.txn_ts),
    direction: row.direction,
    amountCad: parseNumber(row.amount_cad),
    isEssential: parseNumber(row.is_essential),
    runningBalanceCad: parseNumber(row.running_balance_cad),
  }));
}

function mapObligations(rows: CsvRecord[]): ObligationRow[] {
  return rows.map((row) => ({
    workerId: row.worker_id,
    name: row.name,
    category: row.category,
    amountCad: parseNumber(row.amount_cad),
    dueDayOfMonth: parseNumber(row.due_day_of_month),
  }));
}

function mapWeeklyCashflow(rows: CsvRecord[]): WeeklyCashflowRow[] {
  return rows.map((row) => ({
    workerId: row.worker_id,
    weekStart: parseDate(row.week_start),
    netCashflowCad: parseNumber(row.net_cashflow_cad),
    bufferDaysEstimate: parseOptionalNumber(row.buffer_days_estimate),
    negativeBalanceFlag: parseNumber(row.negative_balance_flag),
  }));
}

function mapAdvances(rows: CsvRecord[]): AdvanceRow[] {
  return rows.map((row) => ({
    workerId: row.worker_id,
    requestedAt: parseDate(row.requested_at),
    amountCad: parseNumber(row.amount_cad),
    feeCad: parseNumber(row.fee_cad),
    status: row.status,
    reasonCode: row.reason_code,
  }));
}

export class DataStore {
  constructor(
    public workers: WorkerProfile[],
    public dailyEarnings: EarningsRow[],
    public transactions: TransactionRow[],
    public obligations: ObligationRow[],
    public weeklyCashflow: WeeklyCashflowRow[],
    public advances: AdvanceRow[],
  ) {}

  listWorkerIds(): string[] {
    return this.workers.map((w) => w.workerId).sort();
  }

  getWorkerData(workerId: string): WorkerData {
    const worker = this.workers.find((w) => w.workerId === workerId);
    if (!worker) {
      throw new Error(`Unknown worker_id: ${workerId}`);
    }
    return {
      workerId,
      worker,
      dailyEarnings: this.dailyEarnings.filter((r) => r.workerId === workerId),
      transactions: this.transactions.filter((r) => r.workerId === workerId),
      obligations: this.obligations.filter((r) => r.workerId === workerId),
      weeklyCashflow: this.weeklyCashflow.filter((r) => r.workerId === workerId),
      advances: this.advances.filter((r) => r.workerId === workerId),
    };
  }
}

let cache: DataStore | null = null;

export async function loadDataStore(): Promise<DataStore> {
  if (cache) {
    return cache;
  }

  cache = new DataStore(
    mapWorkers(readCsv("workers.csv")),
    mapDailyEarnings(readCsv("daily_earnings.csv")),
    mapTransactions(readCsv("transactions.csv")),
    mapObligations(readCsv("recurring_obligations.csv")),
    mapWeeklyCashflow(readCsv("weekly_cashflow_summary.csv")),
    mapAdvances(readCsv("earned_wage_advances.csv")),
  );

  return cache;
}
