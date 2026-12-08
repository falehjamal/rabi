import { Form, Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

const navigation = [
    { section: 'invitations', href: '/invitations', label: 'Undangan' },
    { section: 'rab', href: '/rab', label: 'RAB' },
    { section: 'rundown', href: '/rundown', label: 'Rundown' },
] as const;

interface Props {
    title: string;
    section?: (typeof navigation)[number]['section'] | 'history';
    children: ReactNode;
}

export default function InvitationLayout({ title, section = 'invitations', children }: Props) {
    return (
        <div className="min-h-dvh bg-canvas text-ink">
            <Head title={title} />
            <div className="mx-auto min-h-dvh max-w-6xl lg:grid lg:grid-cols-[13rem_minmax(0,1fr)]">
                <aside className="flex items-center justify-between gap-4 bg-white px-4 py-2 lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:p-6">
                    <Link href="/invitations" className="inline-flex min-h-11 items-center font-serif text-3xl">
                        Rabi
                    </Link>
                    <nav
                        aria-label="Navigasi utama"
                        className="fixed inset-x-0 bottom-0 z-10 flex justify-center gap-1 bg-white px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:static lg:flex-col lg:p-0"
                    >
                        {navigation.map((item) => (
                            <Link
                                key={item.section}
                                href={item.href}
                                aria-current={section === item.section ? 'page' : undefined}
                                className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-gray-600 hover:bg-canvas aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                    <Form action="/logout" method="post">
                        {({ processing }) => (
                            <button type="submit" disabled={processing} className="button-secondary">
                                Keluar
                            </button>
                        )}
                    </Form>
                </aside>
                <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-6 pb-24 sm:px-8 lg:py-10">
                    {children}
                </main>
            </div>
        </div>
    );
}
