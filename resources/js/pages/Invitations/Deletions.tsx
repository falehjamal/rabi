import CategoryBadge from '../../components/CategoryBadge';
import InvitationLayout from '../../layouts/InvitationLayout';
import type { Category } from '../../types/invitation';

interface Props {
    deletions: {
        id: number;
        name: string;
        category: Category;
        deleted_by: string;
        deleted_at: string;
    }[];
}

const formatTime = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
});

export default function Deletions({ deletions }: Props) {
    return (
        <InvitationLayout title="Riwayat hapus" section="history">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Riwayat hapus</h1>
            {deletions.length ? (
                <ul className="grid gap-2">
                    {deletions.map((entry) => (
                        <li key={entry.id} className="grid gap-2 rounded-2xl bg-white p-4">
                            <div className="flex items-center justify-between gap-3">
                                <p className="min-w-0 font-semibold wrap-break-word">{entry.name}</p>
                                <CategoryBadge category={entry.category} />
                            </div>
                            <p className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-gray-600">
                                <span>Dihapus oleh {entry.deleted_by}</span>
                                <time dateTime={entry.deleted_at}>
                                    {formatTime.format(new Date(entry.deleted_at))} WIB
                                </time>
                            </p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="rounded-2xl bg-white p-4 text-sm text-gray-600">Belum ada undangan yang dihapus.</p>
            )}
        </InvitationLayout>
    );
}
