import { Head, router, useForm } from '@inertiajs/react';
import { AlertTriangle, Download, RefreshCw, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { index as anomalies } from '@/routes/anomalies';
import { detect, verify } from '@/routes/anomalies';
import { download } from '@/routes/reports/anomalies';

type Props = {
    records: {
        data: Array<{
            id: number;
            anomaly_score: number;
            severity: string;
            categories: string[];
            explanation: string;
            status: string;
            verification_result: string | null;
            transaction: {
                reference_number: string;
                purpose: string;
                total_amount: number;
                supplier: { name: string };
            };
        }>;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
};

const peso = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
});

export default function AnomaliesIndex({ records }: Props) {
    return (
        <>
            <Head title="Anomalies" />
            <div className="flex flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Isolation Forest detection
                        </p>
                        <h1 className="text-2xl font-semibold">
                            Anomaly monitoring
                        </h1>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <a
                                href={download.url()}
                                download="procurewatch-anomaly-report.csv"
                            >
                                <Download className="size-4" />
                                Export CSV
                            </a>
                        </Button>
                        <Button onClick={() => router.post(detect.url())}>
                            <RefreshCw className="size-4" />
                            Run detection
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4">
                    {records.data.map((record) => (
                        <Card key={record.id} className="gap-0 py-0">
                            <CardContent className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_220px]">
                                <div className="flex gap-4">
                                    <div
                                        className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${record.status === 'confirmed' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}
                                    >
                                        {record.status === 'confirmed' ? (
                                            <AlertTriangle className="size-5" />
                                        ) : (
                                            <ShieldCheck className="size-5" />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-semibold">
                                                {
                                                    record.transaction
                                                        .reference_number
                                                }
                                            </p>
                                            <Badge
                                                variant={
                                                    record.severity ===
                                                    'critical'
                                                        ? 'destructive'
                                                        : 'secondary'
                                                }
                                                className="capitalize"
                                            >
                                                {record.severity}
                                            </Badge>
                                            <Badge
                                                variant="outline"
                                                className="capitalize"
                                            >
                                                {record.status}
                                            </Badge>
                                        </div>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {record.transaction.supplier.name} ·{' '}
                                            {record.transaction.purpose}
                                        </p>
                                        <p className="mt-3 text-sm">
                                            {record.explanation}
                                        </p>
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {record.categories.map(
                                                (category) => (
                                                    <Badge
                                                        key={category}
                                                        variant="outline"
                                                    >
                                                        {category}
                                                    </Badge>
                                                ),
                                            )}
                                        </div>
                                        {record.verification_result && (
                                            <p className="mt-3 rounded-md bg-muted p-3 text-sm">
                                                <span className="font-medium">
                                                    Verification:
                                                </span>{' '}
                                                {record.verification_result}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-col items-end justify-between gap-4 border-t pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-5">
                                    <div className="text-right">
                                        <p className="text-2xl font-semibold">
                                            {(
                                                Number(record.anomaly_score) *
                                                100
                                            ).toFixed(0)}
                                            %
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Anomaly score
                                        </p>
                                        <p className="mt-2 font-medium">
                                            {peso.format(
                                                Number(
                                                    record.transaction
                                                        .total_amount,
                                                ),
                                            )}
                                        </p>
                                    </div>
                                    <VerificationDialog record={record} />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                    {records.data.length === 0 && (
                        <Card className="py-12">
                            <CardContent className="flex flex-col items-center gap-2 text-center text-muted-foreground">
                                <ShieldCheck className="size-10 text-emerald-600" />
                                <p className="font-medium text-foreground">
                                    No flagged transactions
                                </p>
                                <p className="text-sm">
                                    Run detection after adding procurement
                                    records.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
}

function VerificationDialog({
    record,
}: {
    record: Props['records']['data'][number];
}) {
    const { data, setData, patch, processing, errors } = useForm({
        status: record.status,
        verification_result: record.verification_result ?? '',
    });

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    Record verification
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Verify anomaly</DialogTitle>
                </DialogHeader>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        patch(verify.url(record.id));
                    }}
                    className="grid gap-4"
                >
                    <div className="grid gap-2">
                        <Label htmlFor={`status-${record.id}`}>
                            Verification status
                        </Label>
                        <select
                            id={`status-${record.id}`}
                            className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                        >
                            <option value="pending">Pending review</option>
                            <option value="cleared">Cleared</option>
                            <option value="confirmed">
                                Confirmed for further review
                            </option>
                        </select>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor={`result-${record.id}`}>
                            Verification notes
                        </Label>
                        <textarea
                            id={`result-${record.id}`}
                            className="min-h-28 rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                            value={data.verification_result}
                            onChange={(e) =>
                                setData('verification_result', e.target.value)
                            }
                        />
                        {errors.verification_result && (
                            <p className="text-xs text-destructive">
                                {errors.verification_result}
                            </p>
                        )}
                    </div>
                    <Button type="submit" disabled={processing}>
                        {processing ? 'Saving...' : 'Save verification'}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

AnomaliesIndex.layout = {
    breadcrumbs: [{ title: 'Anomalies', href: anomalies() }],
};
