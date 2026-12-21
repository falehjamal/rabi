<script lang="ts">
    import BudgetForm from '../../components/BudgetForm.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import type { Budget } from '../../types/budget';

    let { budget }: { budget: Budget } = $props();
</script>

<InvitationLayout>
    <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Ubah pos RAB</h1>
    <BudgetForm {budget} />
</InvitationLayout>
