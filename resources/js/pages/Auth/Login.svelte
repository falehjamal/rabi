<script lang="ts">
    import { Form } from '@inertiajs/svelte';
</script>

<main class="grid min-h-dvh place-items-center bg-canvas p-4 text-ink">
    <section class="flex w-full max-w-sm flex-col gap-6 rounded-3xl bg-white p-6 sm:p-8">
        <div>
            <p class="font-serif text-3xl text-accent">Rabi</p>
            <h1 class="mt-2 text-2xl font-semibold">Masuk</h1>
        </div>
        <Form action="/login" method="post" resetOnError={['password']} class="flex flex-col gap-4">
            {#snippet children({ errors, processing })}
                <label class="grid gap-2 text-sm font-medium">
                    Username
                    <input name="username" autocomplete="username" autocapitalize="none" required aria-invalid={Boolean(errors.username)} class="form-input" />
                    {#if errors.username}<span class="text-red-700">{errors.username}</span>{/if}
                </label>
                <label class="grid gap-2 text-sm font-medium">
                    Kata sandi
                    <input type="password" name="password" autocomplete="current-password" required aria-invalid={Boolean(errors.password)} class="form-input" />
                    {#if errors.password}<span class="text-red-700">{errors.password}</span>{/if}
                </label>
                <button type="submit" disabled={processing} class="button-primary">Masuk</button>
            {/snippet}
        </Form>
    </section>
</main>
