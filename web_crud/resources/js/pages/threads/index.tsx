import { Form, Head, Link, usePoll } from '@inertiajs/react';
import { Download, FileImage, FileText, MessagesSquare, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { destroy, index as threadsIndex, show, store } from '@/routes/threads';

type Thread = {
    id: number;
    title: string;
    body: string;
    author: string;
    replies: number;
    lastActivity: string | null;
    canEdit: boolean;
    canModerate: boolean;
    attachment: { name: string; isImage: boolean; url: string } | null;
};

type ThreadPageProps = {
    threads: {
        data: Thread[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
};

export default function ThreadsIndex({ threads }: ThreadPageProps) {
    usePoll(5000, { only: ['threads'] }, { mode: 'rest' });

    return (
        <>
            <Head title="Threads" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <header>
                    <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">Community forum</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight">Threads</h1>
                    <p className="mt-2 text-muted-foreground">Ask questions, share ideas, and learn together.</p>
                </header>

                <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="space-y-3">
                        {threads.data.map((thread) => (
                            <article key={thread.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <Link href={show(thread.id)} className="text-lg font-semibold hover:text-blue-600">{thread.title}</Link>
                                        <p className="mt-1 text-xs text-muted-foreground">Posted by {thread.author} · {thread.lastActivity || 'recently'}</p>
                                    </div>
                                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                                        <MessagesSquare className="size-3.5" /> {thread.replies}
                                    </span>
                                </div>
                                <p className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{thread.body}</p>
                                {thread.attachment && (
                                    <a href={thread.attachment.url} className="mt-3 inline-flex max-w-full items-center gap-2 text-sm font-medium text-blue-700 hover:underline">
                                        {thread.attachment.isImage ? <FileImage className="size-4 shrink-0" /> : <FileText className="size-4 shrink-0" />}
                                        <span className="truncate">{thread.attachment.name}</span>
                                        {!thread.attachment.isImage && <Download className="size-4 shrink-0" />}
                                    </a>
                                )}
                                <div className="mt-4 flex items-center justify-between">
                                    <Link href={show(thread.id)} className="text-sm font-semibold text-blue-600">Join conversation →</Link>
                                    {(thread.canEdit || thread.canModerate) && (
                                        <Form {...destroy.form(thread.id)}>
                                            <Button type="submit" variant="ghost" size="sm">{thread.canModerate && !thread.canEdit ? 'Moderate: remove' : 'Delete'}</Button>
                                        </Form>
                                    )}
                                </div>
                            </article>
                        ))}
                        {threads.data.length === 0 && <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">No threads yet. Start a conversation.</p>}
                        <nav className="flex flex-wrap gap-2" aria-label="Thread pages">
                            {threads.links.map((link) => (
                                <Link key={link.label} href={link.url || '#'} preserveScroll className={`rounded-md border px-3 py-1.5 text-sm ${link.active ? 'border-blue-600 bg-blue-600 text-white' : 'border-border'}`}>
                                    {link.label.replace('&laquo;', '←').replace('&raquo;', '→')}
                                </Link>
                            ))}
                        </nav>
                    </div>

                    <aside id="start-thread" className="h-fit rounded-2xl border border-border bg-card p-5 shadow-sm xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto">
                        <div className="flex items-center gap-2">
                            <Send className="size-5 text-blue-600" />
                            <h2 className="text-lg font-semibold">Start a thread</h2>
                        </div>
                        <Form {...store.form()} encType="multipart/form-data" className="mt-5 grid gap-4">
                            {({ errors, processing }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="thread-title">Title</Label>
                                        <Input id="thread-title" name="title" required maxLength={180} placeholder="What are you working on?" />
                                        {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="thread-body">Message <span className="font-normal text-muted-foreground">(optional if attaching a file)</span></Label>
                                        <textarea id="thread-body" name="body" maxLength={5000} rows={5} className="rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Add context or ask the community…" />
                                        {errors.body && <p className="text-sm text-destructive">{errors.body}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="thread-file">Attach an image or file (optional, up to 20 MB)</Label>
                                        <input
                                            id="thread-file"
                                            name="file"
                                            type="file"
                                            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp"
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:font-medium file:text-blue-700"
                                        />
                                        {errors.file && <p className="text-sm text-destructive">{errors.file}</p>}
                                    </div>
                                    <Button disabled={processing}>{processing ? 'Posting…' : 'Post thread'}</Button>
                                </>
                            )}
                        </Form>
                    </aside>
                </section>
            </div>
        </>
    );
}
