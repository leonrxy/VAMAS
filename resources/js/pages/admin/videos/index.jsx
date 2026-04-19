import { Head, Link, usePage, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { Plus, Pencil, Trash2, Video } from 'lucide-react';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Kelola Video', href: '/admin/videos' },
];

export default function VideosIndex() {
    const { videos, flash } = usePage().props;

    const handleDelete = (id) => {
        if (confirm('Yakin ingin menghapus video ini? File video juga akan dihapus.')) {
            router.delete(`/admin/videos/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola Video" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
                        {flash.success}
                    </div>
                )}

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Video className="h-5 w-5" />
                                Daftar Video
                            </CardTitle>
                            <Link href="/admin/videos/create">
                                <Button size="sm">
                                    <Plus className="h-4 w-4 mr-1" />
                                    Upload Video
                                </Button>
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-3 font-medium text-muted-foreground">#</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Judul</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Deskripsi</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Ukuran</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Tipe</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Request</th>
                                        <th className="text-right p-3 font-medium text-muted-foreground">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {videos?.data?.length > 0 ? (
                                        videos.data.map((video, index) => (
                                            <tr key={video.id} className="border-b hover:bg-muted/50 transition-colors">
                                                <td className="p-3">{(videos.current_page - 1) * videos.per_page + index + 1}</td>
                                                <td className="p-3 font-medium">{video.title}</td>
                                                <td className="p-3 text-muted-foreground max-w-xs truncate">{video.description || '-'}</td>
                                                <td className="p-3 text-muted-foreground">{video.formatted_file_size}</td>
                                                <td className="p-3">
                                                    <Badge variant="secondary">{video.mime_type}</Badge>
                                                </td>
                                                <td className="p-3">
                                                    <Badge variant="outline">{video.access_requests_count}</Badge>
                                                </td>
                                                <td className="p-3">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Link href={`/admin/videos/${video.id}/edit`}>
                                                            <Button variant="outline" size="sm">
                                                                <Pencil className="h-3.5 w-3.5" />
                                                            </Button>
                                                        </Link>
                                                        <Button variant="destructive" size="sm" onClick={() => handleDelete(video.id)}>
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="p-8 text-center text-muted-foreground">
                                                Belum ada video. Upload video pertama Anda.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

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
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
