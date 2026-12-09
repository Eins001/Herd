export type User = {
    id: number;
    name: string;
    email: string;
    role: 'student' | 'admin' | 'super_admin';
    bio?: string | null;
    program?: string | null;
    interests?: string | null;
    location?: string | null;
    availability?: string | null;
    pronouns?: string | null;
    avatar_url?: string | null;
    banner_url?: string | null;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    last_seen_at?: string | null;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
