import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    BookOpen,
    MessagesSquare,
    MessageCircle,
    Users,
} from 'lucide-react';
import { TechBackground } from '@/components/tech-background';
import { dashboard, login, register } from '@/routes';

const features = [
    {
        icon: BookOpen,
        label: 'Resource library',
        detail: 'Keep lecture notes, past questions, and study materials in one searchable place.',
        tone: 'bg-[var(--tech-accent)]/20 text-[var(--tech-accent)]',
    },
    {
        icon: MessagesSquare,
        label: 'Community threads',
        detail: 'Ask questions, share answers, and continue conversations in a forum built for your community.',
        tone: 'bg-[var(--tech-deep)]/15 text-[var(--tech-deep)]',
    },
    {
        icon: Users,
        label: 'Peer network',
        detail: 'Find classmates with the skills and interests that make collaboration click.',
        tone: 'bg-[var(--tech-accent)]/15 text-[var(--tech-accent)]',
    },
];

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Welcome" />
            <div className="relative isolate min-h-screen overflow-hidden bg-[var(--tech-canvas)] text-[var(--tech-ink)]">
                <TechBackground />
                <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
                    <Link
                        href={auth.user ? dashboard() : '/'}
                        className="flex items-center gap-3"
                    >
                        <img src="/student-hub-logo.png" alt="" className="size-10 object-contain" />
                        <span className="text-lg font-semibold tracking-tight">
                            Student Hub
                        </span>
                    </Link>
                    <nav className="flex items-center gap-3 text-sm font-semibold">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="rounded-full bg-[var(--tech-ink)] px-5 py-2.5 text-[var(--tech-canvas)] shadow-lg shadow-black/10 transition hover:-translate-y-0.5"
                            >
                                Open workspace
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="rounded-full px-4 py-2.5 transition hover:bg-[var(--tech-glow)]"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={register()}
                                    className="rounded-full bg-[var(--tech-ink)] px-5 py-2.5 text-[var(--tech-canvas)] shadow-lg shadow-black/10 transition hover:-translate-y-0.5"
                                >
                                    Join the hub
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <main className="relative z-10 mx-auto max-w-7xl px-6 pt-8 pb-10 lg:px-10 lg:pt-16">
                    <section className="grid items-end gap-12 lg:grid-cols-[1.05fr_0.95fr]">
                        <div className="max-w-3xl">
                            <p className="mb-6 flex items-center gap-2 text-sm font-semibold tracking-[0.18em] text-[var(--tech-accent)] uppercase">
                                <span className="size-2 rounded-full bg-[var(--tech-accent)]" />
                                The Student Hub
                            </p>
                            <h1 className="max-w-3xl text-5xl leading-[0.98] font-semibold tracking-[-0.05em] sm:text-6xl lg:text-8xl">
                                Find Ideas.{' '}
                                <span className="text-[var(--tech-accent)]">Build together.</span>
                            </h1>
                            <p className="mt-8 max-w-xl text-lg leading-8 text-[color-mix(in_srgb,var(--tech-ink)_70%,transparent)]">
                                Student Hub brings shared learning resources, community conversations,
                                and people into one focused academic workspace.
                            </p>
                            <div className="mt-9 flex flex-wrap items-center gap-4">
                                <Link
                                    href={auth.user ? dashboard() : register()}
                                    className="inline-flex items-center gap-3 rounded-full bg-[var(--tech-accent)] px-6 py-3.5 font-semibold text-[var(--tech-canvas)] shadow-lg shadow-[var(--tech-accent)]/20 transition hover:-translate-y-0.5"
                                >
                                    {auth.user
                                        ? 'Open your workspace'
                                        : 'Get started'}
                                    <ArrowUpRight className="size-5" />
                                </Link>
                                <span className="text-sm text-[color-mix(in_srgb,var(--tech-ink)_62%,transparent)]">
                                    Built for students, and teams.
                                </span>
                            </div>
                        </div>

                        <div className="relative min-h-[360px] overflow-hidden rounded-[2rem] border border-blue-100 bg-white/80 p-7 text-slate-900 shadow-2xl shadow-blue-950/10 sm:min-h-[430px] lg:min-h-[500px]">
                            <div className="absolute -top-24 -right-20 size-80 rounded-full border-[46px] border-[var(--tech-accent)]/20" />
                            <div className="absolute -bottom-24 -left-20 size-64 rounded-full border-[34px] border-[var(--tech-deep)]/30" />
                            <div className="relative flex h-full flex-col justify-between">
                                <div className="flex items-center justify-between text-sm text-[var(--tech-accent)]">
                                    <span>LIVE / YOUR HUB</span>
                                    <MessageCircle className="size-5" />
                                </div>
                                <div className="space-y-3">
                                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[var(--tech-accent)] p-4 text-sm text-white shadow-lg shadow-black/10">
                                        Three new resources were added to your
                                        course library.
                                    </div>
                                    <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-blue-100 bg-blue-50 p-4 text-sm text-slate-700">
                                        A classmate replied to your study question.
                                    </div>
                                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[var(--tech-deep)] p-4 text-sm text-white shadow-lg shadow-black/10">
                                        Find your people. Make something
                                        meaningful.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="mt-20 border-t border-[var(--tech-grid-strong)] pt-8">
                        <div className="mb-7 flex items-end justify-between gap-6">
                            <div>
                                <p className="text-sm font-semibold tracking-[0.18em] text-[var(--tech-accent)] uppercase">
                                    Everything connected
                                </p>
                                <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                                    Less scattered. More progress.
                                </h2>
                            </div>
                            <p className="hidden max-w-xs text-right text-sm leading-6 text-[color-mix(in_srgb,var(--tech-ink)_62%,transparent)] md:block">
                                One shared rhythm for the work that matters.
                            </p>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3">
                            {features.map((feature) => {
                                const Icon = feature.icon;

                                return (
                                    <article
                                        key={feature.label}
                                        className="rounded-2xl border border-[var(--tech-grid-strong)] bg-[color-mix(in_srgb,var(--tech-canvas)_70%,transparent)] p-6 shadow-lg shadow-black/5 backdrop-blur-sm"
                                    >
                                        <div
                                            className={`mb-12 flex size-12 items-center justify-center rounded-xl ${feature.tone}`}
                                        >
                                            <Icon className="size-6" />
                                        </div>
                                        <h3 className="text-xl font-semibold">
                                            {feature.label}
                                        </h3>
                                        <p className="mt-3 text-sm leading-6 text-[color-mix(in_srgb,var(--tech-ink)_68%,transparent)]">
                                            {feature.detail}
                                        </p>
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}
