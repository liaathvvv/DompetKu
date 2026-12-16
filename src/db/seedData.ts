import { Budget, Transaction } from '../types/finance';

function formatYMD(year: number, monthIndexZero: number, day: number): string {
  const d = new Date(year, monthIndexZero, day);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dt = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dt}`;
}

export function createSeedTransactions(): Transaction[] {
  const now = new Date();
  const curY = now.getFullYear();
  const curM = now.getMonth();
  const maxDay = Math.max(1, Math.min(now.getDate(), 28));
  const clampDay = (d: number) => Math.min(d, maxDay);

  const isoNow = now.toISOString();

  const raw: Omit<Transaction, 'createdAt' | 'updatedAt'>[] = [
    // 4 bulan lalu
    {
      id: 'seed-tx-01',
      amount: 11500000,
      type: 'income',
      categoryId: 'cat-salary',
      date: formatYMD(curY, curM - 4, 25),
      note: 'Gaji Bulanan',
    },
    {
      id: 'seed-tx-02',
      amount: 2150000,
      type: 'expense',
      categoryId: 'cat-food',
      date: formatYMD(curY, curM - 4, 27),
      note: 'Belanja & Makan Bulanan',
    },
    {
      id: 'seed-tx-03',
      amount: 1450000,
      type: 'expense',
      categoryId: 'cat-utilities',
      date: formatYMD(curY, curM - 4, 28),
      note: 'Listrik PLN, Air & Internet',
    },
    {
      id: 'seed-tx-04',
      amount: 850000,
      type: 'expense',
      categoryId: 'cat-transport',
      date: formatYMD(curY, curM - 4, 29),
      note: 'BBM & Tol Bulanan',
    },

    // 3 bulan lalu
    {
      id: 'seed-tx-05',
      amount: 11500000,
      type: 'income',
      categoryId: 'cat-salary',
      date: formatYMD(curY, curM - 3, 25),
      note: 'Gaji Bulanan',
    },
    {
      id: 'seed-tx-06',
      amount: 2400000,
      type: 'income',
      categoryId: 'cat-freelance',
      date: formatYMD(curY, curM - 3, 18),
      note: 'Proyek Desain UI Landing Page',
    },
    {
      id: 'seed-tx-07',
      amount: 2450000,
      type: 'expense',
      categoryId: 'cat-food',
      date: formatYMD(curY, curM - 3, 20),
      note: 'Makan Harian & Groceries',
    },
    {
      id: 'seed-tx-08',
      amount: 1520000,
      type: 'expense',
      categoryId: 'cat-utilities',
      date: formatYMD(curY, curM - 3, 22),
      note: 'Tagihan Listrik & WiFi',
    },
    {
      id: 'seed-tx-09',
      amount: 1200000,
      type: 'expense',
      categoryId: 'cat-entertainment',
      date: formatYMD(curY, curM - 3, 24),
      note: 'Nonton Bioskop & Streaming',
    },

    // 2 bulan lalu
    {
      id: 'seed-tx-10',
      amount: 12000000,
      type: 'income',
      categoryId: 'cat-salary',
      date: formatYMD(curY, curM - 2, 25),
      note: 'Gaji Bulanan',
    },
    {
      id: 'seed-tx-11',
      amount: 2700000,
      type: 'expense',
      categoryId: 'cat-food',
      date: formatYMD(curY, curM - 2, 14),
      note: 'Kebutuhan Dapur & Restoran',
    },
    {
      id: 'seed-tx-12',
      amount: 1480000,
      type: 'expense',
      categoryId: 'cat-utilities',
      date: formatYMD(curY, curM - 2, 16),
      note: 'Listrik, PDAM & Paket Data',
    },
    {
      id: 'seed-tx-13',
      amount: 920000,
      type: 'expense',
      categoryId: 'cat-transport',
      date: formatYMD(curY, curM - 2, 19),
      note: 'Transportasi & Servis Motor',
    },
    {
      id: 'seed-tx-14',
      amount: 1750000,
      type: 'expense',
      categoryId: 'cat-shopping',
      date: formatYMD(curY, curM - 2, 22),
      note: 'Perlengkapan Rumah Tangga',
    },

    // 1 bulan lalu
    {
      id: 'seed-tx-15',
      amount: 12000000,
      type: 'income',
      categoryId: 'cat-salary',
      date: formatYMD(curY, curM - 1, 25),
      note: 'Gaji Bulanan',
    },
    {
      id: 'seed-tx-16',
      amount: 1850000,
      type: 'income',
      categoryId: 'cat-investment',
      date: formatYMD(curY, curM - 1, 12),
      note: 'Dividen Reksadana Pasar Uang',
    },
    {
      id: 'seed-tx-17',
      amount: 2550000,
      type: 'expense',
      categoryId: 'cat-food',
      date: formatYMD(curY, curM - 1, 15),
      note: 'Makan Siang & Belanja Mingguan',
    },
    {
      id: 'seed-tx-18',
      amount: 1490000,
      type: 'expense',
      categoryId: 'cat-utilities',
      date: formatYMD(curY, curM - 1, 17),
      note: 'Tagihan Listrik & Internet Fiber',
    },
    {
      id: 'seed-tx-19',
      amount: 1100000,
      type: 'expense',
      categoryId: 'cat-transport',
      date: formatYMD(curY, curM - 1, 21),
      note: 'BBM & Commuter Line',
    },
    {
      id: 'seed-tx-20',
      amount: 950000,
      type: 'expense',
      categoryId: 'cat-entertainment',
      date: formatYMD(curY, curM - 1, 24),
      note: 'Akhir Pekan & Langganan Musik',
    },

    // Bulan berjalan
    {
      id: 'seed-tx-21',
      amount: 12000000,
      type: 'income',
      categoryId: 'cat-salary',
      date: formatYMD(curY, curM, clampDay(1)),
      note: 'Gaji Bulanan Utama',
    },
    {
      id: 'seed-tx-22',
      amount: 2250000,
      type: 'income',
      categoryId: 'cat-freelance',
      date: formatYMD(curY, curM, clampDay(5)),
      note: 'Konsultasi Aplikasi Web',
    },
    {
      id: 'seed-tx-23',
      amount: 650000,
      type: 'expense',
      categoryId: 'cat-utilities',
      date: formatYMD(curY, curM, clampDay(3)),
      note: 'Token Listrik PLN & PDAM',
    },
    {
      id: 'seed-tx-24',
      amount: 485000,
      type: 'expense',
      categoryId: 'cat-utilities',
      date: formatYMD(curY, curM, clampDay(6)),
      note: 'Internet Rumah & Paket Data',
    },
    {
      id: 'seed-tx-25',
      amount: 1250000,
      type: 'expense',
      categoryId: 'cat-food',
      date: formatYMD(curY, curM, clampDay(7)),
      note: 'Belanja Groceries Supermarket',
    },
    {
      id: 'seed-tx-26',
      amount: 680000,
      type: 'expense',
      categoryId: 'cat-food',
      date: formatYMD(curY, curM, clampDay(10)),
      note: 'Makan Siang Kantor & Kopi',
    },
    {
      id: 'seed-tx-27',
      amount: 540000,
      type: 'expense',
      categoryId: 'cat-transport',
      date: formatYMD(curY, curM, clampDay(11)),
      note: 'Isi BBM & Saldo e-Toll',
    },
    {
      id: 'seed-tx-28',
      amount: 820000,
      type: 'expense',
      categoryId: 'cat-entertainment',
      date: formatYMD(curY, curM, clampDay(13)),
      note: 'Tiket Bioskop & Makan Malam',
    },
    {
      id: 'seed-tx-29',
      amount: 425000,
      type: 'expense',
      categoryId: 'cat-shopping',
      date: formatYMD(curY, curM, clampDay(14)),
      note: 'Kebutuhan Rumah & Kebersihan',
    },
  ];

  return raw.map((item) => ({
    ...item,
    createdAt: isoNow,
    updatedAt: isoNow,
  }));
}

export function createSeedBudgets(): Budget[] {
  const isoNow = new Date().toISOString();
  return [
    {
      id: 'budget-food',
      categoryId: 'cat-food',
      limit: 2500000,
      updatedAt: isoNow,
    },
    {
      id: 'budget-utilities',
      categoryId: 'cat-utilities',
      limit: 1250000,
      updatedAt: isoNow,
    },
    {
      id: 'budget-transport',
      categoryId: 'cat-transport',
      limit: 1000000,
      updatedAt: isoNow,
    },
    {
      id: 'budget-entertainment',
      categoryId: 'cat-entertainment',
      limit: 750000,
      updatedAt: isoNow,
    },
    {
      id: 'budget-shopping',
      categoryId: 'cat-shopping',
      limit: 1000000,
      updatedAt: isoNow,
    },
  ];
}
