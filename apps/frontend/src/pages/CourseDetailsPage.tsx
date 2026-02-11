import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCourseContents, useCourses } from '@/hooks/useCourses';
import { useSummaries } from '@/hooks/useSummaries';
import { formatDateTime } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { FileText, Download, BookOpen, Clock, ChevronRight, GraduationCap, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { classroomApi, pdfApi } from '@/lib/api';
import { useState } from 'react';
import PdfViewer from '@/components/PdfViewer';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export default function CourseDetailsPage() {
    const { courseId } = useParams<{ courseId: string }>();
    const { data: courses, isLoading: coursesLoading } = useCourses();
    const { data: contents, isLoading: contentsLoading } = useCourseContents(courseId!);
    const { data: summaries, isLoading: summariesLoading } = useSummaries(courseId);

    const course = courses?.find((c: any) => c.id === courseId);
    
    const [pdfViewer, setPdfViewer] = useState<{
        isOpen: boolean;
        url: string;
        title: string;
        downloadUrl?: string;
    }>({
        isOpen: false,
        url: '',
        title: '',
    });

    const openPdfViewer = (url: string, title: string, downloadUrl?: string) => {
        setPdfViewer({
            isOpen: true,
            url,
            title,
            downloadUrl,
        });
    };

    const closePdfViewer = () => {
        setPdfViewer(prev => ({ ...prev, isOpen: false }));
    };

    if (coursesLoading || contentsLoading || summariesLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1
        }
    };

    return (
        <motion.div
            className="space-y-10 pb-10"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            {/* Header section with course info */}
            <motion.div variants={itemVariants} className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary/10 via-background to-background border p-8 md:p-12">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-primary/20 rounded-lg text-primary">
                                <GraduationCap className="h-6 w-6" />
                            </div>
                            <Badge variant="secondary" className="font-bold">Google Classroom</Badge>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground mb-4">
                            {course?.name || 'Détails du Cours'}
                        </h1>
                        <p className="text-muted-foreground text-lg max-w-2xl">
                            Retrouvez ici l'ensemble des contenus synchronisés et les résumés intelligents générés par l'IA.
                        </p>
                    </div>
                </div>
                <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
            </motion.div>

            <div className="grid gap-10 lg:grid-cols-5">
                {/* Left side: Contents list */}
                <motion.div variants={itemVariants} className="lg:col-span-3 space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <BookOpen className="h-6 w-6 text-primary" />
                                Flux de Contenus
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">Annonces et supports de cours</p>
                        </div>
                        <Badge variant="outline" className="h-6">{contents?.length || 0} items</Badge>
                    </div>

                    <div className="grid gap-4">
                        {contents?.length === 0 ? (
                            <Card className="border-dashed border-2 flex flex-col items-center justify-center p-12 text-center bg-muted/20">
                                <BookOpen className="h-12 w-12 text-muted-foreground/30 mb-4" />
                                <h3 className="text-lg font-semibold">Aucun contenu trouvé</h3>
                                <p className="text-sm text-muted-foreground max-w-xs mt-2">
                                    Synchronisez le cours depuis le dashboard pour importer les données.
                                </p>
                            </Card>
                        ) : (
                            contents?.map((content: any) => (
                                (() => {
                                    const title = `${content.title || ''}`.toLowerCase();
                                    const isCorrection = /(corrig|correction)/i.test(title);
                                    const isTd = /\btd\b/i.test(title);
                                    const isExercice = /(exercice|exercices)/i.test(title);
                                    const highlightTag = isCorrection ? 'CORRECTION' : (isTd ? 'TD' : (isExercice ? 'EXERCICE' : null));

                                    let drivePdfFileId: string | null = null;
                                    let pdfMaterialUrl: string | null = null;
                                    try {
                                        const materialsRaw = content.materials;
                                        const materials = typeof materialsRaw === 'string' ? JSON.parse(materialsRaw) : (materialsRaw || []);
                                        if (Array.isArray(materials)) {
                                            const pdfLink = materials.find((m: any) =>
                                                m?.type === 'link' && typeof m?.url === 'string' && m.url.toLowerCase().includes('.pdf'),
                                            );
                                            if (pdfLink?.url) {
                                                const url = `${pdfLink.url}`;
                                                drivePdfFileId = url.match(/drive\.google\.com\/file\/d\/([^/]+)/i)?.[1]
                                                    || url.match(/[?&]id=([^&]+)/i)?.[1]
                                                    || null;
                                                pdfMaterialUrl = drivePdfFileId ? null : url;
                                            } else {
                                                const drivePdf = materials.find((m: any) =>
                                                    m?.type === 'driveFile' && typeof m?.id === 'string' && /\.pdf\b/i.test(`${m?.title || ''}`),
                                                );
                                                if (drivePdf?.id) {
                                                    drivePdfFileId = drivePdf.id;
                                                }
                                            }
                                        }
                                    } catch {
                                        drivePdfFileId = null;
                                        pdfMaterialUrl = null;
                                    }

                                    return (
                                <motion.div key={content.id} variants={itemVariants} whileHover={{ scale: 1.01 }}>
                                    <Card className="overflow-hidden border-border/50 hover:border-primary/50 transition-colors group">
                                        <div className="p-5">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="space-y-1 flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Badge className="bg-muted hover:bg-muted text-foreground border-none text-[10px] uppercase font-bold tracking-wider px-2 py-0">
                                                            {content.type}
                                                        </Badge>
                                                        {highlightTag && (
                                                            <Badge className="bg-primary/10 hover:bg-primary/10 text-primary border-none text-[10px] uppercase font-bold tracking-wider px-2 py-0">
                                                                {highlightTag}
                                                            </Badge>
                                                        )}
                                                        <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
                                                            <Clock className="h-3 w-3" />
                                                            {formatDateTime(content.createdAt)}
                                                        </span>
                                                    </div>
                                                    <h3 className="font-bold text-lg group-hover:text-primary transition-colors leading-tight">
                                                        {content.title}
                                                    </h3>
                                                    {content.body && (
                                                        <p className="text-sm text-muted-foreground line-clamp-3 mt-2 leading-relaxed">
                                                            {content.body}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 self-start shrink-0">
                                                    {(drivePdfFileId || pdfMaterialUrl) && (
                                                        <>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="h-8 px-3 rounded-lg font-bold gap-2"
                                                                onClick={() => {
                                                                    const url = drivePdfFileId 
                                                                        ? classroomApi.viewDriveFile(drivePdfFileId)
                                                                        : pdfMaterialUrl!;
                                                                    const downloadUrl = drivePdfFileId
                                                                        ? `${API_URL}/classroom/drive/files/${drivePdfFileId}`
                                                                        : pdfMaterialUrl!;
                                                                    openPdfViewer(url, content.title, downloadUrl);
                                                                }}
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                                Voir
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                className="h-8 px-3 rounded-lg font-bold gap-2"
                                                                onClick={() => {
                                                                    if (drivePdfFileId) {
                                                                        classroomApi.downloadDriveFile(drivePdfFileId);
                                                                        return;
                                                                    }
                                                                    if (pdfMaterialUrl) {
                                                                        window.open(pdfMaterialUrl, '_blank');
                                                                    }
                                                                }}
                                                            >
                                                                <Download className="h-4 w-4" />
                                                                PDF
                                                            </Button>
                                                        </>
                                                    )}
                                                    {content.alternateLink && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 px-3 rounded-lg font-bold"
                                                            onClick={() => window.open(content.alternateLink, '_blank')}
                                                        >
                                                            Ouvrir
                                                        </Button>
                                                    )}
                                                    <div className="p-2 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
                                                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                </motion.div>
                                    );
                                })()
                            ))
                        )}
                    </div>
                </motion.div>

                {/* Right side: Summaries list */}
                <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <FileText className="h-6 w-6 text-primary" />
                                Résumés IA
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">Synthèses et quiz auto-générés</p>
                        </div>
                        <Badge variant="outline" className="h-6">{summaries?.length || 0} résumés</Badge>
                    </div>

                    <div className="space-y-4">
                        {summaries?.length === 0 ? (
                            <Card className="border-dashed border-2 flex flex-col items-center justify-center p-12 text-center bg-muted/20">
                                <FileText className="h-12 w-12 text-muted-foreground/30 mb-4" />
                                <h3 className="text-lg font-semibold">Aucun résumé</h3>
                                <p className="text-sm text-muted-foreground max-w-xs mt-2">
                                    Les résumés apparaîtront automatiquement après la synchronisation du contenu.
                                </p>
                            </Card>
                        ) : (
                            summaries?.map((summary: any) => (
                                <motion.div key={summary.id} variants={itemVariants} whileHover={{ x: 5 }}>
                                    <Link key={summary.id} to={`/summaries/${summary.id}`}>
                                        <Card className="hover:shadow-xl hover:shadow-primary/5 transition-all cursor-pointer border-border/50 hover:border-primary group">
                                            <CardHeader className="pb-3">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="space-y-1.5 flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <Badge variant="outline" className="text-[10px] uppercase tracking-widest font-bold px-2 py-0">
                                                                {summary.status}
                                                            </Badge>
                                                            <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                                                                v{summary.version}
                                                            </span>
                                                        </div>
                                                        <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">
                                                            {summary.title}
                                                        </CardTitle>
                                                        <CardDescription className="line-clamp-2 text-xs leading-relaxed">
                                                            {summary.shortText}
                                                        </CardDescription>
                                                    </div>
                                                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                                        <FileText className="h-5 w-5" />
                                                    </div>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="flex items-center justify-between border-t pt-4 gap-3">
                                                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest flex items-center gap-1.5">
                                                        <Clock className="h-3 w-3" />
                                                        {formatDateTime(summary.createdAt)}
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        {summary._count?.pdfs > 0 ? (
                                                            <>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    className="h-8 px-3 rounded-lg font-bold gap-2"
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        const viewUrl = pdfApi.viewPdf(summary.id);
                                                                        const downloadUrl = `${API_URL}/pdf/summaries/${summary.id}`;
                                                                        openPdfViewer(viewUrl, summary.title, downloadUrl);
                                                                    }}
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                    Voir
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    className="h-8 px-3 rounded-lg font-bold gap-2"
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        pdfApi.downloadPdf(summary.id);
                                                                    }}
                                                                >
                                                                    <Download className="h-4 w-4" />
                                                                    PDF
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <Badge className="bg-muted hover:bg-muted text-muted-foreground border-none flex items-center gap-1 text-[10px] px-2 py-0.5 font-bold">
                                                                PDF
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                </motion.div>
                            ))
                        )}
                    </div>
                </motion.div>
            </div>
            
            {/* PDF Viewer Modal */}
            <PdfViewer
                isOpen={pdfViewer.isOpen}
                onClose={closePdfViewer}
                pdfUrl={pdfViewer.url}
                title={pdfViewer.title}
                downloadUrl={pdfViewer.downloadUrl}
            />
        </motion.div>
    );
}
