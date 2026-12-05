const subscriberLabels: Record<string, string> = {
  INDIVIDUAL: 'Full Name',
  SOLE_PROPRIETORSHIP: 'Business Name',
  PARTNERSHIP: 'Partnership Name',
  CORPORATION: 'Corporation Name',
  COOPERATIVE: 'Cooperative Name',
  GOVERNMENT: 'Government Agency Name',
  NON_PROFIT: 'Non-Profit Organization Name',
  OTHER: 'Organization Name',
};

export function subscriberNameLabel(code: string | undefined): string {
  return code ? subscriberLabels[code] ?? 'Subscriber Name' : 'Subscriber Name';
}
