import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { index as transactionIndexRoute } from '@/routes/procurement-transactions';
import { store } from '@/routes/procurement-transactions';

type Props = {
    transactions: {
        data: Array<{
            id: number;
            reference_number: string;
            purchase_request_number: string | null;
            purpose: string;
            department: string;
            status: string;
            request_date: string;
            total_amount: number;
            supplier: { name: string };
            anomaly?: { anomaly_score: number; severity: string } | null;
        }>;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    suppliers: Array<{ id: number; name: string }>;
    filters: { search?: string; status?: string };
};

const peso = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
});

export default function TransactionsIndex({
    transactions,
    suppliers,
    filters,
}: Props) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState(filters.search ?? '');
    const { data, setData, post, processing, errors, reset } = useForm({
        reference_number: '',
        purchase_request_number: '',
        supplier_id: '',
        department: '',
        purpose: '',
        status: 'pending',
        request_date: new Date().toISOString().slice(0, 10),
        purchase_date: '',
        delivery_date: '',
        remarks: '',
        items: [{ description: '', quantity: 1, unit: 'unit', unit_price: 0 }],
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

    const updateItem = (
        index: number,
        field: string,
        value: string | number,
    ) => {
        setData(
            'items',
            data.items.map((item, itemIndex) =>
                itemIndex === index ? { ...item, [field]: value } : item,
            ),
        );
    };

    return (
        <>
            <Head title="Transactions" />
            <div className="flex flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Procurement records
                        </p>
                        <h1 className="text-2xl font-semibold">Transactions</h1>
                    </div>
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="size-4" />
                                Add transaction
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>
                                    Record procurement transaction
                                </DialogTitle>
                                <DialogDescription>
                                    Add purchase request and item details.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={submit} className="grid gap-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="reference_number">
                                            Reference number
                                        </Label>
                                        <Input
                                            id="reference_number"
                                            value={data.reference_number}
                                            onChange={(e) =>
                                                setData(
                                                    'reference_number',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        {errors.reference_number && (
                                            <p className="text-xs text-destructive">
                                                {errors.reference_number}
                                            </p>
                                        )}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="supplier_id">
                                            Supplier
                                        </Label>
                                        <select
                                            id="supplier_id"
                                            className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                                            value={data.supplier_id}
                                            onChange={(e) =>
                                                setData(
                                                    'supplier_id',
                                                    e.target.value,
                                                )
                                            }
                                        >
                                            <option value="">
                                                Select supplier
                                            </option>
                                            {suppliers.map((supplier) => (
                                                <option
                                                    key={supplier.id}
                                                    value={supplier.id}
                                                >
                                                    {supplier.name}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.supplier_id && (
                                            <p className="text-xs text-destructive">
                                                {errors.supplier_id}
                                            </p>
                                        )}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="department">
                                            Department
                                        </Label>
                                        <Input
                                            id="department"
                                            value={data.department}
                                            onChange={(e) =>
                                                setData(
                                                    'department',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="status">Status</Label>
                                        <select
                                            id="status"
                                            className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                                            value={data.status}
                                            onChange={(e) =>
                                                setData(
                                                    'status',
                                                    e.target.value,
                                                )
                                            }
                                        >
                                            {[
                                                'draft',
                                                'pending',
                                                'approved',
                                                'ordered',
                                                'delivered',
                                                'closed',
                                                'cancelled',
                                            ].map((status) => (
                                                <option
                                                    key={status}
                                                    value={status}
                                                >
                                                    {status}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="grid gap-2 md:col-span-2">
                                        <Label htmlFor="purpose">Purpose</Label>
                                        <Input
                                            id="purpose"
                                            value={data.purpose}
                                            onChange={(e) =>
                                                setData(
                                                    'purpose',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    {[
                                        ['request_date', 'Request date'],
                                        ['purchase_date', 'Purchase date'],
                                        ['delivery_date', 'Delivery date'],
                                    ].map(([field, label]) => (
                                        <div key={field} className="grid gap-2">
                                            <Label htmlFor={field}>
                                                {label}
                                            </Label>
                                            <Input
                                                id={field}
                                                type="date"
                                                value={
                                                    data[
                                                        field as keyof typeof data
                                                    ] as string
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        field as keyof typeof data,
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>
                                <div className="grid gap-3 rounded-lg border p-4">
                                    <div className="flex items-center justify-between">
                                        <p className="font-medium">Items</p>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setData('items', [
                                                    ...data.items,
                                                    {
                                                        description: '',
                                                        quantity: 1,
                                                        unit: 'unit',
                                                        unit_price: 0,
                                                    },
                                                ])
                                            }
                                        >
                                            Add item
                                        </Button>
                                    </div>
                                    {data.items.map((item, index) => (
                                        <div
                                            key={index}
                                            className="grid gap-2 md:grid-cols-[2fr_1fr_1fr_1fr]"
                                        >
                                            <Input
                                                placeholder="Description"
                                                value={item.description}
                                                onChange={(e) =>
                                                    updateItem(
                                                        index,
                                                        'description',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <Input
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                placeholder="Quantity"
                                                value={item.quantity}
                                                onChange={(e) =>
                                                    updateItem(
                                                        index,
                                                        'quantity',
                                                        Number(e.target.value),
                                                    )
                                                }
                                            />
                                            <Input
                                                placeholder="Unit"
                                                value={item.unit}
                                                onChange={(e) =>
                                                    updateItem(
                                                        index,
                                                        'unit',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <Input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                placeholder="Unit price"
                                                value={item.unit_price}
                                                onChange={(e) =>
                                                    updateItem(
                                                        index,
                                                        'unit_price',
                                                        Number(e.target.value),
                                                    )
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setOpen(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        {processing
                                            ? 'Saving...'
                                            : 'Save transaction'}
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <Card className="gap-0 py-0">
                    <CardHeader className="border-b px-5 py-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="relative min-w-64 flex-1">
                                <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
                                <Input
                                    className="pl-9"
                                    placeholder="Search reference, purpose, or supplier"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) =>
                                        e.key === 'Enter' &&
                                        router.get(
                                            transactionIndexRoute.url({
                                                query: { search },
                                            }),
                                        )
                                    }
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="overflow-x-auto p-0">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3 font-medium">
                                        Reference
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Supplier
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Department
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Amount
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Anomaly
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {transactions.data.map((transaction) => (
                                    <tr key={transaction.id}>
                                        <td className="px-5 py-4">
                                            <p className="font-medium">
                                                {transaction.reference_number}
                                            </p>
                                            <p className="max-w-56 truncate text-xs text-muted-foreground">
                                                {transaction.purpose}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
                                            {transaction.supplier?.name}
                                        </td>
                                        <td className="px-5 py-4">
                                            {transaction.department}
                                        </td>
                                        <td className="px-5 py-4 font-medium">
                                            {peso.format(
                                                Number(
                                                    transaction.total_amount,
                                                ),
                                            )}
                                        </td>
                                        <td className="px-5 py-4">
                                            <Badge
                                                variant="outline"
                                                className="capitalize"
                                            >
                                                {transaction.status}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-4">
                                            {transaction.anomaly ? (
                                                <Badge
                                                    variant="destructive"
                                                    className="capitalize"
                                                >
                                                    {
                                                        transaction.anomaly
                                                            .severity
                                                    }
                                                </Badge>
                                            ) : (
                                                <span className="text-muted-foreground">
                                                    Normal
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardContent>
                    {transactions.links.length > 3 && (
                        <div className="flex flex-wrap justify-end gap-1 border-t p-4">
                            {transactions.links.map((link, index) => (
                                <Button
                                    key={index}
                                    size="sm"
                                    variant={
                                        link.active ? 'default' : 'outline'
                                    }
                                    disabled={!link.url}
                                    asChild={Boolean(link.url)}
                                >
                                    {link.url ? (
                                        <Link
                                            href={link.url}
                                            preserveState
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ) : (
                                        <span
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    )}
                                </Button>
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        </>
    );
}

TransactionsIndex.layout = {
    breadcrumbs: [{ title: 'Transactions', href: transactionIndexRoute() }],
};
