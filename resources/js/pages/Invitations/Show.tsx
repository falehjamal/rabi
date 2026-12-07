import { Form, Link } from '@inertiajs/react';
import CategoryBadge from '../../components/CategoryBadge';
import InvitationLayout from '../../layouts/InvitationLayout';
import type { Invitation } from '../../types/invitation';

export default function Show({ invitation }: { invitation: Invitation }) {
    const path = `/invitations/${invitation.id}`;

    return (
        <InvitationLayout title={invitation.name}>
            <Link
                href="/invitations"
                className="inline-flex min-h-11 items-center self-start text-sm font-semibold text-accent hover:underline"
            >
                Kembali ke daftar
            </Link>
            <article className="grid max-w-xl gap-5 rounded-3xl bg-white p-5 sm:p-7">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="min-w-0 text-2xl font-semibold tracking-tight wrap-break-word sm:text-3xl">
                        {invitation.name}
                    </h1>
                    <CategoryBadge category={invitation.category} />
                </header>
                <dl className="grid gap-4">
                    <div>
                        <dt className="text-sm text-gray-600">Nomor HP</dt>
                        <dd className="wrap-break-word">{invitation.phone || 'Belum diisi'}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-gray-600">Alamat</dt>
                        <dd className="wrap-break-word whitespace-pre-wrap">{invitation.address || 'Belum diisi'}</dd>
                    </div>
                </dl>
                <div className="flex flex-wrap gap-2">
                    <Link href={`${path}/edit`} className="button-primary">
                        Ubah
                    </Link>
                    <Form
                        action={path}
                        method="delete"
                        onBefore={() => window.confirm(`Hapus undangan untuk ${invitation.name}?`)}
                    >
                        {({ processing }) => (
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-11 items-center rounded-full bg-red-50 px-5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                            >
                                Hapus
                            </button>
                        )}
                    </Form>
                </div>
            </article>
        </InvitationLayout>
    );
}
