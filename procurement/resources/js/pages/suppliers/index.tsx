import { Head, useForm } from '@inertiajs/react';
import { Building2, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { index as suppliers } from '@/routes/suppliers';
import { store } from '@/routes/suppliers';

type Props = {
    suppliers: Array<{
        id: number;
        name: string;
        code: string;
        contact_person: string | null;
        email: string | null;
        phone: string | null;
        status: string;
        transactions_count: number;
    }>;
};

export default function SuppliersIndex({ suppliers }: Props) {
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        code: '',
        contact_person: '',
        email: '',
        phone: '',
        address: '',
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        post(store.url(), {
            onSuccess: () => {
                reset();
                setOpen(false);
            },
        });
    };

    return (
        <>
            <Head title="Suppliers" />
            <div className="flex flex-col gap-5 p-4 md:p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Vendor directory
                        </p>
                        <h1 className="text-2xl font-semibold">Suppliers</h1>
                    </div>
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="size-4" />
                                Add supplier
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add supplier</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={submit} className="grid gap-4">
                                {[
                                    ['name', 'Supplier name'],
                                    ['code', 'Supplier code'],
                                    ['contact_person', 'Contact person'],
                                    ['email', 'Email'],
                                    ['phone', 'Phone'],
                                ].map(([field, label]) => (
                                    <div key={field} className="grid gap-2">
                                        <Label htmlFor={field}>{label}</Label>
                                        <Input
                                            id={field}
                                            type={
                                                field === 'email'
                                                    ? 'email'
                                                    : 'text'
                                            }
                                            value={
                                                data[field as keyof typeof data]
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    field as keyof typeof data,
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        {errors[
                                            field as keyof typeof errors
                                        ] && (
                                            <p className="text-xs text-destructive">
                                                {
                                                    errors[
                                                        field as keyof typeof errors
                                                    ]
                                                }
                                            </p>
                                        )}
                                    </div>
                                ))}
                                <div className="grid gap-2">
                                    <Label htmlFor="address">Address</Label>
                                    <Input
                                        id="address"
                                        value={data.address}
                                        onChange={(e) =>
                                            setData('address', e.target.value)
                                        }
                                    />
                                </div>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving...' : 'Save supplier'}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {suppliers.map((supplier) => (
                        <Card key={supplier.id} className="gap-4 py-5">
                            <CardHeader className="flex-row items-start justify-between px-5">
                                <div className="flex items-center gap-3">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                        <Building2 className="size-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base">
                                            {supplier.name}
                                        </CardTitle>
                                        <p className="text-xs text-muted-foreground">
                                            {supplier.code}
                                        </p>
                                    </div>
                                </div>
                                <Badge variant="outline" className="capitalize">
                                    {supplier.status}
                                </Badge>
                            </CardHeader>
                            <CardContent className="grid gap-2 px-5 text-sm">
                                <p className="text-muted-foreground">
                                    {supplier.contact_person ||
                                        'No contact assigned'}
                                </p>
                                <p>{supplier.email || 'No email'}</p>
                                <p>{supplier.phone || 'No phone'}</p>
                                <div className="mt-2 border-t pt-3">
                                    <span className="font-semibold">
                                        {supplier.transactions_count}
                                    </span>
                                    <span className="text-muted-foreground">
                                        {' '}
                                        transaction
                                        {supplier.transactions_count === 1
                                            ? ''
                                            : 's'}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </>
    );
}

SuppliersIndex.layout = {
    breadcrumbs: [{ title: 'Suppliers', href: suppliers() }],
};
