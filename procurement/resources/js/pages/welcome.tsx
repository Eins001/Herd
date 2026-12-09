import { Head, Link, usePage } from '@inertiajs/react';
import { AlertTriangle, BarChart3, ShieldCheck } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { dashboard, login, register } from '@/routes';

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="ProcureWatch" />
            <main
                className="min-h-screen bg-[#102747] bg-cover bg-fixed bg-center text-white"
                style={{
                    backgroundImage:
                        "linear-gradient(90deg, rgba(10, 29, 54, 0.88) 0%, rgba(10, 29, 54, 0.72) 58%, rgba(10, 29, 54, 0.52) 100%), url('/images/dssc-campus.png')",
                }}
            >
                <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
                    <div className="flex items-center gap-3">
                        <AppLogoIcon className="size-10 border border-white/30 bg-white shadow-lg" />
                        <span className="font-semibold">ProcureWatch</span>
                    </div>
                    {auth.user ? (
                        <Button asChild variant="secondary">
                            <Link href={dashboard()}>Open dashboard</Link>
                        </Button>
                    ) : (
                        <div className="flex gap-2">
                            <Button
                                asChild
                                variant="ghost"
                                className="text-white hover:bg-white/10 hover:text-white"
                            >
                                <Link href={login()}>Log in</Link>
                            </Button>
                            <Button asChild variant="secondary">
                                <Link href={register()}>Register</Link>
                            </Button>
                        </div>
                    )}
                </nav>

                <section className="mx-auto grid min-h-[720px] max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-[1fr_430px]">
                    <div>
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-300">
                            <ShieldCheck className="size-4 text-[#d89aaa]" />
                            Procurement intelligence for DSSC
                        </div>
                        <h1 className="max-w-3xl text-5xl leading-[1.05] font-semibold tracking-tight md:text-6xl">
                            Monitor procurement with confidence.
                        </h1>
                        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
                            Centralize procurement records, identify unusual
                            transaction patterns, and give authorized personnel
                            the evidence they need for further review.
                        </p>
                        <div className="mt-8 flex gap-3">
                            {auth.user ? (
                                <Button asChild size="lg">
                                    <Link href={dashboard()}>
                                        Open dashboard
                                    </Link>
                                </Button>
                            ) : (
                                <Button asChild size="lg">
                                    <Link href={login()}>
                                        Access ProcureWatch
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>

                    <div className="grid gap-4">
                        {[
                            {
                                icon: BarChart3,
                                title: 'Procurement analytics',
                                detail: 'Track spending, transaction trends, and supplier activity.',
                            },
                            {
                                icon: AlertTriangle,
                                title: 'Anomaly alerts',
                                detail: 'Review high-risk records with explainable detection indicators.',
                            },
                            {
                                icon: ShieldCheck,
                                title: 'Verification records',
                                detail: 'Document review outcomes and maintain decision history.',
                            },
                        ].map((feature) => (
                            <div
                                key={feature.title}
                                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
                            >
                                <div className="flex items-start gap-4">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#7baee8]/15 text-[#9bc5f3]">
                                        <feature.icon className="size-5" />
                                    </div>
                                    <div>
                                        <h2 className="font-semibold">
                                            {feature.title}
                                        </h2>
                                        <p className="mt-1 text-sm leading-6 text-slate-400">
                                            {feature.detail}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </>
    );
}
