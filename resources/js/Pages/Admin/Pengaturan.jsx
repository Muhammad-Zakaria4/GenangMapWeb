import { Head, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Pencil, User } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import FieldForm from '@/Components/Admin/FieldForm';

// TODO: isi konten tab Preferensi dan Keamanan setelah desain/kebutuhan ditentukan.
const TABS = [
    { key: 'edit-profil', label: 'Edit Profil', disabled: false },
    { key: 'preferensi', label: 'Preferensi', disabled: true },
    { key: 'keamanan', label: 'Keamanan', disabled: true },
];

export default function Pengaturan({ profil = {} }) {
    const { flash } = usePage().props;

    const { data, setData, put, processing, errors } = useForm({
        name: profil.name ?? '',
        username: profil.username ?? '',
        email: profil.email ?? '',
        no_telepon: profil.no_telepon ?? '',
        jabatan: profil.jabatan ?? '',
        instansi: profil.instansi ?? '',
        alamat: profil.alamat ?? '',
        kota: profil.kota ?? '',
        kode_pos: profil.kode_pos ?? '',
        negara: profil.negara ?? '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put('/admin/pengaturan', {
            preserveScroll: true,
        });
    };

    const jabatanOptions = [
        { value: '', label: 'Pilih jabatan' },
        { value: 'Administrator', label: 'Administrator' },
    ];
    if (data.jabatan && !jabatanOptions.some((o) => o.value === data.jabatan)) {
        jabatanOptions.push({ value: data.jabatan, label: data.jabatan });
    }

    return (
        <AdminLayout activeMenu="pengaturan" searchPlaceholder="Cari">
            <Head title="Pengaturan" />

            <div className="flex flex-col gap-6">
                <h1 className="text-[32px] font-bold tracking-tight text-text">Pengaturan</h1>

                {flash?.success && (
                    <div
                        role="status"
                        className="flex items-center gap-2.5 rounded-control border border-ringan/30 bg-ringan-tint px-4 py-3 text-sm font-medium text-ringan-text"
                    >
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                <section className="rounded-card-lg border border-border bg-surface shadow-card">
                    {/* Tiga tab di atas kartu */}
                    <div
                        role="tablist"
                        aria-label="Tab pengaturan"
                        className="flex flex-wrap items-center gap-6 border-b border-border px-6 pt-2"
                    >
                        {TABS.map((tab) => {
                            const isActive = !tab.disabled;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    disabled={tab.disabled}
                                    title={
                                        tab.disabled
                                            ? 'Belum tersedia (TODO)'
                                            : undefined
                                    }
                                    className={`-mb-px border-b-2 py-3.5 text-sm font-semibold transition-colors ${
                                        isActive
                                            ? 'border-primary text-primary'
                                            : 'cursor-not-allowed border-transparent text-text-placeholder'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Isi tab Edit Profil */}
                    <form onSubmit={handleSubmit} className="p-6 sm:p-8">
                        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
                            {/* Avatar profil besar sesuai Figma */}
                            <div className="relative mx-auto shrink-0 lg:mx-0 lg:mt-2">
                                <div className="flex size-28 items-center justify-center rounded-full bg-primary-tint text-primary">
                                    <User className="size-14" />
                                </div>
                                <button
                                    type="button"
                                    disabled
                                    aria-label="Ubah foto profil"
                                    title="Ubah foto profil belum tersedia (TODO)"
                                    className="absolute bottom-1 right-1 flex size-8 cursor-not-allowed items-center justify-center rounded-full bg-primary text-white shadow-card"
                                >
                                    <Pencil className="size-3.5" />
                                </button>
                            </div>

                            <div className="flex-1">
                                <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                                    <FieldForm
                                        id="pengaturan-name"
                                        label="Nama Lengkap"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        error={errors.name}
                                        autoComplete="name"
                                        required
                                    />
                                    <FieldForm
                                        id="pengaturan-username"
                                        label="Username"
                                        value={data.username}
                                        onChange={(e) => setData('username', e.target.value)}
                                        error={errors.username}
                                        autoComplete="username"
                                    />

                                    <FieldForm
                                        id="pengaturan-email"
                                        label="Email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        error={errors.email}
                                        autoComplete="email"
                                        required
                                    />
                                    <FieldForm
                                        id="pengaturan-no-telepon"
                                        label="Nomor Telepon"
                                        type="tel"
                                        value={data.no_telepon}
                                        onChange={(e) => setData('no_telepon', e.target.value)}
                                        error={errors.no_telepon}
                                        autoComplete="tel"
                                    />

                                    <FieldForm
                                        id="pengaturan-jabatan"
                                        label="Jabatan"
                                        type="select"
                                        value={data.jabatan}
                                        onChange={(e) => setData('jabatan', e.target.value)}
                                        options={jabatanOptions}
                                        error={errors.jabatan}
                                    />
                                    <FieldForm
                                        id="pengaturan-instansi"
                                        label="Instansi"
                                        value={data.instansi}
                                        onChange={(e) => setData('instansi', e.target.value)}
                                        error={errors.instansi}
                                    />

                                    <FieldForm
                                        id="pengaturan-alamat"
                                        label="Alamat"
                                        value={data.alamat}
                                        onChange={(e) => setData('alamat', e.target.value)}
                                        error={errors.alamat}
                                        autoComplete="street-address"
                                    />
                                    <FieldForm
                                        id="pengaturan-kota"
                                        label="Kota"
                                        value={data.kota}
                                        onChange={(e) => setData('kota', e.target.value)}
                                        error={errors.kota}
                                        autoComplete="address-level2"
                                    />

                                    <FieldForm
                                        id="pengaturan-kode-pos"
                                        label="Kode Pos"
                                        value={data.kode_pos}
                                        onChange={(e) => setData('kode_pos', e.target.value)}
                                        error={errors.kode_pos}
                                        inputMode="numeric"
                                        maxLength={5}
                                        autoComplete="postal-code"
                                    />
                                    <FieldForm
                                        id="pengaturan-negara"
                                        label="Negara"
                                        value={data.negara}
                                        onChange={(e) => setData('negara', e.target.value)}
                                        error={errors.negara}
                                        autoComplete="country-name"
                                    />
                                </div>

                                <div className="mt-8 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="cursor-pointer rounded-control bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-[transform,opacity] duration-150 ease-out hover:opacity-90 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                                    >
                                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                </section>
            </div>
        </AdminLayout>
    );
}
