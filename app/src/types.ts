export type Frequency =
  | 'weekly'
  | 'bi-weekly'
  | 'monthly'
  | 'quarterly'
  | 'bi-annually'
  | 'annually'
  | 'every-x-years'

export interface Expense {
  id: string
  name: string
  amount: number // per-occurrence amount
  frequency: Frequency
  frequencyYears?: number // only used when frequency === 'every-x-years'
  paymentDates: string[] // ISO 8601: "YYYY-MM-DD"; legacy free-form strings still supported for display
  paymentMethod: string
  necessary: boolean
  isWithholding: boolean // tax withholding — separated in income waterfall
  expenseCategory?: string // maps to expense category for budgeting comparison
}

export interface Investment {
  id: string
  name: string
  monthlyAmount: number
  preTax: boolean
  employerMatch: boolean // does not deduct from your paycheck
}

export type HoldingCategory = 'Retirement' | 'Roth' | 'HSA' | 'Brokerage' | 'Cash' | 'Crypto' | 'Other'

export interface Holding {
  id: string
  name: string
  category: HoldingCategory
  currentValue: number
}

export interface Transaction {
  id: string
  date: string        // MM/DD/YYYY (Chase format)
  description: string
  category: string
  type: string        // 'Sale' | 'Payment' | 'Return'
  amount: number      // raw CSV amount — negative for sales, positive for returns/payments
  amazonItems?: AmazonItem[]  // items from Amazon order history matched to this charge
}

export interface AmazonItem {
  orderId: string
  name: string
  department: string
  asin: string
  quantity: number
  amount: number      // line total incl. tax
}

export interface AppState {
  expenses: Expense[]
  investments: Investment[]
  holdings: Holding[]
  transactions: Transaction[]
  annualSalary: number
  payPeriodsPerYear: number // 26 = bi-weekly
  paymentMethods: string[]
  annualReturnRate: number   // e.g. 0.07 for 7%
  age: number
  retirementAge: number
  withdrawalRate: number     // e.g. 0.04 for 4% rule
  surplusInvestedPct: number // 0–1, how much of surplus goes to portfolio
}

export interface IncomeCalc {
  grossMonthly: number
  grossPerPaycheck: number
  preTaxMonthly: number
  preTaxPerPaycheck: number
  afterPreTaxMonthly: number
  afterPreTaxPerPaycheck: number
  withholdingMonthly: number
  withholdingPerPaycheck: number
  afterWithholdingMonthly: number
  afterWithholdingPerPaycheck: number
  regularExpensesMonthly: number
  regularExpensesPerPaycheck: number
  postTaxInvestmentsMonthly: number
  postTaxInvestmentsPerPaycheck: number
  surplusMonthly: number
  surplusPerPaycheck: number
  necessitiesMonthly: number
  unnecessaryMonthly: number
  totalInvestmentsMonthly: number
}

export interface ExpenseTotals {
  withholdingMonthly: number
  regularMonthly: number
  necessaryMonthly: number
  unnecessaryMonthly: number
  totalMonthly: number
}

export interface ProjectionCalc {
  totalCurrentValue: number
  projectedValue: number
  projectedMonthlyIncome: number
  byCategory: Partial<Record<HoldingCategory, number>>
}
