export function formatINR(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  return `₹${abs.toLocaleString('en-IN')}`;
}

export function generateTxnId(prefix = 'TXN'): string {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${Date.now().toString().slice(-4)}${rand.toString().slice(-3)}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

