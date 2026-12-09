import { Link } from '@inertiajs/react';
import { GraduationCap } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-[#f0f7ff] p-4 text-[#142444] sm:p-8">
            <div className="absolute -top-40 -left-32 size-[34rem] rounded-full bg-blue-200/70" />
            <div className="absolute -right-36 -bottom-48 size-[34rem] rounded-full bg-blue-200/70" />
            <div className="absolute -top-32 -left-24 size-[36rem] rounded-full border border-blue-300/60" />

            <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-2xl border border-white/80 bg-white/60 shadow-xl shadow-blue-950/5 backdrop-blur-sm lg:min-h-[680px] lg:grid-cols-[1fr_1fr]">
                <section className="hidden flex-col items-center justify-center p-10 text-center lg:flex">
                    <Link
                        href={home()}
                        className="flex flex-col items-center"
                    >
                        <img src="/student-hub-logo.png" alt="" className="mb-4 size-20 object-contain" />
                        <span className="text-5xl font-bold tracking-tight">
                            Student <span className="text-blue-600">Hub</span>
                        </span>
                    </Link>
                    <p className="mt-3 text-lg tracking-[0.2em] text-slate-500">Learn <span className="px-2 text-blue-500">·</span> Connect <span className="px-2 text-blue-500">·</span> Grow</p>
                    <p className="mt-10 max-w-sm text-base leading-7 text-slate-500">
                        Your all-in-one platform for classes, resources, and a smarter study journey.
                    </p>
                </section>

                <section className="flex items-center justify-center p-3 sm:p-8 lg:p-10">
                    <div className="flex w-full max-w-md flex-col gap-7 rounded-2xl bg-white/90 p-6 shadow-sm sm:p-10">
                        <div className="flex flex-col items-center gap-4 lg:hidden">
                        <Link
                            href={home()}
                            className="flex items-center gap-2 font-medium"
                        >
                            <img src="/student-hub-logo.png" alt="" className="size-10 object-contain" />
                            <span className="text-lg font-semibold">Student Hub</span>
                        </Link>
                        </div>

                        <div className="space-y-2 text-center lg:text-left">
                            <div className="flex items-center justify-center gap-2 lg:justify-start">
                                <GraduationCap className="size-7 text-blue-600" />
                                <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                            </div>
                            <p className="text-sm leading-6 text-slate-500">{description}</p>
                        </div>

                        {children}
                    </div>
                </section>
            </div>
        </main>
    );
}
