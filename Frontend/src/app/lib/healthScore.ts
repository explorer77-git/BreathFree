export type HealthImpactBand = 'Low Impact' | 'Mild Impact' | 'Moderate Impact' | 'High Impact' | 'Very High Impact';

export function getHealthImpactBand(score: number): HealthImpactBand {
  if (score <= 20) return 'Low Impact';
  if (score <= 40) return 'Mild Impact';
  if (score <= 60) return 'Moderate Impact';
  if (score <= 80) return 'High Impact';
  return 'Very High Impact';
}

export function getHealthImpactTone(score: number) {
  if (score <= 20) return { text: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', bar: 'bg-emerald-500' };
  if (score <= 40) return { text: 'text-blue-600', bg: 'bg-blue-50 border-blue-200', bar: 'bg-blue-500' };
  if (score <= 60) return { text: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', bar: 'bg-amber-500' };
  if (score <= 80) return { text: 'text-orange-600', bg: 'bg-orange-50 border-orange-200', bar: 'bg-orange-500' };
  return { text: 'text-red-600', bg: 'bg-red-50 border-red-200', bar: 'bg-red-500' };
}

export function getHealthImpactDelta(current: number, previous: number) {
  return current - previous;
}
