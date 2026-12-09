import { Form, Head, Link } from '@inertiajs/react';
import { Bookmark, MessagesSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { download, unsave } from '@/routes/resources';
import { show } from '@/routes/threads';

type SavedLibraryProps = {
    resources: Array<{
        id: number;
        title: string;
        type: string;
        fileName: string | null;
        author: string;
    }>;
    threads: Array<{
        id: number;
        title: string;
        replies: number;
        createdAt: string | null;
    }>;
};

export default function SavedLibrary({ resources, threads }: SavedLibraryProps) {
    return (
        <>
            <Head title="Saved library" />
            <div className="flex flex-1 flex-col gap-8 p-4 md:p-8">
                <header>
                    <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">Your space</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight">Saved library</h1>
                    <p className="mt-2 text-muted-foreground">Your saved files and recent thread history.</p>
                </header>
                <section>
                    <div className="mb-4 flex items-center gap-2"><Bookmark className="size-5 text-blue-600" /><h2 className="text-xl font-semibold">Saved files</h2></div>
                    <div className="grid gap-3 md:grid-cols-2">
                        {resources.map((resource) => (
                            <article key={resource.id} className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
                                <div className="min-w-0">
                                    <h3 className="truncate font-semibold">{resource.title}</h3>
                                    <p className="mt-1 truncate text-sm text-muted-foreground">{resource.type} · {resource.fileName} · {resource.author}</p>
                                </div>
                                <div className="flex shrink-0 gap-2">
                                    <a href={download.url(resource.id)} className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white">Open</a>
                                    <Form {...unsave.form(resource.id)}><Button type="submit" size="sm" variant="outline">Unsave</Button></Form>
                                </div>
                            </article>
                        ))}
                        {resources.length === 0 && <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground md:col-span-2">Save files from the community library and they’ll be collected here.</p>}
                    </div>
                </section>
                <section>
                    <div className="mb-4 flex items-center gap-2"><MessagesSquare className="size-5 text-blue-600" /><h2 className="text-xl font-semibold">Your thread history</h2></div>
                    <div className="space-y-3">
                        {threads.map((thread) => (
                            <Link key={thread.id} href={show(thread.id)} className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 transition hover:border-blue-300">
                                <div>
                                    <h3 className="font-semibold">{thread.title}</h3>
                                    <p className="mt-1 text-sm text-muted-foreground">Posted {thread.createdAt || 'recently'} · {thread.replies} replies</p>
                                </div>
                                <span className="text-sm font-semibold text-blue-600">Visit →</span>
                            </Link>
                        ))}
                        {threads.length === 0 && <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">Your threads will appear here after you post in the forum.</p>}
                    </div>
                </section>
            </div>
        </>
    );
}
