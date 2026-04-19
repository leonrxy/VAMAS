import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { ArrowLeft, Pencil, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Kelola Video', href: '/admin/videos' },
    { title: 'Edit Video', href: '#' },
];

export default function VideosEdit() {
    const { video } = usePage().props;
    const fileInputRef = useRef(null);
    const [fileName, setFileName] = useState('');

    const { data, setData, post, processing, errors, progress } = useForm({
        _method: 'PUT',
        title: video.title || '',
        description: video.description || '',
        video_file: null,
    });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('video_file', file);
            setFileName(file.name);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(`/admin/videos/${video.id}`, {
            forceFormData: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Video" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <Card className="max-w-2xl mx-auto w-full">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <Link href="/admin/videos">
                                <Button variant="ghost" size="icon">
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>
                            </Link>
                            <CardTitle className="flex items-center gap-2">
                                <Pencil className="h-5 w-5" />
                                Edit Video
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Judul Video</Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="Masukkan judul video"
                                    required
                                />
                                {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Deskripsi</Label>
                                <textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Deskripsi video (opsional)"
                                    rows={3}
                                    className="border-input placeholder:text-muted-foreground flex w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none"
                                />
                                {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="video_file">Ganti File Video (opsional)</Label>
                                <div
                                    className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                                    {fileName ? (
                                        <p className="text-sm font-medium">{fileName}</p>
                                    ) : (
                                        <>
                                            <p className="text-sm text-muted-foreground">Klik untuk upload video baru</p>
                                            <p className="text-xs text-muted-foreground mt-1">Biarkan kosong jika tidak ingin mengganti file</p>
                                        </>
                                    )}
                                </div>
                                <input
                                    ref={fileInputRef}
                                    id="video_file"
                                    type="file"
                                    accept="video/mp4,video/webm,video/quicktime,video/x-msvideo"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                                {errors.video_file && <p className="text-sm text-destructive">{errors.video_file}</p>}
                            </div>

                            {progress && (
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                                        <span>Uploading...</span>
                                        <span>{progress.percentage}%</span>
                                    </div>
                                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                                        <div
                                            className="bg-primary h-2 rounded-full transition-all duration-300"
                                            style={{ width: `${progress.percentage}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-3 pt-4">
                                <Link href="/admin/videos">
                                    <Button type="button" variant="outline">Batal</Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Menyimpan...' : 'Update Video'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
