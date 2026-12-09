import { Form, Head, Link, usePoll } from '@inertiajs/react';
import { useRef, useState } from 'react';
import {
    FileText,
    MessageCircle,
    Plus,
    Send,
    Smile,
    UserRound,
    Users,
    X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { index as peersIndex, store } from '@/routes/peers';
import { store as storeMessage } from '@/routes/peers/messages';

type Activity = 'online' | 'idle' | 'offline';

type PeerItem = {
    id: number;
    userId: number;
    name: string;
    avatarUrl?: string | null;
    skill: string;
    availability: string;
    status: string;
    activity: Activity;
};

type SuggestedPeer = {
    id: number;
    name: string;
    avatarUrl?: string | null;
    skill: string;
    availability: string;
    activity: Activity;
};

type Props = {
    peers: PeerItem[];
    suggestions: SuggestedPeer[];
    chat: {
        peer: {
            id: number;
            name: string;
            avatarUrl?: string | null;
            activity: Activity;
        };
        messages: Array<{
            id: number;
            body: string;
            isMine: boolean;
            senderName?: string | null;
            createdAt?: string | null;
            attachment: {
                name: string;
                isImage: boolean;
                url: string;
            } | null;
        }>;
    } | null;
};

const activityStyles: Record<Activity, string> = {
    online: 'bg-emerald-500',
    idle: 'bg-amber-400',
    offline: 'bg-slate-300',
};

const messageEmojis = [
    '😀',
    '😂',
    '🥰',
    '😍',
    '🤔',
    '😭',
    '😎',
    '👍',
    '👏',
    '🙏',
    '🎉',
    '❤️',
];

function ActivityDot({ status }: { status: Activity }) {
    return (
        <span
            className={`inline-block size-2.5 rounded-full ring-2 ring-white ${activityStyles[status]}`}
            title={status}
        />
    );
}

export default function PeersPage({ peers, suggestions, chat }: Props) {
    const messageInput = useRef<HTMLInputElement>(null);
    const attachmentInput = useRef<HTMLInputElement>(null);
    const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
    const [selectedAttachmentName, setSelectedAttachmentName] = useState<
        string | null
    >(null);

    usePoll(3000, { only: ['peers', 'suggestions', 'chat'] }, { mode: 'rest' });

    return (
        <>
            <Head title="Messages" />
            <div className="flex h-[calc(100dvh-6rem)] min-h-0 flex-none flex-col overflow-hidden p-3 md:p-6">
                <header className="mb-4 flex shrink-0 items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                        <MessageCircle className="size-5" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Messages
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            Connect and chat with your peers.
                        </p>
                    </div>
                </header>

                <section className="border-border bg-card grid min-h-0 flex-1 grid-rows-[minmax(9rem,0.4fr)_minmax(0,0.6fr)] overflow-hidden rounded-2xl border shadow-sm lg:grid-cols-[320px_minmax(0,1fr)] lg:grid-rows-1">
                    <aside className="border-border flex min-h-0 flex-col border-b lg:border-r lg:border-b-0">
                        <div className="border-border bg-card sticky top-0 z-10 shrink-0 border-b p-4">
                            <h2 className="flex items-center gap-2 font-semibold">
                                <Users className="size-4 text-blue-600" /> Chats
                            </h2>
                        </div>
                        <div className="min-h-0 flex-1 overflow-y-auto">
                            {peers.map((peer) => (
                                <Link
                                    key={peer.id}
                                    href={peersIndex({
                                        query: { chat: peer.userId },
                                    })}
                                    className={`border-border/70 hover:bg-muted/70 flex items-center gap-3 border-b p-4 transition ${chat?.peer.id === peer.userId ? 'bg-blue-50' : ''}`}
                                >
                                    <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-blue-700">
                                        {peer.avatarUrl ? (
                                            <img
                                                src={peer.avatarUrl}
                                                alt=""
                                                className="size-full object-cover"
                                            />
                                        ) : (
                                            <UserRound className="size-5" />
                                        )}
                                        <span className="absolute right-0 bottom-0">
                                            <ActivityDot
                                                status={peer.activity}
                                            />
                                        </span>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="truncate font-semibold">
                                                {peer.name}
                                            </p>
                                            <span className="text-muted-foreground text-[11px] capitalize">
                                                {peer.activity}
                                            </span>
                                        </div>
                                        <p className="text-muted-foreground truncate text-sm">
                                            {peer.skill}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                            {peers.length === 0 && (
                                <p className="text-muted-foreground p-5 text-sm">
                                    Connect with someone below to start
                                    chatting.
                                </p>
                            )}
                        </div>
                        {suggestions.length > 0 && (
                            <div className="border-border max-h-64 overflow-y-auto border-t">
                                <p className="text-muted-foreground px-4 pt-4 text-xs font-semibold tracking-wider uppercase">
                                    People to connect with
                                </p>
                                {suggestions.map((person) => (
                                    <div
                                        key={person.id}
                                        className="flex items-center gap-3 px-4 py-3"
                                    >
                                        <div className="bg-muted relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full">
                                            {person.avatarUrl ? (
                                                <img
                                                    src={person.avatarUrl}
                                                    alt=""
                                                    className="size-full object-cover"
                                                />
                                            ) : (
                                                <UserRound className="size-4" />
                                            )}
                                            <span className="absolute right-0 bottom-0">
                                                <ActivityDot
                                                    status={person.activity}
                                                />
                                            </span>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">
                                                {person.name}
                                            </p>
                                            <p className="text-muted-foreground truncate text-xs">
                                                {person.skill}
                                            </p>
                                        </div>
                                        <Form {...store.form()}>
                                            <input
                                                type="hidden"
                                                name="connected_user_id"
                                                value={person.id}
                                            />
                                            <input
                                                type="hidden"
                                                name="skill"
                                                value={person.skill}
                                            />
                                            <input
                                                type="hidden"
                                                name="availability"
                                                value={person.availability}
                                            />
                                            <Button
                                                type="submit"
                                                size="sm"
                                                variant="outline"
                                            >
                                                Connect
                                            </Button>
                                        </Form>
                                    </div>
                                ))}
                            </div>
                        )}
                    </aside>

                    <div className="flex min-h-0 flex-col overflow-hidden">
                        {chat ? (
                            <>
                                <header className="border-border bg-card/95 sticky top-0 z-10 flex shrink-0 items-center gap-3 border-b p-4 backdrop-blur">
                                    <div className="relative flex size-10 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-blue-700">
                                        {chat.peer.avatarUrl ? (
                                            <img
                                                src={chat.peer.avatarUrl}
                                                alt=""
                                                className="size-full object-cover"
                                            />
                                        ) : (
                                            <UserRound className="size-5" />
                                        )}
                                        <span className="absolute right-0 bottom-0">
                                            <ActivityDot
                                                status={chat.peer.activity}
                                            />
                                        </span>
                                    </div>
                                    <div>
                                        <h2 className="font-semibold">
                                            {chat.peer.name}
                                        </h2>
                                        <p className="text-muted-foreground text-xs capitalize">
                                            {chat.peer.activity}
                                        </p>
                                    </div>
                                </header>
                                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-slate-50/60 p-4 md:p-6">
                                    {chat.messages.length === 0 ? (
                                        <div className="m-auto text-center">
                                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                                                <MessageCircle className="size-5" />
                                            </div>
                                            <p className="mt-3 font-medium">
                                                Say hello to {chat.peer.name}
                                            </p>
                                            <p className="text-muted-foreground mt-1 text-sm">
                                                Your conversation starts here.
                                            </p>
                                        </div>
                                    ) : (
                                        chat.messages.map((message) => (
                                            <div
                                                key={message.id}
                                                className={`flex ${message.isMine ? 'justify-end' : 'justify-start'}`}
                                            >
                                                <div
                                                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-6 ${message.isMine ? 'rounded-br-sm bg-blue-600 text-white' : 'rounded-bl-sm bg-white shadow-sm'}`}
                                                >
                                                    {message.body && (
                                                        <p className="whitespace-pre-wrap">
                                                            {message.body}
                                                        </p>
                                                    )}
                                                    {message.attachment && (
                                                        <div
                                                            className={
                                                                message.body
                                                                    ? 'mt-2'
                                                                    : ''
                                                            }
                                                        >
                                                            {message.attachment
                                                                .isImage ? (
                                                                <a
                                                                    href={
                                                                        message
                                                                            .attachment
                                                                            .url
                                                                    }
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                >
                                                                    <img
                                                                        src={
                                                                            message
                                                                                .attachment
                                                                                .url
                                                                        }
                                                                        alt={
                                                                            message
                                                                                .attachment
                                                                                .name
                                                                        }
                                                                        className="max-h-64 max-w-full rounded-lg object-contain"
                                                                    />
                                                                </a>
                                                            ) : (
                                                                <a
                                                                    href={
                                                                        message
                                                                            .attachment
                                                                            .url
                                                                    }
                                                                    className={`flex max-w-64 items-center gap-2 rounded-lg p-2 text-sm underline underline-offset-2 ${message.isMine ? 'bg-blue-700/60 text-white' : 'bg-muted text-foreground'}`}
                                                                >
                                                                    <FileText className="size-4 shrink-0" />
                                                                    <span className="truncate">
                                                                        {
                                                                            message
                                                                                .attachment
                                                                                .name
                                                                        }
                                                                    </span>
                                                                </a>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                <Form
                                    {...storeMessage.form()}
                                    encType="multipart/form-data"
                                    resetOnSuccess
                                    onSuccess={() => {
                                        setIsEmojiPickerOpen(false);
                                        setSelectedAttachmentName(null);
                                        if (attachmentInput.current) {
                                            attachmentInput.current.value = '';
                                        }
                                    }}
                                    className="border-border bg-card/95 sticky bottom-0 z-10 grid shrink-0 gap-1.5 border-t p-4 backdrop-blur"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            <input
                                                type="hidden"
                                                name="peer_id"
                                                value={chat.peer.id}
                                            />
                                            <div className="flex min-w-0 items-center gap-2">
                                                <div className="relative flex min-w-0 flex-1 items-center gap-1">
                                                    {isEmojiPickerOpen && (
                                                        <div
                                                            role="group"
                                                            aria-label="Choose an emoji"
                                                            className="border-border bg-card absolute bottom-full left-0 mb-3 grid grid-cols-6 gap-1 rounded-xl border p-2 shadow-lg"
                                                        >
                                                            {messageEmojis.map(
                                                                (emoji) => (
                                                                    <button
                                                                        key={
                                                                            emoji
                                                                        }
                                                                        type="button"
                                                                        aria-label={`Insert ${emoji}`}
                                                                        className="hover:bg-muted focus-visible:ring-ring flex size-9 items-center justify-center rounded-lg text-xl focus-visible:ring-2 focus-visible:outline-none"
                                                                        onClick={() => {
                                                                            const input =
                                                                                messageInput.current;
                                                                            if (
                                                                                !input
                                                                            ) {
                                                                                return;
                                                                            }

                                                                            const start =
                                                                                input.selectionStart ??
                                                                                input
                                                                                    .value
                                                                                    .length;
                                                                            const end =
                                                                                input.selectionEnd ??
                                                                                start;
                                                                            input.setRangeText(
                                                                                emoji,
                                                                                start,
                                                                                end,
                                                                                'end',
                                                                            );
                                                                            input.dispatchEvent(
                                                                                new Event(
                                                                                    'input',
                                                                                    {
                                                                                        bubbles: true,
                                                                                    },
                                                                                ),
                                                                            );
                                                                            input.focus();
                                                                            setIsEmojiPickerOpen(
                                                                                false,
                                                                            );
                                                                        }}
                                                                    >
                                                                        {emoji}
                                                                    </button>
                                                                ),
                                                            )}
                                                        </div>
                                                    )}
                                                    <label
                                                        htmlFor="peer-message-file"
                                                        aria-label="Attach an image or file"
                                                        title="Attach an image or file"
                                                        className="text-muted-foreground hover:bg-muted focus-within:ring-ring flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-within:ring-2 hover:text-blue-600"
                                                    >
                                                        <Plus className="size-5" />
                                                    </label>
                                                    <input
                                                        ref={attachmentInput}
                                                        id="peer-message-file"
                                                        name="file"
                                                        type="file"
                                                        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp"
                                                        className="sr-only"
                                                        onChange={(event) =>
                                                            setSelectedAttachmentName(
                                                                event.target
                                                                    .files?.[0]
                                                                    ?.name ??
                                                                    null,
                                                            )
                                                        }
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label="Open emoji picker"
                                                        aria-expanded={
                                                            isEmojiPickerOpen
                                                        }
                                                        onClick={() =>
                                                            setIsEmojiPickerOpen(
                                                                (open) => !open,
                                                            )
                                                        }
                                                        className="text-muted-foreground size-9 shrink-0 hover:text-blue-600"
                                                    >
                                                        <Smile className="size-5" />
                                                    </Button>
                                                    <Input
                                                        ref={messageInput}
                                                        name="body"
                                                        placeholder={`Message ${chat.peer.name}`}
                                                        maxLength={2000}
                                                        autoComplete="off"
                                                        aria-label={`Message ${chat.peer.name}`}
                                                        aria-invalid={Boolean(
                                                            errors.body,
                                                        )}
                                                    />
                                                </div>
                                                <Button
                                                    type="submit"
                                                    size="sm"
                                                    aria-label="Send message"
                                                    disabled={processing}
                                                >
                                                    <Send className="size-4" />
                                                </Button>
                                            </div>
                                            {(selectedAttachmentName ||
                                                errors.body ||
                                                errors.file) && (
                                                <div className="flex min-h-5 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 text-xs">
                                                    {selectedAttachmentName && (
                                                        <span className="text-muted-foreground flex min-w-0 items-center gap-1.5">
                                                            <FileText className="size-3.5 shrink-0" />
                                                            <span className="max-w-64 truncate">
                                                                {
                                                                    selectedAttachmentName
                                                                }
                                                            </span>
                                                            <button
                                                                type="button"
                                                                aria-label="Remove attachment"
                                                                className="hover:bg-muted rounded-full p-0.5"
                                                                onClick={() => {
                                                                    setSelectedAttachmentName(
                                                                        null,
                                                                    );
                                                                    if (
                                                                        attachmentInput.current
                                                                    ) {
                                                                        attachmentInput.current.value =
                                                                            '';
                                                                    }
                                                                }}
                                                            >
                                                                <X className="size-3.5" />
                                                            </button>
                                                        </span>
                                                    )}
                                                    <span className="text-destructive">
                                                        {errors.body ||
                                                            errors.file}
                                                    </span>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </Form>
                            </>
                        ) : (
                            <div className="m-auto max-w-sm px-6 py-12 text-center">
                                <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                    <MessageCircle className="size-7" />
                                </div>
                                <h2 className="mt-4 text-xl font-semibold">
                                    Your messages
                                </h2>
                                <p className="text-muted-foreground mt-2 text-sm leading-6">
                                    Choose a conversation or connect with
                                    another student to start messaging.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}
