<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import TodoForm from '../../components/TodoForm.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
</script>

<InvitationLayout>
    <Link href="/todos" class="inline-flex min-h-11 items-center self-start text-sm font-semibold text-accent hover:underline">
        Kembali ke daftar
    </Link>
    <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Tambah tugas</h1>
    <TodoForm />
</InvitationLayout>
