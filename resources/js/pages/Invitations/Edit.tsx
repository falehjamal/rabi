import InvitationForm from '../../components/InvitationForm';
import InvitationLayout from '../../layouts/InvitationLayout';
import type { Invitation } from '../../types/invitation';

export default function Edit({ invitation }: { invitation: Invitation }) {
    return (
        <InvitationLayout title="Ubah undangan">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Ubah undangan</h1>
            <InvitationForm invitation={invitation} />
        </InvitationLayout>
    );
}
