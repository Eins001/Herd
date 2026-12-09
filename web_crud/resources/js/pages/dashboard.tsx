import { Head, Link, usePoll } from '@inertiajs/react';
import {
    ArrowUpRight,
    BookOpen,
    MessagesSquare,
    Users,
} from 'lucide-react';
import { dashboard } from '@/routes';

type DashboardProps = {
    user: {
        name: string;
        avatar_url?: string | null;
        banner_url?: string | null;
        program?: string | null;
    };
    welcome: { name: string; role: string };
    stats: Array<{ label: string; value: number; detail: string }>;
    focus: Array<{ title: string; detail: string; action: string; href: string }>;
};

const focusIcons = [BookOpen, MessagesSquare, Users];

export default function Dashboard({
    user,
    welcome,
    stats,
    focus,
}: DashboardProps) {
    usePoll(15000, { only: ['stats'] }, { mode: 'rest' });

    return (
        <>
            <Head title="Workspace" />
            <div className="flex flex-1 flex-col gap-8 p-4 md:p-8">
                <section
                    className="relative overflow-hidden rounded-2xl px-6 py-8 text-white shadow-sm md:px-10 md:py-10"
                    style={{
                        backgroundImage: user.banner_url
                            ? `linear-gradient(var(--tech-hero-overlay), var(--tech-hero-overlay)), url(${user.banner_url})`
                            : undefined,
                        backgroundColor: 'var(--tech-ink)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    <div className="absolute -top-20 -right-16 size-64 rounded-full border-[32px] border-[var(--tech-accent)]/25" />
                    <div className="relative flex max-w-3xl items-center gap-5">
                        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/80 bg-white/10 shadow-lg backdrop-blur-sm">
                            {user.avatar_url ? (
                                <img
                                    src={user.avatar_url}
                                    alt={user.name}
                                    className="size-full object-cover"
                                />
                            ) : (
                                <span className="text-sm font-semibold uppercase tracking-[0.2em]">
                                    {user.name
                                        .split(' ')
                                        .map((part) => part[0])
                                        .join('')
                                        .slice(0, 2)}
                                </span>
                            )}
                        </div>

                        <div className="max-w-2xl">
                            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--tech-accent)]">
                                {welcome.role} workspace
                            </div>
                            <h1 className="max-w-xl text-3xl font-semibold tracking-tight md:text-5xl">
                                Good morning, {welcome.name.split(' ')[0]}.
                            </h1>
                            <p className="mt-2 text-sm text-white/80">
                                {user.program ?? 'Student profile'}
                            </p>
                            <p className="mt-4 max-w-lg text-base leading-7 text-white/75">
                                Your academic life, brought into focus. Find
                                shared files, join conversations, and stay connected
                                with your community.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="grid gap-4 md:grid-cols-3">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="border-border bg-card flex items-start justify-between rounded-xl border p-5"
                        >
                            <div>
                                <p className="text-muted-foreground text-sm">
                                    {stat.label}
                                </p>
                                <p className="mt-2 text-3xl font-semibold tracking-tight">
                                    {stat.value}
                                </p>
                                <p className="text-muted-foreground mt-2 text-xs">
                                    {stat.detail}
                                </p>
                            </div>
                            <ArrowUpRight className="text-muted-foreground size-5" />
                        </div>
                    ))}
                </section>

                <section>
                    <div className="mb-4 flex items-end justify-between">
                        <div>
                            <p className="text-[var(--tech-accent)] text-sm font-semibold tracking-wide uppercase">
                                Your next moves
                            </p>
                            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                                Make the hub yours
                            </h2>
                        </div>
                        <p className="text-muted-foreground hidden text-sm md:block">
                            A few useful places to begin
                        </p>
                    </div>
                    <div className="grid gap-4 lg:grid-cols-3">
                        {focus.map((item, index) => {
                            const Icon = focusIcons[index];

                            return (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    className="group border-border bg-card block rounded-xl border p-5 transition-colors hover:border-[var(--tech-accent)]"
                                >
                                    <div className="bg-[var(--tech-accent)]/12 text-[var(--tech-accent)] flex size-10 items-center justify-center rounded-lg">
                                        <Icon className="size-5" />
                                    </div>
                                    <h3 className="mt-5 font-semibold">
                                        {item.title}
                                    </h3>
                                    <p className="text-muted-foreground mt-2 min-h-14 text-sm leading-6">
                                        {item.detail}
                                    </p>
                                    <span className="text-[var(--tech-accent)] mt-5 inline-flex items-center gap-2 text-sm font-semibold">
                                        {item.action}
                                        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Workspace', href: dashboard() }],
};
