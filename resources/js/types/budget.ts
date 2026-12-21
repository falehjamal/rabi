import type { Category } from './invitation';

export interface BudgetSummary {
    id: number;
    name: string;
    category: Category;
    item_count: number;
    total: number;
}

export interface BudgetTotals {
    all: number;
    faleh: number;
    merdika: number;
}

export interface Budget {
    id: number;
    name: string;
    category: Category;
    quantity: number;
    unit: string;
    unit_price: number;
}

export interface BudgetItem {
    id: number;
    budget_id: number;
    section: string;
    subsection: string | null;
    description: string | null;
    quantity: number;
    unit_price: number;
    position: number;
}

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

export function formatRupiah(value: number): string {
    return rupiah.format(value);
}
