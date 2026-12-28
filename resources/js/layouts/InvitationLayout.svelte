<script lang="ts">
    import { Form, Link, page } from '@inertiajs/svelte';
    import type { Snippet } from 'svelte';
    import Icon, { type IconName } from '../components/Icon.svelte';

    let { children }: { children: Snippet } = $props();

    const navigation: { href: string; label: string; icon: IconName }[] = [
        { href: '/admin/invitations', label: 'Undangan', icon: 'guests' },
        { href: '/admin/rab', label: 'RAB', icon: 'budget' },
        { href: '/admin/rundown', label: 'Rundown', icon: 'schedule' },
        { href: '/admin/todos', label: 'Todolist', icon: 'tasks' },
    ];
    const path = $derived(page.url.split('?')[0]);
</script>

<div class="min-h-dvh bg-canvas font-admin text-ink lg:grid lg:grid-cols-[13rem_minmax(0,1fr)]">
    <aside
        class="flex items-center justify-between border-b border-line bg-white px-4 py-1 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:gap-4 lg:border-r lg:border-b-0 lg:px-4 lg:py-4"
    >
        <Link href="/admin/invitations" class="inline-flex min-h-11 items-center text-lg font-bold text-accent lg:px-3">Rabi</Link>
        <nav
            aria-label="Navigasi utama"
            class="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 gap-1 border-t border-line bg-white px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:static lg:grid-cols-1 lg:border-t-0 lg:p-0"
        >
            {#each navigation as item (item.href)}
                <Link
                    href={item.href}
                    aria-current={path === item.href || path.startsWith(item.href + '/') ? 'page' : undefined}
                    class="flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium text-gray-600 hover:bg-canvas aria-[current=page]:bg-accent-soft aria-[current=page]:font-semibold aria-[current=page]:text-accent lg:min-h-10 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm"
                >
                    <Icon name={item.icon} />
                    {item.label}
                </Link>
            {/each}
        </nav>
        <Form action="/admin/logout" method="post" class="lg:mt-auto lg:border-t lg:border-line lg:pt-3">
            {#snippet children({ processing })}
                <button
                    type="submit"
                    disabled={processing}
                    class="inline-flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-gray-600 hover:bg-canvas disabled:opacity-60 lg:min-h-10 lg:gap-3"
                >
                    <Icon name="logout" />
                    Keluar
                </button>
            {/snippet}
        </Form>
    </aside>
    <main class="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 pt-5 pb-28 sm:px-8 lg:gap-5 lg:px-12 lg:py-8">
        {@render children()}
    </main>
</div>
