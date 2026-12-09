import { Form, Head } from '@inertiajs/react';
import { Chrome } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Log in" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="email" className="text-slate-600">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="Email Address"
                                    className="h-12 rounded-xl border-blue-100 bg-white"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password" className="text-slate-600">Password</Label>
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Password"
                                    className="h-12 rounded-xl border-blue-100 bg-white"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Checkbox id="remember" name="remember" tabIndex={3} />
                                    <Label htmlFor="remember" className="text-slate-600">Remember me</Label>
                                </div>
                                {canResetPassword && (
                                    <TextLink href={request()} className="text-sm text-blue-600">
                                        Forgot password?
                                    </TextLink>
                                )}
                            </div>

                            <Button
                                type="submit"
                                className="h-12 w-full rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Log In <span aria-hidden="true">→</span>
                            </Button>
                        </div>

                        <div className="relative flex items-center gap-3 text-xs text-slate-400">
                            <span className="h-px flex-1 bg-blue-100" />OR<span className="h-px flex-1 bg-blue-100" />
                        </div>
                        <a
                            href="/auth/google"
                            className="flex h-12 items-center justify-center gap-3 rounded-xl border border-blue-100 bg-white text-sm font-medium text-slate-700 transition hover:bg-blue-50"
                        >
                            <Chrome className="size-4" />
                            Continue with Google
                        </a>

                        <div className="text-center text-sm text-slate-500">
                            Don’t have an account?{' '}
                            <TextLink href={register()} tabIndex={5}>
                                <span className="text-blue-600">Sign Up</span>
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Log in to your account',
    description: 'Enter your email and password below to log in',
};
