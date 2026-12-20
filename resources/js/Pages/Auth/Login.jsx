import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Lock, Mail } from 'lucide-react';
import BrandLogo from '@/Components/Public/BrandLogo';
import Button from '@/Components/UI/Button';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-bg-page px-4 py-12 font-sans text-text-public antialiased">
            <Head title="Login Admin" />

            <div className="w-full max-w-[420px]">
                <div className="mb-6 flex justify-center">
                    <BrandLogo size="md" />
                </div>

                <div className="rounded-[24px] border border-border bg-surface p-8 shadow-popup">
                    <div className="mb-6 flex flex-col gap-1">
                        <h1 className="text-[22px] font-bold tracking-tight text-text-public">
                            Login Admin
                        </h1>
                        <p className="text-sm text-text-muted">
                            Masuk untuk mengelola data genangan Kota Banjarmasin.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="email"
                                className="text-sm font-semibold text-text-public"
                            >
                                Email
                            </label>
                            <div className="flex h-12 items-center rounded-control border-[1.5px] border-border bg-surface px-3.5 focus-within:border-primary">
                                <Mail className="mr-2.5 size-[18px] shrink-0 text-text-muted" />
                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="admin@genangmap.banjarmasin.go.id"
                                    className="w-full bg-transparent text-sm text-text-public placeholder:text-text-placeholder focus:outline-none"
                                />
                            </div>
                            {errors.email && (
                                <p className="text-xs font-medium text-berat-text">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="password"
                                className="text-sm font-semibold text-text-public"
                            >
                                Kata sandi
                            </label>
                            <div className="flex h-12 items-center rounded-control border-[1.5px] border-border bg-surface px-3.5 focus-within:border-primary">
                                <Lock className="mr-2.5 size-[18px] shrink-0 text-text-muted" />
                                <input
                                    id="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-transparent text-sm text-text-public placeholder:text-text-placeholder focus:outline-none"
                                />
                            </div>
                            {errors.password && (
                                <p className="text-xs font-medium text-berat-text">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            pill
                            disabled={processing}
                            className="mt-2 h-12 w-full"
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </Button>
                    </form>
                </div>

                <div className="mt-5 flex justify-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        <span>Kembali ke Beranda</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}

