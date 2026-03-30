export type CalcInputs = {
  price: number;
  rental_income_annual?: number;
  operating_expenses_annual?: number;
  vacancy_rate_pct?: number;
  purchase_costs?: number;
  annual_appreciation_pct?: number;
  loan_amount?: number;
  loan_interest_annual_pct?: number;
  loan_term_years?: number;
  down_payment_amount?: number;
  tax_rate_pct?: number;
  other_income_annual?: number;
  cash_flow_adjustments?: number;
  cash_flow_start_year?: number;
  cash_flow_years?: number;
};

export type ListingFinancialsPayload = {
  gross_yield_pct: number | null;
  net_yield_pct: number | null;
  NOI: number | null;
  IRR_pct: number | null;
  ROI_pct: number | null;
  DSCR_ratio: number | null;
  LTV_pct: number | null;
  EMI_monthly: number | null;
  cash_flow: number | null;
  equity_multiple: number | null;
  vacancy_rate_pct: number | null;
  operating_expense_ratio_pct: number | null;
  effective_interest_rate_pct: number | null;
  calculation_version: string;
  calculated_at: string;
};

const safeNum = (v: any) =>
  typeof v === "number" && Number.isFinite(v) ? v : 0;
const pct = (v: number) => v;

export const calculateGrossYield = (
  price: number,
  rental_income_annual: number | undefined
): number | null => {
  price = safeNum(price);
  rental_income_annual = safeNum(rental_income_annual);
  if (price <= 0) return null;
  return (rental_income_annual / price) * 100;
};

export const calculateNOI = (
  rental_income_annual: number | undefined,
  other_income_annual: number | undefined,
  vacancy_rate_pct: number | undefined,
  operating_expenses_annual: number | undefined
): number | null => {
  const rent = safeNum(rental_income_annual);
  const other = safeNum(other_income_annual);
  const vacancyPct = safeNum(vacancy_rate_pct);
  const expenses = safeNum(operating_expenses_annual);
  const effective_income = rent * (1 - vacancyPct / 100) + other;
  return effective_income - expenses;
};

export const calculateNetYield = (
  price: number,
  NOI: number | null,
  tax_rate_pct?: number
): number | null => {
  price = safeNum(price);
  if (price <= 0 || NOI === null) return null;
  const tax = safeNum(tax_rate_pct);
  const afterTaxNOI = tax > 0 ? NOI * (1 - tax / 100) : NOI;
  return (afterTaxNOI / price) * 100;
};

export const calculateEMIMonthly = (
  loan_amount: number | undefined,
  annual_interest_pct: number | undefined,
  loan_term_years: number | undefined
): number | null => {
  const P = safeNum(loan_amount);
  const rAnnual = safeNum(annual_interest_pct);
  const nYears = safeNum(loan_term_years);
  if (P <= 0 || rAnnual <= 0 || nYears <= 0) return null;
  const rMonthly = rAnnual / 100 / 12;
  const n = nYears * 12;
  const denom = 1 - Math.pow(1 + rMonthly, -n);
  if (denom === 0) return null;
  return (P * rMonthly) / denom;
};

export const calculateLTV = (
  loan_amount: number | undefined,
  price: number | undefined
): number | null => {
  const loan = safeNum(loan_amount);
  const priceNum = safeNum(price);
  if (priceNum <= 0) return null;
  return (loan / priceNum) * 100;
};

export const calculateDSCR = (
  NOI: number | null,
  EMI_monthly: number | null
): number | null => {
  if (NOI === null || EMI_monthly === null) return null;
  const annualDebt = EMI_monthly * 12;
  if (annualDebt === 0) return null;
  return NOI / annualDebt;
};

export const calculateEquityMultiple = (
  total_cash_inflows: number,
  equity_invested: number
): number | null => {
  equity_invested = safeNum(equity_invested);
  if (equity_invested === 0) return null;
  return total_cash_inflows / equity_invested;
};

export const calculateIRR = (
  cashflows: number[],
  guess = 0.1,
  maxIter = 100,
  tol = 1e-6
): number | null => {
  if (!Array.isArray(cashflows) || cashflows.length === 0) return null;

  const npv = (rate: number) =>
    cashflows.reduce((acc, cf, i) => acc + cf / Math.pow(1 + rate, i), 0);
  const npvPrime = (rate: number) =>
    cashflows.reduce(
      (acc, cf, i) =>
        i === 0 ? acc : acc - (i * cf) / Math.pow(1 + rate, i + 1),
      0
    );

  let rate = guess;
  for (let i = 0; i < maxIter; i++) {
    const f = npv(rate);
    const fprime = npvPrime(rate);
    if (Math.abs(fprime) < 1e-12) break;
    const newRate = rate - f / fprime;
    if (!isFinite(newRate)) break;
    if (Math.abs(newRate - rate) < tol) return newRate * 100;
    rate = newRate;
  }
  // fallback: try scanning between -99% and 1000%
  for (let r = -0.99; r < 10; r += 0.01) {
    if (Math.sign(npv(r)) !== Math.sign(npv(r + 0.01))) return r * 100;
  }
  return null;
};

export const generateListingFinancials = (
  inputs: CalcInputs,
  version = "v1"
): ListingFinancialsPayload => {
  const price = safeNum(inputs.price);
  const grossYield = calculateGrossYield(price, inputs.rental_income_annual);

  const NOI = calculateNOI(
    inputs.rental_income_annual,
    inputs.other_income_annual,
    inputs.vacancy_rate_pct,
    inputs.operating_expenses_annual
  );
  const netYield = calculateNetYield(price, NOI, inputs.tax_rate_pct);

  const EMI_monthly = calculateEMIMonthly(
    inputs.loan_amount,
    inputs.loan_interest_annual_pct,
    inputs.loan_term_years
  );
  const LTV_pct = calculateLTV(inputs.loan_amount, inputs.price);
  const DSCR_ratio = calculateDSCR(NOI, EMI_monthly);
  const vacancy_rate_pct = inputs.vacancy_rate_pct ?? null;
  const operating_expense_ratio_pct =
    price > 0 && inputs.operating_expenses_annual
      ? (inputs.operating_expenses_annual / price) * 100
      : null;
  const effective_interest_rate_pct = inputs.loan_interest_annual_pct ?? null;

  const loan = safeNum(inputs.loan_amount);
  const downPayment =
    safeNum(inputs.down_payment_amount) || Math.max(0, price - loan);
  const purchase_costs = safeNum(inputs.purchase_costs);
  const equityInvested = downPayment + purchase_costs;
  const annualDebtService = EMI_monthly ? EMI_monthly * 12 : 0;
  const years = inputs.cash_flow_years ?? 10;
  const cashflows: number[] = [];
  cashflows.push(-equityInvested);
  for (let y = 1; y <= years; y++) {
    const annualNOI = NOI ?? 0;
    const cf =
      annualNOI - annualDebtService + safeNum(inputs.cash_flow_adjustments);
    cashflows.push(cf);
  }
  const irrPct = calculateIRR(cashflows);

  const totalCashInflows = cashflows.slice(1).reduce((s, v) => s + v, 0);
  const equityMultiple = calculateEquityMultiple(
    totalCashInflows,
    equityInvested
  );

  const ROI_pct = equityInvested
    ? (totalCashInflows / equityInvested - 1) * 100
    : null;

  const payload: ListingFinancialsPayload = {
    gross_yield_pct: grossYield ?? null,
    net_yield_pct: netYield ?? null,
    NOI: NOI ?? null,
    IRR_pct: irrPct ?? null,
    ROI_pct: ROI_pct ?? null,
    DSCR_ratio: DSCR_ratio ?? null,
    LTV_pct: LTV_pct ?? null,
    EMI_monthly: EMI_monthly ?? null,
    cash_flow: cashflows[1] ?? null,
    equity_multiple: equityMultiple ?? null,
    vacancy_rate_pct: vacancy_rate_pct ?? null,
    operating_expense_ratio_pct: operating_expense_ratio_pct ?? null,
    effective_interest_rate_pct: effective_interest_rate_pct ?? null,
    calculation_version: version,
    calculated_at: new Date().toISOString(),
  };

  return payload;
};

export type ListingFinancialsDBRow = {
  id?: string;
  listing_id?: string | null;
  gross_yield_pct: number | null;
  net_yield_pct: number | null;
  NOI: number | null;
  IRR_pct: number | null;
  ROI_pct: number | null;
  DSCR_ratio: number | null;
  LTV_pct: number | null;
  EMI_monthly: number | null;
  cash_flow: number | null;
  equity_multiple: number | null;
  vacancy_rate_pct: number | null;
  operating_expense_ratio_pct: number | null;
  effective_interest_rate_pct: number | null;
  calculation_version: string;
  calculated_at: string;
  created_at?: string;
  updated_at?: string;
};

const generateUuid = (): string =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    // eslint-disable-next-line no-bitwise
    const r = (Math.random() * 16) | 0;
    // eslint-disable-next-line no-bitwise
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });

export const buildFinancialsFromInputs = (
  inputs: CalcInputs & { listing_id?: string },
  version = "v1"
): ListingFinancialsDBRow => {
  const result = generateListingFinancials(inputs, version);
  return {
    id: generateUuid(),
    listing_id: inputs.listing_id ?? null,
    gross_yield_pct: result.gross_yield_pct,
    net_yield_pct: result.net_yield_pct,
    NOI: result.NOI,
    IRR_pct: result.IRR_pct,
    ROI_pct: result.ROI_pct,
    DSCR_ratio: result.DSCR_ratio,
    LTV_pct: result.LTV_pct,
    EMI_monthly: result.EMI_monthly,
    cash_flow: result.cash_flow,
    equity_multiple: result.equity_multiple,
    vacancy_rate_pct: result.vacancy_rate_pct,
    operating_expense_ratio_pct: result.operating_expense_ratio_pct,
    effective_interest_rate_pct: result.effective_interest_rate_pct,
    calculation_version: result.calculation_version,
    calculated_at: result.calculated_at,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
};
