import InvitationLayout from '../../layouts/InvitationLayout';

const sections = {
    rab: { title: 'RAB', description: 'Rencana anggaran biaya akan ditambahkan di sini.' },
    rundown: { title: 'Rundown', description: 'Susunan acara akan ditambahkan di sini.' },
};

interface Props {
    section: keyof typeof sections;
}

export default function Placeholder({ section }: Props) {
    const { title, description } = sections[section];

    return (
        <InvitationLayout title={title} section={section}>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
            <p className="rounded-2xl bg-white p-4 text-sm text-gray-600">{description}</p>
        </InvitationLayout>
    );
}
