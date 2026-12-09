import { Form, Head, usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { useState, type ChangeEvent } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';
import { send } from '@/routes/verification';

const profileFieldClasses = 'mt-1 block w-full';

type PageProps = {
    auth: Auth;
};

export default function Profile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage<PageProps>().props;
    const [avatarPreview, setAvatarPreview] = useState<string | null>(
        auth.user.avatar_url ?? auth.user.avatar ?? null,
    );
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [bannerPreview, setBannerPreview] = useState<string | null>(
        auth.user.banner_url ?? null,
    );
    const [bannerFile, setBannerFile] = useState<File | null>(null);

    const prepareImageFile = async (file: File): Promise<File> => {
        const objectUrl = URL.createObjectURL(file);

        try {
            const image = new Image();
            image.src = objectUrl;
            await new Promise<void>((resolve, reject) => {
                image.onload = () => resolve();
                image.onerror = () => reject(new Error('Unable to read image'));
            });

            const maxDimension = 1600;
            const scale = Math.min(
                1,
                maxDimension / Math.max(image.naturalWidth, image.naturalHeight),
            );
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
            canvas.getContext('2d')?.drawImage(
                image,
                0,
                0,
                canvas.width,
                canvas.height,
            );

            const maxUploadBytes = 1.5 * 1024 * 1024;
            let quality = 0.82;
            let blob = await new Promise<Blob | null>((resolve) =>
                canvas.toBlob(resolve, 'image/jpeg', quality),
            );

            while (blob && blob.size > maxUploadBytes && quality > 0.4) {
                quality -= 0.1;
                blob = await new Promise<Blob | null>((resolve) =>
                    canvas.toBlob(resolve, 'image/jpeg', quality),
                );
            }

            if (!blob) {
                return file;
            }

            return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.jpg`, {
                type: 'image/jpeg',
                lastModified: Date.now(),
            });
        } finally {
            URL.revokeObjectURL(objectUrl);
        }
    };

    const handleFilePreview = async (
        event: ChangeEvent<HTMLInputElement>,
        setPreview: (value: string | null) => void,
        setFile: (value: File | null) => void,
        fallback?: string | null,
    ) => {
        const file = event.target.files?.[0];

        if (!file) {
            setFile(null);
            setPreview(fallback ?? null);
            return;
        }

        const preparedFile = await prepareImageFile(file);
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(preparedFile);
        event.target.files = dataTransfer.files;
        setFile(preparedFile);
        setPreview(URL.createObjectURL(preparedFile));
    };

    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Profile"
                    description="Update your name and email address"
                />

                <div className="rounded-xl border border-dashed border-[var(--tech-grid-strong)] bg-[var(--tech-accent)]/5 p-4">
                    <div className="space-y-4">
                        <div className="relative overflow-hidden rounded-xl border border-border bg-card">
                            {bannerPreview ? (
                                <img
                                    src={bannerPreview}
                                    alt="Profile banner preview"
                                    className="h-32 w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-32 items-center justify-center bg-gradient-to-r from-[#173f3b] via-[#2e5e5e] to-[#d9e96d] text-sm font-medium text-white/80">
                                    No banner selected
                                </div>
                            )}

                            <label
                                htmlFor="banner"
                                className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--tech-ink)] px-3 py-1.5 text-xs font-semibold text-[var(--tech-canvas)] shadow-sm transition-opacity hover:opacity-90"
                            >
                                Change banner
                            </label>
                            <Input
                                id="banner"
                                form="profile-update-form"
                                className="hidden"
                                name="banner"
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                onChange={(event) =>
                                    handleFilePreview(
                                        event,
                                        setBannerPreview,
                                        setBannerFile,
                                        auth.user.banner_url ?? null,
                                    )
                                }
                            />
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="flex size-16 items-center justify-center overflow-hidden rounded-full border border-border bg-card shadow-sm">
                                    {avatarPreview ? (
                                        <img
                                            src={avatarPreview}
                                            alt="Profile photo preview"
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-foreground text-xs font-semibold uppercase tracking-[0.18em]">
                                            Photo
                                        </span>
                                    )}
                                </div>

                                <label
                                    htmlFor="avatar"
                                    className="absolute -bottom-1 -right-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-background bg-[var(--tech-accent)] text-[10px] font-bold text-[var(--tech-canvas)] shadow-sm"
                                    title="Change profile photo"
                                >
                                    +
                                </label>
                                <Input
                                    id="avatar"
                                    form="profile-update-form"
                                    className="hidden"
                                    name="avatar"
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                    onChange={(event) =>
                                        handleFilePreview(
                                            event,
                                            setAvatarPreview,
                                            setAvatarFile,
                                            auth.user.avatar_url ?? auth.user.avatar ?? null,
                                        )
                                    }
                                />
                            </div>

                            <div>
                                <p className="text-foreground text-sm font-semibold">
                                    {auth.user.name}
                                </p>
                                <p className="text-muted-foreground text-xs">
                                    {auth.user.program ?? 'Student profile'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <Form
                    {...ProfileController.update.form()}
                    id="profile-update-form"
                    encType="multipart/form-data"
                    transform={(data) => ({
                        ...data,
                        avatar: avatarFile,
                        banner: bannerFile,
                    })}
                    options={{
                        preserveScroll: true,
                    }}
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>

                                <Input
                                    id="name"
                                    className={profileFieldClasses}
                                    defaultValue={auth.user.name}
                                    name="name"
                                    required
                                    autoComplete="name"
                                    placeholder="Full name"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.name}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>

                                <Input
                                    id="email"
                                    type="email"
                                    className={profileFieldClasses}
                                    defaultValue={auth.user.email}
                                    name="email"
                                    required
                                    autoComplete="username"
                                    placeholder="Email address"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.email}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="bio">Bio</Label>
                                <textarea
                                    id="bio"
                                    className="mt-1 block min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    defaultValue={String(auth.user.bio ?? '')}
                                    name="bio"
                                    placeholder="Tell people a little about yourself"
                                />
                                <InputError className="mt-2" message={errors.bio} />
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="program">Program</Label>
                                    <Input
                                        id="program"
                                        className={profileFieldClasses}
                                        defaultValue={String(auth.user.program ?? '')}
                                        name="program"
                                        placeholder="Computer Science"
                                    />
                                    <InputError
                                        className="mt-2"
                                        message={errors.program}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="pronouns">Pronouns</Label>
                                    <Input
                                        id="pronouns"
                                        className={profileFieldClasses}
                                        defaultValue={String(auth.user.pronouns ?? '')}
                                        name="pronouns"
                                        placeholder="she/her"
                                    />
                                    <InputError
                                        className="mt-2"
                                        message={errors.pronouns}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="interests">Interests</Label>
                                <Input
                                    id="interests"
                                    className={profileFieldClasses}
                                    defaultValue={String(auth.user.interests ?? '')}
                                    name="interests"
                                    placeholder="UX research, mentoring, AI for learning"
                                />
                                <InputError
                                    className="mt-2"
                                    message={errors.interests}
                                />
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="location">Location</Label>
                                    <Input
                                        id="location"
                                        className={profileFieldClasses}
                                        defaultValue={String(auth.user.location ?? '')}
                                        name="location"
                                        placeholder="Seattle, WA"
                                    />
                                    <InputError
                                        className="mt-2"
                                        message={errors.location}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="availability">
                                        Availability
                                    </Label>
                                    <Input
                                        id="availability"
                                        className={profileFieldClasses}
                                        defaultValue={String(auth.user.availability ?? '')}
                                        name="availability"
                                        placeholder="Available evenings"
                                    />
                                    <InputError
                                        className="mt-2"
                                        message={errors.availability}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="grid gap-2">
                                    <InputError
                                        className="mt-2"
                                        message={errors.avatar}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <InputError
                                        className="mt-2"
                                        message={errors.banner}
                                    />
                                </div>
                            </div>

                            {mustVerifyEmail &&
                                auth.user.email_verified_at === null && (
                                    <div>
                                        <p className="text-muted-foreground -mt-4 text-sm">
                                            Your email address is unverified.{' '}
                                            <Link
                                                href={send()}
                                                as="button"
                                                className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                            >
                                                Click here to re-send the
                                                verification email.
                                            </Link>
                                        </p>

                                        {status ===
                                            'verification-link-sent' && (
                                            <div className="mt-2 text-sm font-medium text-green-600">
                                                A new verification link has been
                                                sent to your email address.
                                            </div>
                                        )}
                                    </div>
                                )}

                            <div className="flex items-center gap-4">
                                <Button
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    Save
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>

            <DeleteUser />
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};
