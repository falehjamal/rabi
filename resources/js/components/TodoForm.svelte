<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';

    interface Todo {
        id: number;
        title: string;
        description: string | null;
        due_on: string;
    }

    let { todo }: { todo?: Todo } = $props();
    const path = $derived(todo ? `/todos/${todo.id}` : '/todos');
</script>

<Form action={path} method={todo ? 'put' : 'post'} class="grid gap-4 rounded-3xl bg-white p-4 sm:p-6">
    {#snippet children({ errors, processing })}
        <label class="grid gap-2 text-sm font-medium">
            Judul
            <input name="title" value={todo?.title ?? ''} required maxlength={160} placeholder="Pesan bunga" aria-invalid={Boolean(errors.title)} class="form-input" />
            {#if errors.title}<span class="text-red-700">{errors.title}</span>{/if}
        </label>
        <label class="grid gap-2 text-sm font-medium">
            Deadline
            <input name="due_on" type="date" value={todo?.due_on ?? ''} required aria-invalid={Boolean(errors.due_on)} class="form-input" />
            {#if errors.due_on}<span class="text-red-700">{errors.due_on}</span>{/if}
        </label>
        <label class="grid gap-2 text-sm font-medium">
            <span>Deskripsi <span class="font-normal text-gray-600">(opsional, Markdown)</span></span>
            <textarea
                name="description"
                value={todo?.description ?? ''}
                rows={10}
                maxlength={20000}
                placeholder={'## Yang perlu disiapkan\n\n- Hubungi florist\n- **Warna** putih'}
                aria-invalid={Boolean(errors.description)}
                class="form-input"
            ></textarea>
            {#if errors.description}<span class="text-red-700">{errors.description}</span>{/if}
            <span class="font-normal text-gray-600">Judul, daftar, tebal, dan tautan akan tersusun rapi saat tugas dibuka.</span>
        </label>
        <div class="flex flex-wrap gap-2">
            <button type="submit" disabled={processing} class="button-primary">{todo ? 'Simpan' : 'Tambah tugas'}</button>
            <Link href={path} class="button-secondary">Batal</Link>
        </div>
    {/snippet}
</Form>
