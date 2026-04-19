import { Head, Link, usePage, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { ShieldCheck, Check, X, Clock } from 'lucide-react';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Permintaan Akses', href: '/admin/access-requests' },
];

function ApproveModal({ isOpen, onClose, request }) {
    const { data, setData, post, processing, errors } = useForm({
        duration_value: 24,
        duration_unit: 'hours',
        admin_note: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(`/admin/access-requests/${request.id}/approve`, {
            onSuccess: () => onClose(),
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Approve Akses Video</DialogTitle>
                    <DialogDescription>
                        Berikan akses video "{request?.video?.title}" untuk {request?.user?.name}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="duration_value">Durasi</Label>
                            <Input
                                id="duration_value"
                                type="number"
                                min="1"
                                value={data.duration_value}
                                onChange={(e) => setData('duration_value', e.target.value)}
                                required
                            />
                            {errors.duration_value && <p className="text-sm text-destructive">{errors.duration_value}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="duration_unit">Satuan</Label>
                            <select
                                id="duration_unit"
                                value={data.duration_unit}
                                onChange={(e) => setData('duration_unit', e.target.value)}
                                className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none"
                            >
                                <option value="hours">Jam</option>
                                <option value="days">Hari</option>
                            </select>
                            {errors.duration_unit && <p className="text-sm text-destructive">{errors.duration_unit}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="admin_note">Catatan Admin (opsional)</Label>
                        <textarea
                            id="admin_note"
                            value={data.admin_note}
                            onChange={(e) => setData('admin_note', e.target.value)}
                            placeholder="Catatan untuk customer..."
                            rows={2}
                            className="border-input placeholder:text-muted-foreground flex w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none"
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Approve'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function RejectModal({ isOpen, onClose, request }) {
    const { data, setData, post, processing } = useForm({
        admin_note: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(`/admin/access-requests/${request.id}/reject`, {
            onSuccess: () => onClose(),
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Tolak Permintaan Akses</DialogTitle>
                    <DialogDescription>
                        Tolak akses video "{request?.video?.title}" untuk {request?.user?.name}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="reject_note">Alasan Penolakan (opsional)</Label>
                        <textarea
                            id="reject_note"
                            value={data.admin_note}
                            onChange={(e) => setData('admin_note', e.target.value)}
                            placeholder="Alasan penolakan..."
                            rows={3}
                            className="border-input placeholder:text-muted-foreground flex w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none"
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
                        <Button type="submit" variant="destructive" disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Tolak'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function AccessRequestsIndex() {
    const { requests, currentStatus, flash } = usePage().props;
    const [approveModal, setApproveModal] = useState({ open: false, request: null });
    const [rejectModal, setRejectModal] = useState({ open: false, request: null });

    const statusFilters = [
        { label: 'Semua', value: 'all' },
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
    ];

    const getStatusBadge = (status) => {
        switch (status) {
            case 'pending': return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
            case 'approved': return <Badge variant="default"><Check className="h-3 w-3 mr-1" />Approved</Badge>;
            case 'rejected': return <Badge variant="destructive"><X className="h-3 w-3 mr-1" />Rejected</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Permintaan Akses" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
                        {flash.success}
                    </div>
                )}

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between flex-wrap gap-3">
                            <CardTitle className="flex items-center gap-2">
                                <ShieldCheck className="h-5 w-5" />
                                Permintaan Akses Video
                            </CardTitle>
                            <div className="flex items-center gap-1">
                                {statusFilters.map((filter) => (
                                    <Link
                                        key={filter.value}
                                        href={`/admin/access-requests?status=${filter.value}`}
                                        preserveState
                                    >
                                        <Button
                                            variant={currentStatus === filter.value ? 'default' : 'outline'}
                                            size="sm"
                                        >
                                            {filter.label}
                                        </Button>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-3 font-medium text-muted-foreground">#</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Customer</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Video</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Catatan</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Akses</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Tanggal</th>
                                        <th className="text-right p-3 font-medium text-muted-foreground">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests?.data?.length > 0 ? (
                                        requests.data.map((req, index) => (
                                            <tr key={req.id} className="border-b hover:bg-muted/50 transition-colors">
                                                <td className="p-3">{(requests.current_page - 1) * requests.per_page + index + 1}</td>
                                                <td className="p-3 font-medium">{req.user?.name}</td>
                                                <td className="p-3">{req.video?.title}</td>
                                                <td className="p-3 text-muted-foreground max-w-xs truncate">{req.customer_note || '-'}</td>
                                                <td className="p-3">{getStatusBadge(req.status)}</td>
                                                <td className="p-3 text-xs text-muted-foreground">
                                                    {req.access ? (
                                                        req.access.is_active ? (
                                                            <span className="text-emerald-600 dark:text-emerald-400">Aktif ({req.access.remaining_time})</span>
                                                        ) : (
                                                            <span className="text-red-500">Expired</span>
                                                        )
                                                    ) : '-'}
                                                </td>
                                                <td className="p-3 text-muted-foreground text-xs">
                                                    {new Date(req.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </td>
                                                <td className="p-3">
                                                    {req.status === 'pending' && (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Button
                                                                size="sm"
                                                                onClick={() => setApproveModal({ open: true, request: req })}
                                                            >
                                                                <Check className="h-3.5 w-3.5" />
                                                            </Button>
                                                            <Button
                                                                variant="destructive"
                                                                size="sm"
                                                                onClick={() => setRejectModal({ open: true, request: req })}
                                                            >
                                                                <X className="h-3.5 w-3.5" />
                                                            </Button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={8} className="p-8 text-center text-muted-foreground">
                                                Belum ada permintaan akses.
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

            {/* Modals */}
            {approveModal.request && (
                <ApproveModal
                    isOpen={approveModal.open}
                    onClose={() => setApproveModal({ open: false, request: null })}
                    request={approveModal.request}
                />
            )}
            {rejectModal.request && (
                <RejectModal
                    isOpen={rejectModal.open}
                    onClose={() => setRejectModal({ open: false, request: null })}
                    request={rejectModal.request}
                />
            )}
        </AppLayout>
    );
}
