import { Form, Link } from '@inertiajs/react';
import CategoryBadge from '../../components/CategoryBadge';
import InvitationLayout from '../../layouts/InvitationLayout';
import { categoryNames } from '../../types/invitation';
import type { Category, InvitationSummary } from '../../types/invitation';

interface Props {
    invitations: InvitationSummary[];
    category: Category | '';
    search: string;
    total: number;
}

const filters = [
    { value: '', label: 'Semua' },
    { value: 'faleh', label: categoryNames.faleh },
    { value: 'merdika', label: categoryNames.merdika },
] as const;

const formatCount = new Intl.NumberFormat('id-ID');

export default function Index({ invitations, category, search, total }: Props) {
    const resultCount = formatCount.format(invitations.length);
    const totalCount = formatCount.format(total);
    const filtersActive = Boolean(category || search);
    const filterKey = `${category}:${search}`;

    return (
        <InvitationLayout title="Daftar undangan">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Daftar undangan</h1>
                <Link href="/invitations/create" className="button-primary">
                    Tambah undangan
                </Link>
            </header>
            <Form key={filterKey} action="/invitations" method="get" role="search" className="flex items-center gap-2">
                {({ processing }) => (
                    <>
                        {category && <input type="hidden" name="category" value={category} />}
                        <input
                            type="search"
                            name="q"
                            defaultValue={search}
                            placeholder="Cari nama, nomor HP, atau alamat"
                            aria-label="Cari nama, nomor HP, atau alamat"
                            className="form-input min-w-0 grow bg-white"
                        />
                        <button type="submit" disabled={processing} className="button-primary shrink-0">
                            Cari
                        </button>
                    </>
                )}
            </Form>
            <nav aria-label="Filter kategori" className="flex flex-wrap gap-1 self-start rounded-3xl bg-white p-1">
                {filters.map(({ value, label }) => (
                    <Link
                        key={value}
                        href="/invitations"
                        data={{ ...(value ? { category: value } : {}), ...(search ? { q: search } : {}) }}
                        aria-current={category === value ? 'true' : undefined}
                        className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-gray-600 hover:bg-canvas aria-[current=true]:bg-accent aria-[current=true]:text-white"
                    >
                        {label}
                    </Link>
                ))}
            </nav>
            <section className="rounded-3xl bg-white p-3 sm:p-4">
                <p aria-live="polite" className="px-2 pb-3 text-sm font-semibold text-gray-700">
                    {filtersActive ? `${resultCount} dari ${totalCount} undangan` : `Total ${totalCount} undangan`}
                </p>
                {invitations.length ? (
                    <div
                        key={filterKey}
                        role="region"
                        aria-label="Hasil undangan"
                        tabIndex={0}
                        className="max-h-[min(52dvh,32rem)] overflow-y-auto overscroll-contain rounded-2xl"
                    >
                        <ul className="grid gap-2">
                            {invitations.map((invitation) => (
                                <li key={invitation.id}>
                                    <Link
                                        href={`/invitations/${invitation.id}`}
                                        className="flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-canvas px-4 py-3 hover:bg-accent-soft"
                                    >
                                        <span className="grid min-w-0 gap-0.5">
                                            <span className="font-semibold wrap-break-word">{invitation.name}</span>
                                            {invitation.phone && (
                                                <span className="text-xs wrap-anywhere text-gray-600">
                                                    {invitation.phone}
                                                </span>
                                            )}
                                        </span>
                                        <CategoryBadge category={invitation.category} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <p className="rounded-2xl bg-canvas p-4 text-sm text-gray-600">
                        {filtersActive ? 'Tidak ada undangan yang cocok.' : 'Belum ada undangan.'}
                    </p>
                )}
            </section>
        </InvitationLayout>
    );
}
