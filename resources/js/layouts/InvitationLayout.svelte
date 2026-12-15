<script lang="ts">
    import { Form, Link, page } from '@inertiajs/svelte';
    import type { Snippet } from 'svelte';

    let { children }: { children: Snippet } = $props();

    const navigation = [
        { href: '/invitations', label: 'Undangan' },
        { href: '/rab', label: 'RAB' },
        { href: '/rundown', label: 'Rundown' },
        { href: '/todos', label: 'Todolist' },
    ];
    const path = $derived(page.url.split('?')[0]);
</script>

<div class="min-h-dvh bg-canvas text-ink">
    <div class="mx-auto min-h-dvh max-w-6xl lg:grid lg:grid-cols-[13rem_minmax(0,1fr)]">
        <aside class="flex items-center justify-between gap-4 bg-white px-4 py-2 lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:p-6">
            <Link href="/invitations" class="inline-flex min-h-11 items-center font-serif text-3xl">Rabi</Link>
            <nav
                aria-label="Navigasi utama"
                class="fixed inset-x-0 bottom-0 z-10 flex gap-1 overflow-x-auto bg-white px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:static lg:flex-col lg:overflow-visible lg:p-0"
            >
                {#each navigation as item (item.href)}
                    <Link
                        href={item.href}
                        aria-current={path === item.href || path.startsWith(item.href + '/') ? 'page' : undefined}
                        class="inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold text-gray-600 hover:bg-canvas aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent"
                    >
                        {item.label}
                    </Link>
                {/each}
            </nav>
            <Form action="/logout" method="post">
                {#snippet children({ processing })}
                    <button type="submit" disabled={processing} class="button-secondary">Keluar</button>
                {/snippet}
            </Form>
        </aside>
        <main class="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-6 pb-24 sm:px-8 lg:py-10">
            {@render children()}
        </main>
    </div>
</div>
