import { Form, Head, Link } from '@inertiajs/react';
import { ClipboardList, Settings2, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { destroy, index as usersIndex, store } from '@/routes/admin/users';
import { update as updateSettings } from '@/routes/admin/settings';
import { index as logsIndex } from '@/routes/admin/logs';

type UserItem = {
    id: number;
    name: string;
    email: string;
    program: string | null;
    joinedAt: string | null;
};

type Props = {
    users: {
        data: UserItem[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    announcement: string;
};

export default function AdminUsers({ users, announcement }: Props) {
    return (
        <>
            <Head title="Admin · Users" />
            <div className="flex flex-1 flex-col gap-7 p-4 md:p-8">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">Administration</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight">User management</h1>
                        <p className="mt-2 text-muted-foreground">Create standard accounts and remove them when needed.</p>
                    </div>
                    <Link href={logsIndex()} className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium">
                        <ClipboardList className="size-4" /> Operational logs
                    </Link>
                </header>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                        <div className="mb-4 flex items-center gap-2"><Users className="size-5 text-blue-600" /><h2 className="text-lg font-semibold">Standard users</h2></div>
                        <div className="space-y-3">
                            {users.data.map((user) => (
                                <article key={user.id} className="grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold">{user.name}</p>
                                        <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                                        <p className="mt-1 text-xs text-muted-foreground">Joined {user.joinedAt || '—'}</p>
                                    </div>
                                    <Form {...destroy.form(user.id)}>
                                        <Button type="submit" size="sm" variant="destructive">Delete</Button>
                                    </Form>
                                </article>
                            ))}
                            {users.data.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No standard users yet.</p>}
                        </div>
                        <nav className="mt-5 flex flex-wrap gap-2" aria-label="User pages">
                            {users.links.map((link) => (
                                <Link key={link.label} href={link.url || '#'} className={`rounded-md border px-3 py-1.5 text-sm ${link.active ? 'border-blue-600 bg-blue-600 text-white' : 'border-border'}`}>
                                    {link.label.replace('&laquo;', '←').replace('&raquo;', '→')}
                                </Link>
                            ))}
                        </nav>
                    </section>

                    <aside className="space-y-6">
                        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                            <div className="mb-4 flex items-center gap-2"><UserPlus className="size-5 text-blue-600" /><h2 className="text-lg font-semibold">Create user</h2></div>
                            <Form {...store.form()} className="grid gap-3">
                                {({ errors, processing }) => (
                                    <>
                                        <Label htmlFor="new-user-name">Name</Label>
                                        <Input id="new-user-name" name="name" required maxLength={255} />
                                        {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                                        <Label htmlFor="new-user-email">Email</Label>
                                        <Input id="new-user-email" name="email" type="email" required />
                                        {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                                        <Label htmlFor="new-user-password">Temporary password</Label>
                                        <Input id="new-user-password" name="password" type="password" required />
                                        <Input name="password_confirmation" type="password" required placeholder="Confirm password" aria-label="Confirm password" />
                                        {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                                        <Button disabled={processing}>{processing ? 'Creating…' : 'Create standard user'}</Button>
                                    </>
                                )}
                            </Form>
                        </section>

                        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                            <div className="mb-4 flex items-center gap-2"><Settings2 className="size-5 text-blue-600" /><h2 className="text-lg font-semibold">Hub announcement</h2></div>
                            <Form {...updateSettings.form()} className="grid gap-3">
                                <Label htmlFor="announcement">Message shown in the app header</Label>
                                <textarea id="announcement" name="announcement" defaultValue={announcement} maxLength={300} rows={3} className="rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Share an update with everyone…" />
                                <Button variant="outline">Save announcement</Button>
                            </Form>
                            <p className="mt-3 text-xs text-muted-foreground">Content moderation is available directly in the Library and Threads pages.</p>
                        </section>
                    </aside>
                </div>
            </div>
        </>
    );
}
