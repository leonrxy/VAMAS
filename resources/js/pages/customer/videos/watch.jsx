import { Head, Link, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { ArrowLeft, Clock, Shield } from 'lucide-react';
import { useState, useEffect } from 'react';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Katalog Video', href: '/customer/videos' },
    { title: 'Tonton Video', href: '#' },
];

function CountdownTimer({ expiresAt }) {
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = new Date();
            const expiry = new Date(expiresAt);
            const diff = expiry - now;

            if (diff <= 0) {
                setTimeLeft('Expired');
                return;
            }

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            let parts = [];
            if (days > 0) parts.push(`${days}h`);
            if (hours > 0) parts.push(`${hours}j`);
            parts.push(`${minutes}m`);
            parts.push(`${seconds}d`);

            setTimeLeft(parts.join(' '));
        };

        calculateTimeLeft();
        const interval = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(interval);
    }, [expiresAt]);

    const isExpired = timeLeft === 'Expired';

    return (
        <Badge variant={isExpired ? 'destructive' : 'default'} className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {isExpired ? 'Akses Berakhir' : `Sisa: ${timeLeft}`}
        </Badge>
    );
}

export default function WatchVideo() {
    const { video, access } = usePage().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Tonton - ${video.title}`} />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex items-center gap-3 mb-2">
                    <Link href="/customer/videos">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-lg font-semibold">{video.title}</h1>
                    </div>
                    <CountdownTimer expiresAt={access.expires_at} />
                </div>

                {/* Video Player */}
                <Card className="overflow-hidden">
                    <CardContent className="p-0">
                        <div className="aspect-video bg-black">
                            <video
                                className="w-full h-full"
                                controls
                                controlsList="nodownload"
                                onContextMenu={(e) => e.preventDefault()}
                                src={`/stream/${video.id}`}
                            >
                                Browser Anda tidak mendukung pemutar video.
                            </video>
                        </div>
                    </CardContent>
                </Card>

                {/* Video Info */}
                <Card>
                    <CardHeader>
                        <CardTitle>{video.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {video.description && (
                            <p className="text-sm text-muted-foreground">{video.description}</p>
                        )}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                                <Shield className="h-3 w-3" />
                                Akses diberikan: {new Date(access.granted_at).toLocaleDateString('id-ID', {
                                    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                })}
                            </div>
                            <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Berakhir: {new Date(access.expires_at).toLocaleDateString('id-ID', {
                                    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                })}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
