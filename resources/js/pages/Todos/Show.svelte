<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import { dateLabel, daysFromToday, dueHint } from '../../lib/due';

    interface Todo {
        id: number;
        title: string;
        description: string | null;
        due_on: string;
        done: boolean;
    }

    interface Props {
        todo: Todo;
        description_html: string;
        today: string;
    }

    let { todo, description_html, today }: Props = $props();
    const late = $derived(!todo.done && daysFromToday(todo.due_on, today) < 0);
</script>

<InvitationLayout>
    <Link href="/todos" class="inline-flex min-h-11 items-center self-start text-sm font-semibold text-accent hover:underline">
        Kembali ke daftar
    </Link>
    <article class="grid gap-5 rounded-3xl bg-white p-4 sm:p-6">
        <header class="flex items-start gap-3">
            <Form action={`/todos/${todo.id}/completions`} method={todo.done ? 'delete' : 'post'} class="shrink-0">
                {#snippet children({ processing })}
                    <button
                        type="submit"
                        disabled={processing}
                        aria-pressed={todo.done}
                        aria-label={todo.done ? `Tandai belum selesai: ${todo.title}` : `Tandai selesai: ${todo.title}`}
                        class="grid size-11 place-items-center text-gray-300 aria-pressed:text-accent disabled:opacity-60"
                    >
                        <svg viewBox="0 0 20 20" class="size-6" aria-hidden="true">
                            <path d="M4.5 10.5 8.2 14.2 15.5 6" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </button>
                {/snippet}
            </Form>
            <div class="grid min-w-0 gap-2">
                <h1 class="text-2xl font-semibold tracking-tight wrap-break-word {todo.done ? 'text-gray-500 line-through' : ''}">{todo.title}</h1>
                <p class="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                    <span>{dateLabel(todo.due_on)}</span>
                    <span class="rounded-full px-2.5 py-0.5 text-xs font-semibold {late ? 'bg-orange-soft text-orange-ink' : 'bg-canvas text-gray-600'}">
                        {dueHint(todo.due_on, today)}
                    </span>
                </p>
            </div>
        </header>
        {#if description_html}
            <div class="markdown text-base leading-relaxed text-ink">
                {@html description_html}
            </div>
        {:else}
            <p class="text-sm text-gray-600">Belum ada deskripsi.</p>
        {/if}
        <div class="flex items-center gap-1 text-sm">
            <Link href={`/todos/${todo.id}/edit`} class="inline-flex min-h-8 items-center px-2 font-medium text-gray-500 hover:text-ink">Ubah</Link>
            <Form action={`/todos/${todo.id}`} method="delete" onBefore={() => window.confirm(`Hapus tugas ${todo.title}?`)}>
                {#snippet children({ processing })}
                    <button type="submit" disabled={processing} class="inline-flex min-h-8 items-center px-2 font-medium text-red-700/70 hover:text-red-700 disabled:opacity-60">
                        Hapus
                    </button>
                {/snippet}
            </Form>
        </div>
    </article>
</InvitationLayout>

<style>
    .markdown :global(h1),
    .markdown :global(h2),
    .markdown :global(h3) {
        font-weight: 600;
        letter-spacing: -0.01em;
        margin-top: 1.25rem;
    }

    .markdown :global(h1) {
        font-size: 1.5rem;
    }

    .markdown :global(h2) {
        font-size: 1.25rem;
    }

    .markdown :global(h3) {
        font-size: 1.05rem;
    }

    .markdown :global(p),
    .markdown :global(ul),
    .markdown :global(ol),
    .markdown :global(pre),
    .markdown :global(blockquote) {
        margin-top: 0.75rem;
    }

    .markdown :global(ul),
    .markdown :global(ol) {
        padding-left: 1.25rem;
    }

    .markdown :global(ul) {
        list-style: disc;
    }

    .markdown :global(ol) {
        list-style: decimal;
    }

    .markdown :global(li + li) {
        margin-top: 0.25rem;
    }

    .markdown :global(a) {
        color: var(--color-accent);
        text-decoration: underline;
    }

    .markdown :global(code) {
        background: var(--color-canvas);
        border-radius: 0.375rem;
        padding: 0.1rem 0.35rem;
        font-size: 0.9em;
    }

    .markdown :global(pre) {
        background: var(--color-canvas);
        border-radius: 1rem;
        overflow-x: auto;
        padding: 0.75rem 1rem;
    }

    .markdown :global(pre code) {
        background: none;
        padding: 0;
    }

    .markdown :global(blockquote) {
        border-left: 3px solid var(--color-accent);
        color: #4b5563;
        padding-left: 0.75rem;
    }

    .markdown :global(> :first-child) {
        margin-top: 0;
    }
</style>
