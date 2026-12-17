export const categoryNames = {
    faleh: 'Faleh',
    merdika: 'Merdika',
} as const;

export type Category = keyof typeof categoryNames;

export const subCategoryOptions = [
    'INSTALASI FARMASI',
    'RS Other',
    'STIFAR',
    'SMP',
    'SD',
    'Perum',
    'EX RS',
] as const;

export type SubCategory = (typeof subCategoryOptions)[number];

export interface InvitationSummary {
    id: number;
    name: string;
    category: Category;
    sub_category: string | null;
    phone: string | null;
}

export interface Invitation extends InvitationSummary {
    address: string | null;
}
