<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import { dateLabel, daysFromToday, dueHint } from '../../lib/due';

    interface Todo {
        id: number;
        title: string;
        due_on: string;
        done: boolean;
    }

    interface Props {
        todos: Todo[];
        today: string;
    }

    let { todos, today }: Props = $props();
    let filter = $state<'semua' | 'belum' | 'selesai'>('semua');
    let sort = $state<'near' | 'far'>('near');

    const openCount = $derived(todos.filter((todo) => !todo.done).length);
    const doneCount = $derived(todos.filter((todo) => todo.done).length);
    const lateCount = $derived(todos.filter((todo) => !todo.done && daysFromToday(todo.due_on, today) < 0).length);
    const progress = $derived(todos.length === 0 ? 0 : Math.round((doneCount / todos.length) * 100));
    const visible = $derived.by(() => {
        const filtered = todos.filter((todo) => {
            if (filter === 'belum') return !todo.done;
            if (filter === 'selesai') return todo.done;
            return true;
        });
        return filtered.sort((a, b) => {
            const order = a.due_on.localeCompare(b.due_on) || a.id - b.id;
            return sort === 'near' ? order : -order;
        });
    });

    function statusText(todo: Todo): string {
        return todo.done ? 'Selesai' : dueHint(todo.due_on, today);
    }

    function statusClass(todo: Todo): string {
        if (todo.done) return 'bg-green-soft text-green-ink';
        const days = daysFromToday(todo.due_on, today);
        if (days < 0 || days <= 30) return 'bg-orange-soft text-orange-ink';
        return 'bg-canvas text-gray-500';
    }
</script>

<InvitationLayout>
    <header class="flex flex-wrap items-center justify-between gap-3">
        <div class="grid gap-1">
            <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Todolist</h1>
            <p class="text-sm text-gray-600">Tugas persiapan, beserta deadline.</p>
        </div>
        <Link href="/todos/create" class="button-primary">+ Tambah tugas</Link>
    </header>

    <section class="rounded-2xl bg-white p-4 sm:hidden" aria-label="Ringkasan tugas">
        <div class="grid grid-cols-3 gap-2 text-center">
            <div>
                <p class="text-2xl font-semibold tracking-tight">{todos.length}</p>
                <p class="text-xs text-gray-500">Semua</p>
            </div>
            <div>
                <p class="text-2xl font-semibold tracking-tight">{openCount}</p>
                <p class="text-xs text-gray-500">Belum</p>
            </div>
            <div>
                <p class="text-2xl font-semibold tracking-tight">{doneCount}</p>
                <p class="text-xs text-gray-500">Selesai</p>
            </div>
        </div>
    </section>

    <section class="hidden gap-3 sm:grid sm:grid-cols-3" aria-label="Ringkasan tugas">
        <article class="grid gap-4 rounded-2xl bg-white p-4">
            <div class="flex items-center justify-between">
                <p class="text-sm text-gray-500">Belum</p>
                <span class="grid size-9 place-items-center rounded-full bg-accent-soft text-accent" aria-hidden="true">
                    <svg viewBox="0 0 20 20" class="size-5" fill="none" stroke="currentColor" stroke-width="1.6">
                        <rect x="3.5" y="4.5" width="13" height="12" rx="2" />
                        <path d="M3.5 8.5h13M7 3.5v3M13 3.5v3" stroke-linecap="round" />
                    </svg>
                </span>
            </div>
            <div class="flex items-end justify-between gap-2">
                <p class="text-3xl font-semibold tracking-tight">{openCount}</p>
                <p class="text-sm text-gray-500">Menunggu</p>
            </div>
        </article>
        <article class="grid gap-4 rounded-2xl bg-white p-4">
            <div class="flex items-center justify-between">
                <p class="text-sm text-gray-500">Selesai</p>
                <span class="grid size-9 place-items-center rounded-full bg-green-soft text-green-ink" aria-hidden="true">
                    <svg viewBox="0 0 20 20" class="size-5" fill="none" stroke="currentColor" stroke-width="1.8">
                        <circle cx="10" cy="10" r="6.5" />
                        <path d="M7.2 10.2 9.1 12.1 13 8" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </span>
            </div>
            <div class="flex items-end justify-between gap-2">
                <p class="text-3xl font-semibold tracking-tight">{doneCount}</p>
                <p class="text-sm text-gray-500">Sudah beres</p>
            </div>
        </article>
        <article class="grid gap-4 rounded-2xl bg-orange-soft p-4">
            <div class="flex items-center justify-between">
                <p class="text-sm text-orange-ink">Lewat</p>
                <span class="grid size-9 place-items-center rounded-full bg-white text-orange-ink" aria-hidden="true">
                    <svg viewBox="0 0 20 20" class="size-5" fill="none" stroke="currentColor" stroke-width="1.6">
                        <circle cx="10" cy="10" r="6.5" />
                        <path d="M10 6.5V10l2.5 1.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </span>
            </div>
            <div class="flex items-end justify-between gap-2">
                <p class="text-3xl font-semibold tracking-tight text-orange-ink">{lateCount}</p>
                <p class="text-sm text-orange-ink">Terlambat</p>
            </div>
        </article>
    </section>

    <section class="flex flex-col gap-3 rounded-2xl bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between" aria-label="Progres persiapan">
        <p class="text-sm">
            <span class="font-semibold">Progres persiapan</span>
            <span class="text-gray-600"> {doneCount} dari {todos.length} tugas selesai ({progress}%)</span>
        </p>
        <div class="h-2 w-full overflow-hidden rounded-full bg-canvas sm:w-56" aria-hidden="true">
            <div class="h-full rounded-full bg-accent" style="width: {progress}%"></div>
        </div>
    </section>

    <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-2" role="tablist" aria-label="Saring tugas">
            {#each [
                { id: 'semua', label: 'Semua', count: todos.length },
                { id: 'belum', label: 'Belum', count: openCount },
                { id: 'selesai', label: 'Selesai', count: doneCount },
            ] as tab (tab.id)}
                <button
                    type="button"
                    role="tab"
                    aria-selected={filter === tab.id}
                    onclick={() => (filter = tab.id as typeof filter)}
                    class="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-gray-600 aria-selected:bg-accent aria-selected:text-white"
                >
                    {tab.label}
                    <span class="text-xs font-semibold">{tab.count}</span>
                </button>
            {/each}
        </div>
        <label class="text-sm text-gray-600">
            <span class="sr-only">Urutkan</span>
            <select bind:value={sort} class="min-h-11 rounded-full bg-white px-4 text-sm text-gray-600">
                <option value="near">Urutkan: Deadline terdekat</option>
                <option value="far">Urutkan: Deadline terjauh</option>
            </select>
        </label>
    </div>

    <section class="grid gap-3" aria-label="Daftar tugas">
        {#if visible.length === 0}
            <p class="rounded-2xl bg-white p-4 text-sm text-gray-600">
                {todos.length === 0 ? 'Belum ada tugas.' : 'Tidak ada tugas di saringan ini.'}
            </p>
        {/if}
        <ul class="grid gap-3">
            {#each visible as todo (todo.id)}
                <li class="flex flex-wrap items-center gap-3 rounded-2xl bg-white px-4 py-3">
                    <Form action={`/todos/${todo.id}/completions`} method={todo.done ? 'delete' : 'post'} class="shrink-0">
                        {#snippet children({ processing })}
                            <button
                                type="submit"
                                disabled={processing}
                                aria-pressed={todo.done}
                                aria-label={todo.done ? `Tandai belum selesai: ${todo.title}` : `Tandai selesai: ${todo.title}`}
                                class="group grid size-11 place-items-center disabled:opacity-60"
                            >
                                <span class="grid size-6 place-items-center rounded-full text-transparent ring-1 ring-gray-300 group-aria-pressed:bg-accent group-aria-pressed:text-white group-aria-pressed:ring-accent">
                                    <svg viewBox="0 0 20 20" class="size-3.5" aria-hidden="true">
                                        <path d="M5 10.4 8.2 13.6 15 6.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                                    </svg>
                                </span>
                            </button>
                        {/snippet}
                    </Form>
                    <div class="grid min-w-0 flex-1 gap-1">
                        <Link href={`/todos/${todo.id}`} class="truncate font-medium {todo.done ? 'text-gray-500 line-through' : ''}">{todo.title}</Link>
                        <p class="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                            <svg viewBox="0 0 20 20" class="size-4 shrink-0" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
                                <rect x="3.5" y="4.5" width="13" height="12" rx="2" />
                                <path d="M3.5 8.5h13M7 3.5v3M13 3.5v3" stroke-linecap="round" />
                            </svg>
                            <span>{dateLabel(todo.due_on)}</span>
                            <span class="rounded-full px-2 py-0.5 text-xs font-semibold {statusClass(todo)}">{statusText(todo)}</span>
                        </p>
                    </div>
                    <div class="ml-auto flex items-center gap-1 text-sm">
                        <Link href={`/todos/${todo.id}/edit`} class="inline-flex min-h-9 items-center gap-1 px-2 font-medium text-gray-500 hover:text-ink">
                            <svg viewBox="0 0 20 20" class="size-4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
                                <path d="M11.5 4.5 15.5 8.5 7 17H3v-4L11.5 4.5Z" stroke-linejoin="round" />
                            </svg>
                            Ubah
                        </Link>
                        <Form action={`/todos/${todo.id}`} method="delete" onBefore={() => window.confirm(`Hapus tugas ${todo.title}?`)}>
                            {#snippet children({ processing })}
                                <button type="submit" disabled={processing} class="inline-flex min-h-9 items-center gap-1 px-2 font-medium text-red-700/80 hover:text-red-700 disabled:opacity-60">
                                    <svg viewBox="0 0 20 20" class="size-4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
                                        <path d="M4.5 6.5h11M8 6.5V4.8A1.3 1.3 0 0 1 9.3 3.5h1.4A1.3 1.3 0 0 1 12 4.8v1.7M6.2 6.5l.6 9.2a1 1 0 0 0 1 .9h4.4a1 1 0 0 0 1-.9l.6-9.2" stroke-linecap="round" stroke-linejoin="round" />
                                    </svg>
                                    Hapus
                                </button>
                            {/snippet}
                        </Form>
                    </div>
                </li>
            {/each}
        </ul>
    </section>
</InvitationLayout>
