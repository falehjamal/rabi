import { Form, Head } from '@inertiajs/react';

export default function Login() {
    return (
        <main className="grid min-h-dvh place-items-center bg-canvas p-4 text-ink">
            <Head title="Masuk" />
            <section className="flex w-full max-w-sm flex-col gap-6 rounded-3xl bg-white p-6 sm:p-8">
                <div>
                    <p className="font-serif text-3xl text-accent">Rabi</p>
                    <h1 className="mt-2 text-2xl font-semibold">Masuk</h1>
                </div>
                <Form action="/login" method="post" resetOnError={['password']} className="flex flex-col gap-4">
                    {({ errors, processing }) => (
                        <>
                            <label className="grid gap-2 text-sm font-medium">
                                Username
                                <input
                                    name="username"
                                    autoComplete="username"
                                    autoCapitalize="none"
                                    required
                                    aria-invalid={Boolean(errors.username)}
                                    className="form-input"
                                />
                                {errors.username && <span className="text-red-700">{errors.username}</span>}
                            </label>
                            <label className="grid gap-2 text-sm font-medium">
                                Kata sandi
                                <input
                                    type="password"
                                    name="password"
                                    autoComplete="current-password"
                                    required
                                    aria-invalid={Boolean(errors.password)}
                                    className="form-input"
                                />
                                {errors.password && <span className="text-red-700">{errors.password}</span>}
                            </label>
                            <button type="submit" disabled={processing} className="button-primary">
                                Masuk
                            </button>
                        </>
                    )}
                </Form>
            </section>
        </main>
    );
}
