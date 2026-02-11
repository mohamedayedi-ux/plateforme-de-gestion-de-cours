import { motion } from 'framer-motion';
import { BookOpen, FileText, Download, Clock, RefreshCw, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCourses } from '@/hooks/useCourses';
import { useSummaries } from '@/hooks/useSummaries';
import { formatDateTime } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { coursesApi } from '@/lib/api';
import { useState } from 'react';

export default function DashboardPage() {
    const queryClient = useQueryClient();
    const { data: courses, isLoading: coursesLoading } = useCourses();
    const { data: summaries, isLoading: summariesLoading } = useSummaries();
    const [syncError, setSyncError] = useState<string | null>(null);

    const syncMutation = useMutation({
        mutationFn: () => coursesApi.syncCourses(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['courses'] });
            setSyncError(null);
        },
        onError: (error: any) => {
            setSyncError(error.response?.data?.message || "Erreur lors de la synchronisation");
        }
    });

    const handleSync = () => {
        syncMutation.mutate();
    };

    if (coursesLoading || summariesLoading) {
        return <div>Chargement...</div>;
    }

    const stats = [
        {
            name: 'Cours Synchronisés',
            value: courses?.length || 0,
            icon: BookOpen,
            color: 'bg-blue-500',
        },
        {
            name: 'Résumés Générés',
            value: summaries?.length || 0,
            icon: FileText,
            color: 'bg-green-500',
        },
        {
            name: 'PDFs Disponibles',
            value: summaries?.filter((s: any) => s._count?.pdfs > 0).length || 0,
            icon: Download,
            color: 'bg-purple-500',
        },
        {
            name: 'En Attente',
            value: summaries?.filter((s: any) => s.status === 'DRAFT').length || 0,
            icon: Clock,
            color: 'bg-orange-500',
        },
    ];

    return (
        <div className="space-y-12 pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-foreground">Dashboard</h1>
                    <p className="text-muted-foreground mt-2 text-lg">Bienvenue sur votre espace de travail intelligent.</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <Button
                        onClick={handleSync}
                        disabled={syncMutation.isPending}
                        className="h-12 px-6 rounded-xl font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 flex items-center gap-2 group"
                    >
                        <RefreshCw className={`h-5 w-5 ${syncMutation.isPending ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
                        {syncMutation.isPending ? 'Synchronisation...' : 'Synchroniser maintenant'}
                    </Button>
                    {syncError && (
                        <div className="flex items-center gap-2 text-red-500 text-xs font-bold animate-in fade-in slide-in-from-top-2">
                            <AlertCircle className="h-3 w-3" />
                            {syncError}
                        </div>
                    )}
                </div>
            </div>

            {/* Stats */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <motion.div
                            key={stat.name}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
                        >
                            <Card className="border-none shadow-xl shadow-foreground/5 bg-gradient-to-br from-card to-muted/20 relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
                                <div className={`absolute top-0 right-0 p-3 opacity-10 group-hover:scale-125 transition-transform duration-500`}>
                                    <Icon className="h-16 w-16" />
                                </div>
                                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                                    <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">{stat.name}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-4xl font-black">{stat.value}</div>
                                    <div className={`mt-4 h-1 w-12 rounded-full ${stat.color} shadow-lg shadow-current/20`} />
                                </CardContent>
                            </Card>
                        </motion.div>
                    );
                })}
            </div>

            <div className="grid gap-12 lg:grid-cols-12">
                {/* Courses */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-black tracking-tight">Mes Cours</h2>
                        <Link to="/courses" className="text-sm font-bold text-primary hover:underline">Voir tout</Link>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2">
                        {courses?.slice(0, 4).map((course: any, index: number) => (
                            <motion.div
                                key={course.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Link to={`/courses/${course.id}`}>
                                    <Card className="hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 border-border/50 group overflow-hidden">
                                        <CardHeader className="relative">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                                            <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors">{course.name}</CardTitle>
                                            {course.section && <CardDescription className="font-medium">{course.section}</CardDescription>}
                                        </CardHeader>
                                        <CardContent>
                                            <div className="flex items-center gap-6 text-sm">
                                                <div className="flex items-center gap-1.5 font-semibold">
                                                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                                                    {course._count?.contents || 0} contenus
                                                </div>
                                                <div className="flex items-center gap-1.5 font-semibold">
                                                    <span className="h-2 w-2 rounded-full bg-purple-500" />
                                                    {course._count?.summaries || 0} résumés
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Recent Summaries */}
                <div className="lg:col-span-4 space-y-6">
                    <h2 className="text-2xl font-black tracking-tight">Résumés Récents</h2>
                    <div className="space-y-4">
                        {summaries?.slice(0, 3).map((summary: any, index: number) => (
                            <motion.div
                                key={summary.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 + 0.4 }}
                            >
                                <Link to={`/summaries/${summary.id}`}>
                                    <Card className="hover:shadow-xl transition-all duration-300 border-border/50 group bg-card/50">
                                        <CardContent className="p-5">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="min-w-0 flex-1">
                                                    <h3 className="text-base font-bold truncate group-hover:text-primary transition-colors">{summary.title}</h3>
                                                    <p className="text-xs font-semibold text-muted-foreground mt-1 truncate">{summary.course?.name}</p>
                                                </div>
                                                <span
                                                    className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-black tracking-widest uppercase ${summary.status === 'APPROVED'
                                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30'
                                                        : summary.status === 'REVIEWED'
                                                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30'
                                                            : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30'
                                                        }`}
                                                >
                                                    {summary.status}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-3 line-clamp-2 font-medium leading-relaxed italic">"{summary.shortText}"</p>
                                            <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3">
                                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
                                                    <Clock className="h-3 w-3" />
                                                    {formatDateTime(summary.createdAt)}
                                                </div>
                                                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors">
                                                    <FileText className="h-3 w-3 text-primary group-hover:text-white" />
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
