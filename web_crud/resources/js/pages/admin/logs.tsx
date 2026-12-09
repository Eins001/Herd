import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ClipboardList } from 'lucide-react';
import { index as usersIndex } from '@/routes/admin/users';

type Props = {
    logs: {
        data: Array<{
            id: number;
            action: string;
            target: string;
            actor: string;
            createdAt: string;
        }>;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
};

export default function AdminLogs({ logs }: Props) {
    return (
        <>
            <Head title="Operational logs" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <Link href={usersIndex()} className="inline-flex items-center gap-2 text-sm font-medium text-blue-600"><ArrowLeft className="size-4" /> Admin users</Link>
                <header className="flex items-center gap-3">
                    <ClipboardList className="size-7 text-blue-600" />
                    <div><h1 className="text-3xl font-bold tracking-tight">Operational logs</h1><p className="mt-1 text-sm text-muted-foreground">Recorded administrative changes.</p></div>
                </header>
                <section className="overflow-hidden rounded-2xl border border-border bg-card">
                    <div className="divide-y divide-border">
                        {logs.data.map((log) => (
                            <article key={log.id} className="grid gap-2 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
                                <div><p className="font-medium">{log.action}</p><p className="text-sm text-muted-foreground">{log.target}</p></div>
                                <p className="text-sm text-muted-foreground">By {log.actor}</p>
                                <time className="text-xs text-muted-foreground">{log.createdAt}</time>
                            </article>
                        ))}
                        {logs.data.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">Administrative activity will appear here.</p>}
                    </div>
                </section>
                <nav className="flex flex-wrap gap-2" aria-label="Log pages">
                    {logs.links.map((link) => (
                        <Link key={link.label} href={link.url || '#'} className={`rounded-md border px-3 py-1.5 text-sm ${link.active ? 'border-blue-600 bg-blue-600 text-white' : 'border-border'}`}>
                            {link.label.replace('&laquo;', '←').replace('&raquo;', '→')}
                        </Link>
                    ))}
                </nav>
            </div>
        </>
    );
}
