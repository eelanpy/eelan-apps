/** Compact for the headline figure ($825M), exact on hover. */
export function money(value, currency = 'US dollar') {
  if (value == null) return '—';
  const symbol = currency?.toLowerCase().includes('dollar') ? '$' : '';
  if (value >= 1e9) return `${symbol}${trim(value / 1e9)}B`;
  if (value >= 1e6) return `${symbol}${trim(value / 1e6)}M`;
  if (value >= 1e3) return `${symbol}${trim(value / 1e3)}K`;
  return `${symbol}${Math.round(value)}`;
}

export function exact(value, currency = 'US dollar') {
  if (value == null) return 'Not recorded';
  const symbol = currency?.toLowerCase().includes('dollar') ? '$' : '';
  return `${symbol}${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

const trim = (n) => (n >= 100 ? Math.round(n) : Number(n.toFixed(1)));

/**
 * How many times over a film made its money back. The honest caveat: a film
 * needs roughly 2x its production budget to break even once marketing and the
 * exhibitors' cut are counted, so this is a gross multiple, not profit.
 */
export function multiple(box, budget) {
  if (!box || !budget) return null;
  return box / budget;
}

export function verdict(ratio) {
  if (ratio == null) return null;
  if (ratio >= 5) return { tone: 'great', text: 'Huge hit' };
  if (ratio >= 2.5) return { tone: 'good', text: 'Big hit' };
  if (ratio >= 2) return { tone: 'good', text: 'Profitable' };
  if (ratio >= 1) return { tone: 'warn', text: 'Made its budget back' };
  return { tone: 'bad', text: 'Lost money' };
}
