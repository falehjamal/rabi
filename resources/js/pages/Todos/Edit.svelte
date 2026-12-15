<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import TodoForm from '../../components/TodoForm.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';

    interface Todo {
        id: number;
        title: string;
        description: string | null;
        due_on: string;
    }

    let { todo }: { todo: Todo } = $props();
</script>

<InvitationLayout>
    <Link href={`/todos/${todo.id}`} class="inline-flex min-h-11 items-center self-start text-sm font-semibold text-accent hover:underline">
        Kembali ke tugas
    </Link>
    <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Ubah tugas</h1>
    <TodoForm {todo} />
</InvitationLayout>
