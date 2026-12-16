const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function formatMoney(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const hasDecimals = Math.abs(rounded % 1) > 0.001;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(rounded);
  return `৳${formatted}`;
}

export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  const day = date.getUTCDate();
  const month = MONTHS[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

export function isValidBdPhone(phone: string): boolean {
  return BD_PHONE_REGEX.test(phone.trim());
}

export function calculateAdvanceAmount(
  total: number,
  rule: { type: 'NONE' | 'FIXED_AMOUNT' | 'PERCENT'; value: number },
): number {
  if (rule.type === 'FIXED_AMOUNT') {
    return Math.min(total, Math.round(rule.value * 100) / 100);
  }
  if (rule.type === 'PERCENT') {
    return Math.min(total, Math.round(((total * rule.value) / 100) * 100) / 100);
  }
  return 0;
}
