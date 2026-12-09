import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowUpRight,
    Building2,
    CircleDollarSign,
    ReceiptText,
    ShieldCheck,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { index as transactions } from '@/routes/procurement-transactions';

type DashboardProps = {
    stats: {
        transactions: number;
        spending: number;
        flagged: number;
        suppliers: number;
    };
    spendingTrend: Array<{ month: string; total: number }>;
    categoryCounts: Array<{ category: string; count: number }>;
    recentTransactions: Array<{
        id: number;
        reference_number: string;
        purpose: string;
        status: string;
        total_amount: number;
        request_date: string;
        supplier: { name: string };
        anomaly?: { anomaly_score: number; severity: string } | null;
    }>;
};

const peso = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
});

export default function Dashboard({
    stats,
    spendingTrend,
    categoryCounts,
    recentTransactions,
}: DashboardProps) {
    const maxSpending = Math.max(...spendingTrend.map((item) => item.total), 1);

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-5 p-4 md:p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">
                            Procurement overview
                        </p>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Monitor procurement activity
                        </h1>
                    </div>
                    <Button asChild>
                        <Link href={transactions()}>
                            New transaction
                            <ArrowUpRight className="size-4" />
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            label: 'Transactions',
                            value: stats.transactions.toLocaleString(),
                            icon: ReceiptText,
                            tone: 'bg-blue-50 text-blue-700',
                        },
                        {
                            label: 'Total spending',
                            value: peso.format(stats.spending),
                            icon: CircleDollarSign,
                            tone: 'bg-emerald-50 text-emerald-700',
                        },
                        {
                            label: 'Flagged anomalies',
                            value: stats.flagged.toLocaleString(),
                            icon: AlertTriangle,
                            tone: 'bg-amber-50 text-amber-700',
                        },
                        {
                            label: 'Active suppliers',
                            value: stats.suppliers.toLocaleString(),
                            icon: Building2,
                            tone: 'bg-violet-50 text-violet-700',
                        },
                    ].map((item) => (
                        <Card key={item.label} className="gap-3 py-5">
                            <CardContent className="px-5">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            {item.label}
                                        </p>
                                        <p className="mt-2 text-2xl font-semibold">
                                            {item.value}
                                        </p>
                                    </div>
                                    <div
                                        className={`flex size-10 items-center justify-center rounded-lg ${item.tone}`}
                                    >
                                        <item.icon className="size-5" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.7fr)]">
                    <Card className="gap-4 py-5">
                        <CardHeader className="px-5">
                            <CardTitle>Procurement spending trend</CardTitle>
                        </CardHeader>
                        <CardContent className="px-5">
                            {spendingTrend.length ? (
                                <div className="flex h-64 items-end gap-3 border-b border-l border-border px-2 pb-1">
                                    {spendingTrend.map((item) => (
                                        <div
                                            key={item.month}
                                            className="flex h-full flex-1 items-end justify-center gap-1"
                                        >
                                            <div
                                                className="w-full max-w-12 rounded-t-md bg-blue-600 transition-all"
                                                style={{
                                                    height: `${Math.max(8, (item.total / maxSpending) * 100)}%`,
                                                }}
                                                title={`${item.month}: ${peso.format(item.total)}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                                    No spending data yet
                                </div>
                            )}
                            <div className="mt-3 flex justify-between gap-2 overflow-hidden text-xs text-muted-foreground">
                                {spendingTrend.map((item) => (
                                    <span
                                        key={item.month}
                                        className="truncate text-center"
                                    >
                                        {item.month}
                                    </span>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-4 py-5">
                        <CardHeader className="px-5">
                            <CardTitle>Anomaly categories</CardTitle>
                        </CardHeader>
                        <CardContent className="px-5">
                            {categoryCounts.length ? (
                                <div className="flex flex-col gap-4">
                                    {categoryCounts.slice(0, 5).map((item) => (
                                        <div
                                            key={item.category}
                                            className="flex items-center justify-between gap-3"
                                        >
                                            <span className="text-sm">
                                                {item.category}
                                            </span>
                                            <Badge variant="secondary">
                                                {item.count}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex h-40 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
                                    <ShieldCheck className="size-8 text-emerald-600" />
                                    No pending anomalies
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card className="gap-0 py-0">
                    <CardHeader className="flex-row items-center justify-between border-b px-5 py-4">
                        <CardTitle>Recent transactions</CardTitle>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={transactions()}>View all</Link>
                        </Button>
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
                                        Amount
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-5 py-3 font-medium">
                                        Detection
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {recentTransactions.map((transaction) => (
                                    <tr key={transaction.id}>
                                        <td className="px-5 py-4">
                                            <p className="font-medium">
                                                {transaction.reference_number}
                                            </p>
                                            <p className="max-w-64 truncate text-xs text-muted-foreground">
                                                {transaction.purpose}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
                                            {transaction.supplier?.name}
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
                </Card>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
