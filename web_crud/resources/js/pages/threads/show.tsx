import { Form, Head, Link, usePoll } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { ArrowLeft, Download, FileImage, FileText, Plus, Send, Smile, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { destroy, index as threadsIndex } from '@/routes/threads';
import { destroy as destroyReply, store as storeReply } from '@/routes/threads/replies';

type Thread = {
    id: number;
    title: string;
    body: string;
    author: string;
    createdAt: string | null;
    canEdit: boolean;
    canModerate: boolean;
    attachment: { name: string; isImage: boolean; url: string } | null;
    replies: Array<{
        id: number;
        body: string;
        author: string;
        createdAt: string | null;
        attachment: { name: string; isImage: boolean; url: string } | null;
        canDelete: boolean;
    }>;
};

const messageEmojis = ['😀', '😂', '🥰', '😍', '🤔', '😭', '😎', '👍', '👏', '🙏', '🎉', '❤️'];

export default function ThreadShow({ thread }: { thread: Thread }) {
    usePoll(5000, { only: ['thread'] }, { mode: 'rest' });
    const attachmentInput = useRef<HTMLInputElement>(null);
    const replyInput = useRef<HTMLInputElement>(null);
    const [selectedAttachmentName, setSelectedAttachmentName] = useState<string | null>(null);
    const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);

    return (
        <>
            <Head title={thread.title} />
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 md:p-8">
                <Link href={threadsIndex()} className="inline-flex items-center gap-2 text-sm font-medium text-blue-600"><ArrowLeft className="size-4" /> Back to threads</Link>
                <article className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                    <p className="text-xs text-muted-foreground">Posted by {thread.author} · {thread.createdAt || 'recently'}</p>
                    <h1 className="mt-2 text-3xl font-bold tracking-tight">{thread.title}</h1>
                    <p className="mt-5 whitespace-pre-wrap text-sm leading-7">{thread.body}</p>
                    {thread.attachment && <AttachmentPreview attachment={thread.attachment} />}
                    {(thread.canEdit || thread.canModerate) && (
                        <Form {...destroy.form(thread.id)} className="mt-5">
                            <Button variant="destructive" size="sm">{thread.canModerate && !thread.canEdit ? 'Remove thread' : 'Delete thread'}</Button>
                        </Form>
                    )}
                </article>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold">Replies ({thread.replies.length})</h2>
                    {thread.replies.map((reply) => (
                        <article key={reply.id} className="rounded-xl border border-border bg-card p-5">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm font-semibold">{reply.author}</p>
                                    <p className="mt-1 text-xs text-muted-foreground">{reply.createdAt || 'recently'}</p>
                                </div>
                                {reply.canDelete && (
                                    <Form {...destroyReply.form([thread.id, reply.id])}>
                                        <Button type="submit" variant="ghost" size="sm">Remove</Button>
                                    </Form>
                                )}
                            </div>
                            <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{reply.body}</p>
                            {reply.attachment && <AttachmentPreview attachment={reply.attachment} />}
                        </article>
                    ))}
                    {thread.replies.length === 0 && <p className="text-sm text-muted-foreground">Be the first to reply.</p>}
                </section>

                <section className="sticky bottom-0 z-10 -mx-4 border-t border-border bg-card/95 px-3 py-2 shadow-[0_-8px_24px_-20px_rgba(15,23,42,0.5)] backdrop-blur-md md:-mx-8 md:px-5">
                    <Form
                        {...storeReply.form(thread.id)}
                        encType="multipart/form-data"
                        resetOnSuccess
                        onSuccess={() => {
                            setSelectedAttachmentName(null);
                            if (attachmentInput.current) {
                                attachmentInput.current.value = '';
                            }
                        }}
                        className="grid gap-1.5"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="relative flex min-h-11 items-center gap-2 rounded-full border border-border bg-muted/60 px-1.5 py-1 focus-within:border-blue-400">
                                    {isEmojiPickerOpen && (
                                        <div
                                            role="group"
                                            aria-label="Choose an emoji"
                                            className="absolute bottom-full left-0 mb-3 grid grid-cols-6 gap-1 rounded-xl border border-border bg-card p-2 shadow-lg"
                                        >
                                            {messageEmojis.map((emoji) => (
                                                <button
                                                    key={emoji}
                                                    type="button"
                                                    aria-label={`Insert ${emoji}`}
                                                    className="flex size-9 items-center justify-center rounded-lg text-xl hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                    onClick={() => {
                                                        const input = replyInput.current;
                                                        if (!input) {
                                                            return;
                                                        }

                                                        const start = input.selectionStart ?? input.value.length;
                                                        const end = input.selectionEnd ?? start;
                                                        input.setRangeText(emoji, start, end, 'end');
                                                        input.dispatchEvent(new Event('input', { bubbles: true }));
                                                        input.focus();
                                                        setIsEmojiPickerOpen(false);
                                                    }}
                                                >
                                                    {emoji}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    <label
                                        htmlFor="reply-file"
                                        aria-label="Attach an image or file"
                                        title="Attach an image or file"
                                        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-blue-600 focus-within:ring-2 focus-within:ring-ring"
                                    >
                                        <Plus className="size-5" />
                                    </label>
                                    <input
                                        ref={attachmentInput}
                                        id="reply-file"
                                        name="file"
                                        type="file"
                                        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp"
                                        className="sr-only"
                                        onChange={(event) => setSelectedAttachmentName(event.target.files?.[0]?.name ?? null)}
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Open emoji picker"
                                        aria-expanded={isEmojiPickerOpen}
                                        onClick={() => setIsEmojiPickerOpen((open) => !open)}
                                        className="size-8 shrink-0 rounded-full text-muted-foreground hover:text-blue-600"
                                    >
                                        <Smile className="size-5" />
                                    </Button>
                                    <label htmlFor="reply-body" className="sr-only">Reply or attach a file</label>
                                    <input
                                        ref={replyInput}
                                        id="reply-body"
                                        name="body"
                                        type="text"
                                        maxLength={3000}
                                        autoComplete="off"
                                        placeholder="Message this thread..."
                                        className="h-8 min-w-0 flex-1 border-0 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-0"
                                    />
                                    <Button
                                        type="submit"
                                        size="icon"
                                        disabled={processing}
                                        aria-label="Send reply"
                                        className="size-8 shrink-0 rounded-full bg-blue-600 text-white hover:bg-blue-700"
                                    >
                                        <Send className="size-4" />
                                    </Button>
                                </div>
                                {(selectedAttachmentName || errors.body || errors.file) && (
                                    <div className="flex min-h-5 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 text-xs">
                                        {selectedAttachmentName && (
                                            <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                                                <FileText className="size-3.5 shrink-0" />
                                                <span className="max-w-64 truncate">{selectedAttachmentName}</span>
                                                <button
                                                    type="button"
                                                    aria-label="Remove attachment"
                                                    className="rounded-full p-0.5 hover:bg-muted"
                                                    onClick={() => {
                                                        setSelectedAttachmentName(null);
                                                        if (attachmentInput.current) {
                                                            attachmentInput.current.value = '';
                                                        }
                                                    }}
                                                >
                                                    <X className="size-3.5" />
                                                </button>
                                            </span>
                                        )}
                                        <span className="text-destructive">{errors.body || errors.file}</span>
                                    </div>
                                )}
                            </>
                        )}
                    </Form>
                </section>
            </div>
        </>
    );
}

function AttachmentPreview({
    attachment,
}: {
    attachment: { name: string; isImage: boolean; url: string };
}) {
    return (
        <div className="mt-4 grid gap-2">
            {attachment.isImage && (
                <a href={attachment.url} target="_blank" rel="noreferrer" className="w-fit">
                    <img
                        src={attachment.url}
                        alt={attachment.name}
                        className="max-h-96 max-w-full rounded-xl border border-border object-contain"
                    />
                </a>
            )}
            <a
                href={attachment.url}
                className="inline-flex w-fit max-w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
                {attachment.isImage ? <FileImage className="size-4 shrink-0" /> : <FileText className="size-4 shrink-0" />}
                <span className="max-w-64 truncate">{attachment.name}</span>
                {!attachment.isImage && <Download className="size-4 shrink-0" />}
            </a>
        </div>
    );
}
