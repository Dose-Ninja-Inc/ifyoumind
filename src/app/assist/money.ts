/** Exact generic money primitives shared by presentation and separately gated offline calculations. No tax rules, research, network or storage. */
export type MoneyPeriod = 'once' | 'week' | 'month' | 'year';
export interface MoneyOperand {
  amount: string; currency: 'USD'; period: MoneyPeriod;
  basis: 'user_stated' | 'pasted_unverified' | 'source_verified' | 'synthetic_fixture'; reference: string;
}
export interface ExactMoney {
  amount: string; currency: 'USD'; period: MoneyPeriod;
  formula: string; inputReferences: string[]; assumptions: string[];
}
export type CalculationResult<T> = { ok: true; value: T } | { ok: false; reason: string };
export const MAX_CENTS = 999_999_999_999_99n;
const moneyPattern = /^(0|[1-9]\d{0,11})(?:\.(\d{1,2}))?$/;
export const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export const label = (v: unknown): v is string => typeof v === 'string' && v['trim']().length > 0 && v['length'] <= 160;
export const failure = (reason: string): { ok: false; reason: string } => ({ ok: false, reason });

export function cents(value: unknown): bigint | null {
  if (typeof value !== 'string') return null;
  const match = moneyPattern.exec(value);
  if (!match) return null;
  const n = BigInt(match[1]) * 100n + BigInt((match[2] ?? '').padEnd(2, '0'));
  return n <= MAX_CENTS ? n : null;
}
export function amount(value: bigint): string {
  const n = value < 0n ? -value : value;
  return `${value < 0n ? '-' : ''}${n / 100n}.${(n % 100n).toString().padStart(2, '0')}`;
}
export function round(numerator: bigint, denominator: bigint): bigint {
  const sign = numerator < 0n ? -1n : 1n, n = numerator < 0n ? -numerator : numerator;
  return sign * ((n + denominator / 2n) / denominator);
}
function operand(v: unknown): v is MoneyOperand {
  return record(v) && Object.keys(v).every(k => ['amount', 'currency', 'period', 'basis', 'reference'].includes(k)) && cents(v['amount']) !== null
    && v['currency'] === 'USD' && ['once', 'week', 'month', 'year'].includes(v['period'] as string)
    && ['user_stated', 'pasted_unverified', 'source_verified', 'synthetic_fixture'].includes(v['basis'] as string) && label(v['reference']);
}
/** Annualization is allowed only for compatible recurring money, not hourly/per-use or a one-off. */
export function annualizeMoney(input: unknown): CalculationResult<ExactMoney> {
  if (!operand(input)) return failure('invalid_money_operand');
  if (input.period === 'once') return failure('one_off_requires_explicit_horizon');
  const multiplier = { week: 52n, month: 12n, year: 1n }[input.period];
  const total = cents(input.amount)! * multiplier;
  if (total > MAX_CENTS) return failure('amount_out_of_range');
  return { ok: true, value: { amount: amount(total), currency: 'USD', period: 'year', formula: `annualize-v1:${multiplier}`,
    inputReferences: [input.reference], assumptions: input.period === 'week' ? ['52 weekly charges in the modeled year.'] : [] } };
}
/** Same-period costs only. The signed result is candidate minus baseline; this does not infer value or savings. */
export function moneyDifference(baseline: unknown, candidate: unknown): CalculationResult<ExactMoney> {
  if (!operand(baseline) || !operand(candidate)) return failure('invalid_money_operand');
  if (baseline.period !== candidate.period || baseline.currency !== candidate.currency) return failure('incompatible_units');
  return { ok: true, value: { amount: amount(cents(candidate.amount)! - cents(baseline.amount)!), currency: 'USD', period: baseline.period,
    formula: 'candidate-minus-baseline-v1', inputReferences: [baseline.reference, candidate.reference], assumptions: [] } };
}

