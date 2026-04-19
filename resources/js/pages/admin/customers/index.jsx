import { Head, Link, usePage, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { Plus, Pencil, Trash2, Users } from 'lucide-react';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Kelola Customer', href: '/admin/customers' },
];

export default function CustomersIndex() {
    const { customers, flash } = usePage().props;

    const handleDelete = (id) => {
        if (confirm('Yakin ingin menghapus customer ini?')) {
            router.delete(`/admin/customers/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola Customer" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {/* Flash Messages */}
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
                        {flash.success}
                    </div>
                )}

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Daftar Customer
                            </CardTitle>
                            <Link href="/admin/customers/create">
                                <Button size="sm">
                                    <Plus className="h-4 w-4 mr-1" />
                                    Tambah Customer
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
                                        <th className="text-left p-3 font-medium text-muted-foreground">Nama</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Email</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Request</th>
                                        <th className="text-left p-3 font-medium text-muted-foreground">Dibuat</th>
                                        <th className="text-right p-3 font-medium text-muted-foreground">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {customers?.data?.length > 0 ? (
                                        customers.data.map((customer, index) => (
                                            <tr key={customer.id} className="border-b hover:bg-muted/50 transition-colors">
                                                <td className="p-3">{(customers.current_page - 1) * customers.per_page + index + 1}</td>
                                                <td className="p-3 font-medium">{customer.name}</td>
                                                <td className="p-3 text-muted-foreground">{customer.email}</td>
                                                <td className="p-3">
                                                    <Badge variant="secondary">{customer.access_requests_count} request</Badge>
                                                </td>
                                                <td className="p-3 text-muted-foreground">
                                                    {new Date(customer.created_at).toLocaleDateString('id-ID')}
                                                </td>
                                                <td className="p-3">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Link href={`/admin/customers/${customer.id}/edit`}>
                                                            <Button variant="outline" size="sm">
                                                                <Pencil className="h-3.5 w-3.5" />
                                                            </Button>
                                                        </Link>
                                                        <Button variant="destructive" size="sm" onClick={() => handleDelete(customer.id)}>
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="p-8 text-center text-muted-foreground">
                                                Belum ada customer.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {customers?.last_page > 1 && (
                            <div className="flex items-center justify-center gap-2 mt-4">
                                {customers.links.map((link, i) => (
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
