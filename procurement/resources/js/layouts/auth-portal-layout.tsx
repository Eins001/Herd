import { MapPin } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import type { AuthLayoutProps } from '@/types';

export default function AuthPortalLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="min-h-svh bg-background md:grid md:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
            <aside className="relative hidden min-h-svh flex-col overflow-hidden bg-[#102747] p-8 text-white md:sticky md:top-0 md:flex md:h-svh md:p-10">
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: "url('/images/dssc-campus.png')",
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#0a2445]/90 via-[#0a2445]/75 to-[#541c35]/80" />
                <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 z-20 hidden h-full w-16 md:block lg:w-20"
                    viewBox="0 0 80 100"
                    preserveAspectRatio="none"
                >
                    <path
                        d="M80 0C40 22 40 78 80 100L80 0Z"
                        fill="oklch(0.98 0.012 248)"
                    />
                </svg>

                <div className="relative z-10 my-auto flex flex-col items-center px-4 text-center lg:px-6">
                    <AppLogoIcon className="mb-6 size-24 border-2 border-white/70 bg-white shadow-xl" />
                    <p className="text-xs font-semibold tracking-[0.24em] text-[#e2bd73] uppercase">
                        Official procurement portal
                    </p>
                    <h2 className="mt-4 text-4xl font-semibold tracking-tight">
                        ProcureWatch
                    </h2>
                    <p className="mt-2 text-lg text-white/80">
                        Procurement Monitoring System
                    </p>
                    <div className="mt-7 h-1 w-12 rounded-full bg-[#8c3550]" />
                    <p className="mt-6 max-w-md text-sm leading-6 text-white/75">
                        A secure workspace for authorized personnel to manage
                        procurement records and review transaction alerts.
                    </p>
                </div>

                <div className="relative z-10 flex items-center gap-2 border-t border-white/20 pt-5 text-xs text-white/70">
                    <MapPin className="size-4 text-[#e2bd73]" />
                    Davao del Sur State College
                </div>
            </aside>

            <main className="auth-portal-surface flex min-h-svh flex-col bg-background px-6 py-6 text-foreground sm:px-10 md:px-8 lg:px-14 lg:py-8">
                <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-4">
                    <div className="mb-6 flex flex-col items-center gap-3 md:hidden">
                        <AppLogoIcon className="size-14 border border-border bg-white shadow-sm" />
                        <span className="text-sm font-semibold tracking-wide">
                            ProcureWatch
                        </span>
                    </div>

                    <div className="mb-6 space-y-2">
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {title}
                        </h1>
                        <p className="text-sm leading-6 text-muted-foreground">
                            {description}
                        </p>
                    </div>

                    {children}
                </div>

                <footer className="border-t border-border pt-4 text-center text-xs text-muted-foreground">
                    Davao del Sur State College
                </footer>
            </main>
        </div>
    );
}
