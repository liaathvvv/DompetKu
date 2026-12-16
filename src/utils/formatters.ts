import { Category, Transaction } from '../types/finance';

const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('id-ID');

/**
 * Format angka menjadi format Rupiah: Rp 12.450.000
 */
export function formatIDR(amount: number, showSign = false): string {
  const absFormatted = idrFormatter.format(Math.abs(Math.round(amount))).replace(/\u00A0/g, ' ');
  if (amount < 0) {
    return `-${absFormatted}`;
  }
  if (showSign && amount > 0) {
    return `+${absFormatted}`;
  }
  return absFormatted;
}

/**
 * Format angka singkat untuk label sumbu grafik (misal Rp 1,5 jt / Rp 500 rb)
 */
export function formatCompactIDR(amount: number): string {
  const abs = Math.abs(amount);
  const prefix = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${prefix}Rp ${(abs / 1_000_000_000).toFixed(1).replace('.', ',')} M`;
  }
  if (abs >= 1_000_000) {
    return `${prefix}Rp ${(abs / 1_000_000).toFixed(1).replace('.', ',')} jt`;
  }
  if (abs >= 1_000) {
    return `${prefix}Rp ${Math.round(abs / 1_000)} rb`;
  }
  return `${prefix}Rp ${abs}`;
}

/**
 * Format input string angka ke format ribuan (12.450.000)
 */
export function formatNominalInput(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, '');
  if (!digits) return '';
  return numberFormatter.format(Number(digits));
}

/**
 * Parse string nominal terformat kembali ke integer
 */
export function parseNominalInput(formattedValue: string): number {
  const digits = formattedValue.replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const SHORT_MONTH_NAMES_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatMonthLabel(monthKey: string, short = false): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const monthIdx = parseInt(monthStr, 10) - 1;
  if (isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) return monthKey;
  const names = short ? SHORT_MONTH_NAMES_ID : MONTH_NAMES_ID;
  return `${names[monthIdx]} ${yearStr}`;
}

export function formatDateID(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, monthStr, dayStr] = parts;
  const monthIdx = parseInt(monthStr, 10) - 1;
  const day = parseInt(dayStr, 10);
  if (isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) return dateStr;
  return `${day} ${SHORT_MONTH_NAMES_ID[monthIdx]} ${year}`;
}

/**
 * Mengembalikan daftar N bulan terakhir berurutan naik (YYYY-MM)
 */
export function getRecentMonthKeys(count: number, endMonthKey?: string): string[] {
  const base = endMonthKey || getCurrentMonthKey();
  const [y, m] = base.split('-').map(Number);
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    result.push(key);
  }
  return result;
}

/**
 * Menghasilkan file CSV dengan UTF-8 BOM agar terbuka rapi di Excel
 */
export function generateTransactionsCSV(
  transactions: Transaction[],
  categories: Category[]
): string {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headers = ['ID', 'Tanggal', 'Jenis', 'Kategori', 'Nominal (IDR)', 'Catatan'];
  const rows = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((tx) => [
      escapeCell(tx.id),
      escapeCell(tx.date),
      escapeCell(tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'),
      escapeCell(catMap.get(tx.categoryId) || 'Lainnya'),
      escapeCell(tx.amount),
      escapeCell(tx.note),
    ]);

  return '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
