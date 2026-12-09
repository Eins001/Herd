import { Form, Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    ClipboardList,
    Crown,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { index as adminLogs } from '@/routes/admin/logs';
import { index as adminUsers } from '@/routes/admin/users';
import { role } from '@/routes/super-admin/users';

type Props = {
    users: {
        data: Array<{
            id: number;
            name: string;
            email: string;
            role: 'student' | 'admin' | 'super_admin';
            joinedAt: string | null;
        }>;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    counts: {
        users: number;
        admins: number;
        superAdmins: number;
    };
};

export default function SuperAdmin({ users, counts }: Props) {
    const currentUserId = usePage().props.auth.user.id;
    const summary = [
        { label: 'All users', value: counts.users, icon: Users },
        { label: 'Admins', value: counts.admins, icon: ShieldCheck },
        { label: 'Super Admins', value: counts.superAdmins, icon: Crown },
    ];
    const adminTools = [
        {
            title: 'User management',
            description:
                'Create standard accounts, delete them, and update the hub announcement.',
            href: adminUsers(),
            icon: Users,
        },
        {
            title: 'Operational logs',
            description: 'Review administrative changes and recent activity.',
            href: adminLogs(),
            icon: ClipboardList,
        },
    ];

    return (
        <>
            <Head title="Admin Board" />
            <div className="flex flex-1 flex-col gap-7 p-4 md:p-8">
                <header>
                    <p className="text-sm font-semibold tracking-wider text-blue-600 uppercase">
                        Administration
                    </p>
                    <h1 className="mt-1 flex items-center gap-2 text-3xl font-bold tracking-tight">
                        <ShieldCheck className="size-7 text-blue-600" /> Admin
                        Board
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Manage users, review activity, and control system access
                        from one place.
                    </p>
                </header>
                <section className="grid gap-4 sm:grid-cols-3">
                    {summary.map(({ label, value, icon: Icon }) => (
                        <article
                            key={label}
                            className="border-border bg-card flex items-center justify-between rounded-2xl border p-5"
                        >
                            <div className="text-muted-foreground flex items-center gap-2 text-sm">
                                <Icon className="size-4" />
                                {label}
                            </div>
                            <p className="text-3xl font-bold">{value}</p>
                        </article>
                    ))}
                </section>

                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold">Admin tools</h2>
                        <p className="text-muted-foreground text-sm">
                            Common administration tasks and reports.
                        </p>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        {adminTools.map(
                            ({ title, description, href, icon: Icon }) => (
                                <Link
                                    key={title}
                                    href={href}
                                    className="group border-border bg-card focus-visible:ring-ring flex items-start gap-4 rounded-2xl border p-5 transition-colors hover:border-blue-300 focus-visible:ring-2 focus-visible:outline-none"
                                >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                        <Icon className="size-5" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-2 font-semibold">
                                            {title}
                                            <ArrowUpRight className="text-muted-foreground size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                        </span>
                                        <span className="text-muted-foreground mt-1 block text-sm">
                                            {description}
                                        </span>
                                    </span>
                                </Link>
                            ),
                        )}
                    </div>
                </section>

                <section className="border-border bg-card overflow-hidden rounded-2xl border shadow-sm">
                    <div className="border-border border-b p-5">
                        <h2 className="text-lg font-semibold">
                            Role assignments
                        </h2>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Set account access levels. You cannot change your
                            own role.
                        </p>
                    </div>
                    <div className="divide-border divide-y">
                        {users.data.map((user) => (
                            <article
                                key={user.id}
                                className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_220px] md:items-center"
                            >
                                <div className="min-w-0">
                                    <p className="truncate font-semibold">
                                        {user.name}
                                    </p>
                                    <p className="text-muted-foreground truncate text-sm">
                                        {user.email} ·{' '}
                                        {user.role.replace('_', ' ')}
                                    </p>
                                </div>
                                <Form
                                    {...role.form(user.id)}
                                    className="flex gap-2"
                                >
                                    <select
                                        name="role"
                                        defaultValue={user.role}
                                        disabled={user.id === currentUserId}
                                        aria-label={`Role for ${user.name}`}
                                        className="border-input bg-background h-9 min-w-0 flex-1 rounded-md border px-2 text-sm"
                                    >
                                        <option value="student">User</option>
                                        <option value="admin">Admin</option>
                                        <option value="super_admin">
                                            Super Admin
                                        </option>
                                    </select>
                                    <Button
                                        type="submit"
                                        size="sm"
                                        variant="outline"
                                    >
                                        Update
                                    </Button>
                                </Form>
                            </article>
                        ))}
                    </div>
                    <nav
                        className="border-border flex flex-wrap gap-2 border-t p-4"
                        aria-label="Account pages"
                    >
                        {users.links.map((link) => (
                            <Link
                                key={link.label}
                                href={link.url || '#'}
                                className={`rounded-md border px-3 py-1.5 text-sm ${link.active ? 'border-blue-600 bg-blue-600 text-white' : 'border-border'}`}
                            >
                                {link.label
                                    .replace('&laquo;', '←')
                                    .replace('&raquo;', '→')}
                            </Link>
                        ))}
                    </nav>
                </section>
            </div>
        </>
    );
}
