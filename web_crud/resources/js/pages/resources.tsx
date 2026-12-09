import { Form, Head, usePoll } from '@inertiajs/react';
import { useState } from 'react';
import { Download, FileImage, FileText, Heart, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { destroy, download, save, store, unsave } from '@/routes/resources';

type ResourceItem = {
    id: number;
    title: string;
    type: string;
    description: string | null;
    fileName: string | null;
    isImage: boolean;
    author: string;
    isSaved: boolean;
    canEdit: boolean;
};

export default function ResourcesPage({ resources }: { resources: ResourceItem[] }) {
    usePoll(10000, { only: ['resources'] }, { mode: 'rest' });
    const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);

    return (
        <>
            <Head title="Library" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">Student Hub</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight">Community library</h1>
                        <p className="mt-2 text-muted-foreground">Discover and share useful class files, notes, and images.</p>
                    </div>
                    <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-blue-600 text-white hover:bg-blue-700">
                                <Upload className="size-4" /> Share a file
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                            <DialogHeader>
                                <DialogTitle>Share a library item</DialogTitle>
                                <DialogDescription>
                                    Share a class file, study notes, or an image (up to 20 MB).
                                </DialogDescription>
                            </DialogHeader>
                            <Form
                                {...store.form()}
                                encType="multipart/form-data"
                                resetOnSuccess
                                onSuccess={() => setIsShareDialogOpen(false)}
                                className="grid gap-4"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label htmlFor="resource-title">Title</Label>
                                            <Input id="resource-title" name="title" maxLength={255} required placeholder="Week 4 lecture notes" />
                                            {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="resource-type">Category</Label>
                                            <select id="resource-type" name="type" required defaultValue="Study guide" className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                                                <option>Study guide</option>
                                                <option>Notes</option>
                                                <option>Assignment</option>
                                                <option>Image</option>
                                                <option>Other</option>
                                            </select>
                                            {errors.type && <p className="text-sm text-destructive">{errors.type}</p>}
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="resource-description">Description</Label>
                                            <textarea id="resource-description" name="description" maxLength={2000} rows={3} className="rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="What will classmates find useful?" />
                                            {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="resource-file">File</Label>
                                            <Input id="resource-file" name="file" type="file" required accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp" />
                                            {errors.file && <p className="text-sm text-destructive">{errors.file}</p>}
                                        </div>
                                        <DialogFooter>
                                            <DialogClose asChild>
                                                <Button type="button" variant="outline">Cancel</Button>
                                            </DialogClose>
                                            <Button type="submit" disabled={processing}>
                                                {processing ? 'Uploading…' : 'Upload to library'}
                                            </Button>
                                        </DialogFooter>
                                    </>
                                )}
                            </Form>
                        </DialogContent>
                    </Dialog>
                </header>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {resources.map((resource) => (
                        <article key={resource.id} className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    {resource.isImage ? <FileImage className="size-5" /> : <FileText className="size-5" />}
                                </div>
                                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{resource.type}</span>
                            </div>
                            <h2 className="mt-4 text-lg font-semibold">{resource.title}</h2>
                            <p className="mt-2 min-h-10 text-sm leading-5 text-muted-foreground">{resource.description || resource.fileName}</p>
                            <p className="mt-3 truncate text-xs text-muted-foreground">{resource.fileName} · shared by {resource.author}</p>
                            <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                                <a href={download.url(resource.id)} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                                    <Download className="size-4" /> Download
                                </a>
                                <Form {...(resource.isSaved ? unsave.form(resource.id) : save.form(resource.id))}>
                                    <Button type="submit" variant="outline" size="sm" aria-label={resource.isSaved ? 'Remove from saved library' : 'Save to library'}>
                                        <Heart className={`mr-2 size-4 ${resource.isSaved ? 'fill-current text-rose-500' : ''}`} />
                                        {resource.isSaved ? 'Saved' : 'Save'}
                                    </Button>
                                </Form>
                                {resource.canEdit && (
                                    <Form {...destroy.form(resource.id)}>
                                        <Button type="submit" variant="ghost" size="sm">Remove</Button>
                                    </Form>
                                )}
                            </div>
                        </article>
                    ))}
                    {resources.length === 0 && (
                        <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground sm:col-span-2 xl:col-span-3">
                            No files have been shared yet. Use “Share a file” to add the first one.
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
