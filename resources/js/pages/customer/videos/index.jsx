import { Head, Link, usePage, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Film, Clock, Play, Send, Lock } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Katalog Video', href: '/customer/videos' },
];

function RequestModal({ isOpen, onClose, video }) {
    const { data, setData, post, processing } = useForm({
        customer_note: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(`/customer/videos/${video.id}/request-access`, {
            onSuccess: () => onClose(),
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Request Akses Video</DialogTitle>
                    <DialogDescription>
                        Kirim permintaan untuk menonton "{video?.title}"
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="customer_note">Catatan (opsional)</Label>
                        <textarea
                            id="customer_note"
                            value={data.customer_note}
                            onChange={(e) => setData('customer_note', e.target.value)}
                            placeholder="Alasan request akses..."
                            rows={3}
                            className="border-input placeholder:text-muted-foreground flex w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none"
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
                        <Button type="submit" disabled={processing}>
                            <Send className="h-4 w-4 mr-1" />
                            {processing ? 'Mengirim...' : 'Kirim Request'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function CustomerVideosIndex() {
    const { videos, flash } = usePage().props;
    const [requestModal, setRequestModal] = useState({ open: false, video: null });

    const getAccessButton = (video) => {
        if (video.has_active_access) {
            return (
                <Link href={`/customer/videos/${video.id}/watch`}>
                    <Button size="sm" className="w-full">
                        <Play className="h-4 w-4 mr-1" />
                        Tonton
                    </Button>
                </Link>
            );
        }

        if (video.has_pending_request) {
            return (
                <Button size="sm" variant="secondary" disabled className="w-full">
                    <Clock className="h-4 w-4 mr-1" />
                    Menunggu Persetujuan
                </Button>
            );
        }

        return (
            <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={() => setRequestModal({ open: true, video })}
            >
                <Lock className="h-4 w-4 mr-1" />
                Request Akses
            </Button>
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Katalog Video" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
                        {flash.error}
                    </div>
                )}

                <div className="flex items-center gap-2 mb-2">
                    <Film className="h-5 w-5" />
                    <h2 className="text-lg font-semibold">Katalog Video</h2>
                </div>

                {videos?.data?.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {videos.data.map((video) => (
                            <Card key={video.id} className="overflow-hidden hover:shadow-md transition-shadow">
                                {/* Video thumbnail placeholder */}
                                <div className="aspect-video bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center relative">
                                    <Film className="h-12 w-12 text-muted-foreground/50" />
                                    {video.has_active_access && (
                                        <Badge className="absolute top-2 right-2 bg-emerald-500/90">
                                            <Clock className="h-3 w-3 mr-1" />
                                            {video.access_remaining}
                                        </Badge>
                                    )}
                                    {video.has_pending_request && (
                                        <Badge variant="secondary" className="absolute top-2 right-2">
                                            Pending
                                        </Badge>
                                    )}
                                </div>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-base">{video.title}</CardTitle>
                                    {video.description && (
                                        <CardDescription className="line-clamp-2">{video.description}</CardDescription>
                                    )}
                                </CardHeader>
                                <CardContent className="pt-0">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-xs text-muted-foreground">{video.formatted_file_size}</span>
                                        <Badge variant="outline" className="text-xs">{video.mime_type}</Badge>
                                    </div>
                                    {getAccessButton(video)}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <Film className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                        <p className="text-muted-foreground">Belum ada video tersedia.</p>
                    </div>
                )}

                {videos?.last_page > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-4">
                        {videos.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url || '#'}
                                className={`px-3 py-1 rounded text-sm ${link.active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'} ${!link.url ? 'opacity-50 pointer-events-none' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {requestModal.video && (
                <RequestModal
                    isOpen={requestModal.open}
                    onClose={() => setRequestModal({ open: false, video: null })}
                    video={requestModal.video}
                />
            )}
        </AppLayout>
    );
}
