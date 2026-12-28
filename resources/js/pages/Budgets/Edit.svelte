<script lang="ts">
    import BudgetForm from '../../components/BudgetForm.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import type { Budget } from '../../types/budget';

    let { budget }: { budget: Budget } = $props();
</script>

<InvitationLayout>
    <h1 class="page-title">Ubah pos RAB</h1>
    <BudgetForm {budget} />
</InvitationLayout>
