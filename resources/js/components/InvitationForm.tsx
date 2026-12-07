import { Form, Link } from '@inertiajs/react';
import { categoryNames } from '../types/invitation';
import type { Invitation } from '../types/invitation';

export default function InvitationForm({ invitation }: { invitation?: Invitation }) {
    const action = invitation ? `/invitations/${invitation.id}` : '/invitations';

    return (
        <Form
            action={action}
            method={invitation ? 'put' : 'post'}
            className="grid max-w-xl gap-5 rounded-3xl bg-white p-5 sm:p-7"
        >
            {({ errors, processing }) => (
                <>
                    <label className="grid gap-2 text-sm font-medium">
                        Nama
                        <input
                            name="name"
                            defaultValue={invitation?.name}
                            required
                            maxLength={150}
                            aria-invalid={Boolean(errors.name)}
                            className="form-input"
                        />
                        {errors.name && <span className="text-red-700">{errors.name}</span>}
                    </label>
                    <label className="grid gap-2 text-sm font-medium">
                        Kategori
                        <select
                            name="category"
                            defaultValue={invitation?.category ?? ''}
                            required
                            aria-invalid={Boolean(errors.category)}
                            className="form-input"
                        >
                            <option value="" disabled>
                                Pilih kategori
                            </option>
                            {Object.entries(categoryNames).map(([value, name]) => (
                                <option key={value} value={value}>
                                    {name}
                                </option>
                            ))}
                        </select>
                        {errors.category && <span className="text-red-700">{errors.category}</span>}
                    </label>
                    <label className="grid gap-2 text-sm font-medium">
                        <span>
                            Nomor HP <span className="font-normal text-gray-600">(opsional)</span>
                        </span>
                        <input
                            type="tel"
                            name="phone"
                            defaultValue={invitation?.phone ?? ''}
                            maxLength={40}
                            aria-invalid={Boolean(errors.phone)}
                            className="form-input"
                        />
                        {errors.phone && <span className="text-red-700">{errors.phone}</span>}
                    </label>
                    <label className="grid gap-2 text-sm font-medium">
                        <span>
                            Alamat <span className="font-normal text-gray-600">(opsional)</span>
                        </span>
                        <textarea
                            name="address"
                            defaultValue={invitation?.address ?? ''}
                            rows={3}
                            maxLength={2000}
                            aria-invalid={Boolean(errors.address)}
                            className="form-input"
                        />
                        {errors.address && <span className="text-red-700">{errors.address}</span>}
                    </label>
                    <div className="flex flex-wrap gap-2">
                        <button type="submit" disabled={processing} className="button-primary">
                            Simpan
                        </button>
                        <Link href={action} className="button-secondary">
                            Batal
                        </Link>
                    </div>
                </>
            )}
        </Form>
    );
}
