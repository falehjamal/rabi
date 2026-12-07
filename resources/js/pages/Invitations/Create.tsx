import InvitationForm from '../../components/InvitationForm';
import InvitationLayout from '../../layouts/InvitationLayout';

export default function Create() {
    return (
        <InvitationLayout title="Tambah undangan">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Tambah undangan</h1>
            <InvitationForm />
        </InvitationLayout>
    );
}
