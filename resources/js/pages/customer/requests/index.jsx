import { Head, Link, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { FileText, Clock, Check, X, Play } from 'lucide-react';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Permintaan Saya', href: '/customer/my-requests' },
];

export default function CustomerRequestsIndex() {
    const { requests, flash } = usePage().props;

    const getStatusBadge = (status) => {
        switch (status) {
            case 'pending': return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Menunggu</Badge>;
            case 'approved': return <Badge variant="default"><Check className="h-3 w-3 mr-1" />Disetujui</Badge>;
            case 'rejected': return <Badge variant="destructive"><X className="h-3 w-3 mr-1" />Ditolak</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Permintaan Saya" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
                        {flash.success}
                    </div>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Riwayat Permintaan Akses
                        </CardTitle>
                        <CardDescription>Daftar semua permintaan akses video Anda</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-3 font-medium text-muted-foreground">#</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Video</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Catatan</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Akses</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Catatan Admin</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Tanggal</th>
                                        <th className="text-right p-3 font-medium text-muted-foreground">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests?.data?.length > 0 ? (
                                        requests.data.map((req, index) => (
                                            <tr key={req.id} className="border-b hover:bg-muted/50 transition-colors">
                                                <td className="p-3">{(requests.current_page - 1) * requests.per_page + index + 1}</td>
                                                <td className="p-3 font-medium">{req.video?.title}</td>
                                                <td className="p-3 text-muted-foreground max-w-xs truncate">{req.customer_note || '-'}</td>
                                                <td className="p-3">{getStatusBadge(req.status)}</td>
                                                <td className="p-3 text-xs">
                                                    {req.access ? (
                                                        req.access.is_active ? (
                                                            <span className="text-emerald-600 dark:text-emerald-400">
                                                                Aktif ({req.access.remaining_time})
                                                            </span>
                                                        ) : (
                                                            <span className="text-red-500">Expired</span>
                                                        )
                                                    ) : '-'}
                                                </td>
                                                <td className="p-3 text-muted-foreground max-w-xs truncate">{req.admin_note || '-'}</td>
                                                <td className="p-3 text-muted-foreground text-xs">
                                                    {new Date(req.created_at).toLocaleDateString('id-ID', {
                                                        day: 'numeric', month: 'short', year: 'numeric'
                                                    })}
                                                </td>
                                                <td className="p-3">
                                                    <div className="flex items-center justify-end">
                                                        {req.access && req.access.is_active && (
                                                            <Link href={`/customer/videos/${req.video?.id}/watch`}>
                                                                <Button size="sm">
                                                                    <Play className="h-3.5 w-3.5 mr-1" />
                                                                    Tonton
                                                                </Button>
                                                            </Link>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={8} className="p-8 text-center text-muted-foreground">
                                                Belum ada permintaan.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {requests?.last_page > 1 && (
                            <div className="flex items-center justify-center gap-2 mt-4">
                                {requests.links.map((link, i) => (
                                    <Link
                                        key={i}
                                        href={link.url || '#'}
                                        className={`px-3 py-1 rounded text-sm ${link.active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'} ${!link.url ? 'opacity-50 pointer-events-none' : ''}`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
