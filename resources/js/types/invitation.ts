export const categoryNames = {
    faleh: 'Faleh',
    merdika: 'Merdika',
} as const;

export type Category = keyof typeof categoryNames;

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
