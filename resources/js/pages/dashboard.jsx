import { Head, Link, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Users, Video, Clock, Film, FileText } from 'lucide-react';

const breadcrumbs = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

function AdminDashboard({ stats, recentRequests }) {
    return (
        <div className="flex h-full flex-1 flex-col gap-6 p-4">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Video</CardTitle>
                        <Video className="h-5 w-5 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.totalVideos}</div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border-emerald-500/20">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Customer</CardTitle>
                        <Users className="h-5 w-5 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.totalCustomers}</div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border-amber-500/20">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Request Pending</CardTitle>
                        <Clock className="h-5 w-5 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.pendingRequests}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Requests */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Permintaan Akses Terbaru</CardTitle>
                            <CardDescription>5 permintaan terakhir</CardDescription>
                        </div>
                        <Link href="/admin/access-requests">
                            <Button variant="outline" size="sm">Lihat Semua</Button>
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    {recentRequests && recentRequests.length > 0 ? (
                        <div className="space-y-3">
                            {recentRequests.map((req) => (
                                <div key={req.id} className="flex items-center justify-between rounded-lg border p-3">
                                    <div className="flex flex-col gap-1">
                                        <span className="font-medium text-sm">{req.user?.name}</span>
                                        <span className="text-xs text-muted-foreground">Video: {req.video?.title}</span>
                                    </div>
                                    <Badge variant={req.status === 'pending' ? 'secondary' : req.status === 'approved' ? 'default' : 'destructive'}>
                                        {req.status}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-8">Belum ada permintaan.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

function CustomerDashboard({ activeAccesses, recentRequests }) {
    return (
        <div className="flex h-full flex-1 flex-col gap-6 p-4">
            {/* Active Access */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <Film className="h-5 w-5 text-emerald-500" />
                                Video yang Bisa Ditonton
                            </CardTitle>
                            <CardDescription>Video dengan akses aktif</CardDescription>
                        </div>
                        <Link href="/customer/videos">
                            <Button variant="outline" size="sm">Katalog Video</Button>
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    {activeAccesses && activeAccesses.length > 0 ? (
                        <div className="grid gap-3 md:grid-cols-2">
                            {activeAccesses.map((access) => (
                                <div key={access.id} className="flex items-center justify-between rounded-lg border p-3 bg-emerald-500/5 border-emerald-500/20">
                                    <div className="flex flex-col gap-1">
                                        <span className="font-medium text-sm">{access.video?.title}</span>
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Clock className="h-3 w-3" /> Sisa: {access.remaining_time}
                                        </span>
                                    </div>
                                    <Link href={`/customer/videos/${access.video?.id}/watch`}>
                                        <Button size="sm">Tonton</Button>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-8">Belum ada video yang bisa ditonton. Silakan request akses terlebih dahulu.</p>
                    )}
                </CardContent>
            </Card>

            {/* Recent Requests */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-blue-500" />
                                Permintaan Terbaru
                            </CardTitle>
                            <CardDescription>Status permintaan akses video</CardDescription>
                        </div>
                        <Link href="/customer/my-requests">
                            <Button variant="outline" size="sm">Lihat Semua</Button>
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    {recentRequests && recentRequests.length > 0 ? (
                        <div className="space-y-3">
                            {recentRequests.map((req) => (
                                <div key={req.id} className="flex items-center justify-between rounded-lg border p-3">
                                    <div className="flex flex-col gap-1">
                                        <span className="font-medium text-sm">{req.video?.title}</span>
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(req.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <Badge variant={req.status === 'pending' ? 'secondary' : req.status === 'approved' ? 'default' : 'destructive'}>
                                        {req.status}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-8">Belum ada permintaan.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

export default function Dashboard() {
    const { auth, stats, recentRequests, activeAccesses } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';

    return (<AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Dashboard" />
        {isAdmin ? (
            <AdminDashboard stats={stats || {}} recentRequests={recentRequests || []} />
        ) : (
            <CustomerDashboard activeAccesses={activeAccesses || []} recentRequests={recentRequests || []} />
        )}
    </AppLayout>);
}
