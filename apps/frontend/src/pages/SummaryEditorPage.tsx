import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useSummary, useUpdateSummary, useApproveSummary, useRegenerateSummary } from '@/hooks/useSummaries';
import { useComments, useCreateComment, useResolveComment, useDeleteComment } from '@/hooks/useComments';
import { useSummaryHistory, useRestoreVersion } from '@/hooks/useSummaryHistory';
import { pdfApi } from '@/lib/api';
import {
    Download,
    Check,
    RefreshCw,
    ArrowLeft,
    Edit3,
    FileText,
    Lightbulb,
    HelpCircle,
    Trophy,
    MessageSquare,
    Send,
    Trash2,
    CheckCircle2,
    History,
    RotateCcw,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useNotificationStore } from '@/stores/notificationStore';

export default function SummaryEditorPage() {
    const { summaryId } = useParams<{ summaryId: string }>();
    const navigate = useNavigate();
    const { data: summary, isLoading } = useSummary(summaryId!);
    const updateMutation = useUpdateSummary();
    const approveMutation = useApproveSummary();
    const regenerateMutation = useRegenerateSummary();

    const [isEditing, setIsEditing] = useState(false);
    const [editedText, setEditedText] = useState('');
    const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
    const [showResults, setShowResults] = useState(false);
    const [newComment, setNewComment] = useState('');
    const [activeTab, setActiveTab] = useState<'content' | 'history'>('content');
    const [expandedVersion, setExpandedVersion] = useState<string | null>(null);

    const { data: comments, isLoading: isLoadingComments } = useComments(summaryId!);
    const { data: history, isLoading: isLoadingHistory } = useSummaryHistory(summaryId!);
    const restoreMutation = useRestoreVersion(summaryId!);
    const createCommentMutation = useCreateComment();
    const resolveCommentMutation = useResolveComment(summaryId!);
    const deleteCommentMutation = useDeleteComment(summaryId!);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!summary) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <FileText className="h-16 w-16 text-muted-foreground/20 mb-4" />
                <h2 className="text-2xl font-bold">Résumé non trouvé</h2>
                <Button variant="link" onClick={() => navigate(-1)} className="mt-2">
                    Retourner aux cours
                </Button>
            </div>
        );
    }

    // Parse keywords and quiz from JSON strings
    const keywords = typeof summary.keywords === 'string'
        ? JSON.parse(summary.keywords)
        : (summary.keywords || []);

    const quiz = typeof summary.quizJson === 'string'
        ? JSON.parse(summary.quizJson)
        : (summary.quizJson || []);

    const handleEdit = () => {
        setEditedText(summary.longTextMarkdown);
        setIsEditing(true);
    };

    const { addToast } = useNotificationStore();

    const handleSave = () => {
        updateMutation.mutate({
            id: summaryId!,
            data: { longTextMarkdown: editedText },
        }, {
            onSuccess: () => {
                setIsEditing(false);
                addToast({
                    title: "Succès",
                    description: "Le résumé a été mis à jour.",
                });
            }
        });
    };

    const handleAddComment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        createCommentMutation.mutate({
            summaryId: summaryId!,
            body: newComment,
        }, {
            onSuccess: () => {
                setNewComment('');
            }
        });
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div
            className="space-y-8 pb-20"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            {/* Header / Navigation */}
            <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate(-1)}
                        className="rounded-full hover:bg-primary/10 hover:text-primary mt-1"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <Badge variant="outline" className="text-[10px] uppercase tracking-widest font-bold px-2 py-0 border-primary/30 text-primary">
                                {summary.status}
                            </Badge>
                            <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                                VERSION {summary.version}
                            </span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight">{summary.title}</h1>
                        <p className="text-muted-foreground font-medium">{summary.course.name}</p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-3">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="font-bold gap-2 text-muted-foreground hover:text-primary transition-colors"
                        onClick={() => regenerateMutation.mutate(summaryId!)}
                        disabled={regenerateMutation.isPending}
                    >
                        <RefreshCw className={`h-4 w-4 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} />
                        Régénérer
                    </Button>

                    {summary.status !== 'APPROVED' && (
                        <Button
                            variant="secondary"
                            size="sm"
                            className="font-bold gap-2 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-none px-4"
                            onClick={() => approveMutation.mutate(summaryId!)}
                        >
                            <Check className="h-4 w-4" />
                            Approuver
                        </Button>
                    )}

                    <Button
                        size="sm"
                        className="font-bold gap-2 px-4 shadow-lg shadow-primary/20"
                        onClick={() => pdfApi.downloadPdf(summaryId!)}
                    >
                        <Download className="h-4 w-4" />
                        Télécharger PDF
                    </Button>
                </div>
            </motion.div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Main Content Area */}
                <motion.div variants={itemVariants} className="lg:col-span-2 space-y-8">
                    <Card className="border-none shadow-xl shadow-foreground/5 overflow-hidden">
                        <CardHeader className="bg-muted/30 border-b pb-4">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-5 w-5 text-primary" />
                                        Synthèse Détaillée
                                    </CardTitle>
                                    <CardDescription>Consultez et éditez le contenu structuré par l'IA</CardDescription>
                                </div>
                                {!isEditing && activeTab === 'content' && (
                                    <Button variant="ghost" size="sm" onClick={handleEdit} className="text-primary hover:bg-primary/10 gap-2 font-bold">
                                        <Edit3 className="h-4 w-4" />
                                        Éditer
                                    </Button>
                                )}
                            </div>

                            <div className="flex gap-2 p-1 bg-muted/20 rounded-xl w-fit">
                                <Button
                                    variant={activeTab === 'content' ? 'secondary' : 'ghost'}
                                    size="sm"
                                    className="rounded-lg font-bold px-6 h-9"
                                    onClick={() => setActiveTab('content')}
                                >
                                    <FileText className="h-4 w-4 mr-2" />
                                    Contenu
                                </Button>
                                <Button
                                    variant={activeTab === 'history' ? 'secondary' : 'ghost'}
                                    size="sm"
                                    className="rounded-lg font-bold px-6 h-9"
                                    onClick={() => setActiveTab('history')}
                                >
                                    <History className="h-4 w-4 mr-2" />
                                    Historique
                                    {history && history.length > 0 && (
                                        <Badge variant="secondary" className="ml-2 bg-primary/10 text-primary border-none h-5 px-1.5 flex items-center justify-center">
                                            {history.length}
                                        </Badge>
                                    )}
                                </Button>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-8">
                            {activeTab === 'content' ? (
                                isEditing ? (
                                    <div className="space-y-4">
                                        <textarea
                                            className="w-full min-h-[500px] p-6 border-2 border-primary/20 rounded-2xl focus:border-primary focus:ring-0 transition-all font-mono text-sm leading-relaxed"
                                            value={editedText}
                                            onChange={e => setEditedText(e.target.value)}
                                            placeholder="Le contenu du résumé en Markdown..."
                                        />
                                        <div className="flex gap-3 justify-end">
                                            <Button variant="outline" className="rounded-xl px-6 font-bold" onClick={() => setIsEditing(false)}>
                                                Annuler
                                            </Button>
                                            <Button className="rounded-xl px-8 font-bold shadow-lg shadow-primary/20" onClick={handleSave} disabled={updateMutation.isPending}>
                                                {updateMutation.isPending ? 'Enregistrement...' : 'Sauvegarder'}
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-black prose-p:leading-relaxed prose-a:text-primary">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {summary.longTextMarkdown}
                                        </ReactMarkdown>
                                    </div>
                                )
                            ) : (
                                <div className="space-y-4">
                                    {isLoadingHistory ? (
                                        <div className="py-20 text-center">
                                            <RotateCcw className="h-8 w-8 animate-spin mx-auto text-primary opacity-50" />
                                            <p className="mt-4 text-sm text-muted-foreground">Chargement de l'historique...</p>
                                        </div>
                                    ) : history?.length === 0 ? (
                                        <div className="py-20 text-center opacity-40">
                                            <History className="h-12 w-12 mx-auto mb-4" />
                                            <p className="font-bold">Aucune version précédente</p>
                                            <p className="text-sm">Les modifications seront archivées ici.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {history?.map((version: any) => (
                                                <div key={version.id} className="border rounded-2xl overflow-hidden transition-all hover:border-primary/30">
                                                    <div className="p-4 bg-muted/20 flex items-center justify-between">
                                                        <div className="flex items-center gap-4">
                                                            <div className="h-10 w-10 rounded-xl bg-background flex flex-col items-center justify-center border shadow-sm shrink-0">
                                                                <span className="text-[10px] font-black leading-none">v{version.version}</span>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-bold">Version {version.version}</p>
                                                                <p className="text-[11px] text-muted-foreground">
                                                                    {new Date(version.createdAt).toLocaleString('fr-FR')}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="font-bold text-primary gap-2"
                                                                onClick={() => setExpandedVersion(expandedVersion === version.id ? null : version.id)}
                                                            >
                                                                {expandedVersion === version.id ? 'Masquer' : 'Voir l\'aperçu'}
                                                                {expandedVersion === version.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="font-bold gap-2 rounded-lg"
                                                                onClick={() => restoreMutation.mutate(version.id)}
                                                                disabled={restoreMutation.isPending}
                                                            >
                                                                <RotateCcw className="h-3 w-3" />
                                                                Restaurer
                                                            </Button>
                                                        </div>
                                                    </div>
                                                    {expandedVersion === version.id && (
                                                        <motion.div
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: 'auto', opacity: 1 }}
                                                            className="p-6 bg-background border-t"
                                                        >
                                                            <div className="prose prose-sm prose-slate dark:prose-invert max-w-none line-clamp-[15] opacity-80 pointer-events-none">
                                                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                                    {version.longTextMarkdown}
                                                                </ReactMarkdown>
                                                            </div>
                                                            <div className="mt-4 pt-4 border-t flex justify-center">
                                                                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground italic">Aperçu limité de la version archivée</p>
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Quiz Section */}
                    {quiz && quiz.length > 0 && (
                        <Card className="border-none shadow-xl shadow-foreground/5 overflow-hidden bg-primary/5">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-2 text-primary">
                                            <Trophy className="h-5 w-5" />
                                            Quiz de Révision
                                        </CardTitle>
                                        <CardDescription>Testez vos connaissances sur ce chapitre</CardDescription>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-primary font-bold"
                                        onClick={() => {
                                            setQuizAnswers({});
                                            setShowResults(false);
                                        }}
                                    >
                                        Réinitialiser
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-10 pt-6">
                                {quiz.map((q: any, idx: number) => (
                                    <div key={idx} className="space-y-4">
                                        <div className="flex items-start gap-4">
                                            <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold shrink-0 mt-0.5 shadow-lg shadow-primary/20">
                                                {idx + 1}
                                            </div>
                                            <h4 className="font-bold text-lg leading-tight">{q.question}</h4>
                                        </div>

                                        <div className="grid gap-3 pl-12">
                                            {q.options.map((opt: string) => {
                                                const isSelected = quizAnswers[idx] === opt;
                                                const isCorrect = opt === q.correctAnswer;
                                                let variantClass = "border-2 hover:border-primary/50 transition-all text-left px-4 py-3 rounded-xl font-medium";

                                                if (isSelected) {
                                                    variantClass = "border-primary bg-primary/10 text-primary " + variantClass;
                                                }

                                                if (showResults) {
                                                    if (isCorrect) variantClass = "border-emerald-500 bg-emerald-50 text-emerald-700 " + variantClass;
                                                    else if (isSelected) variantClass = "border-red-500 bg-red-50 text-red-700 " + variantClass;
                                                }

                                                return (
                                                    <button
                                                        key={opt}
                                                        disabled={showResults}
                                                        onClick={() => setQuizAnswers(prev => ({ ...prev, [idx]: opt }))}
                                                        className={variantClass}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-primary' : 'border-muted-foreground/30'}`}>
                                                                {isSelected && <div className="h-2.5 w-2.5 rounded-full bg-primary" />}
                                                            </div>
                                                            {opt}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <AnimatePresence>
                                            {showResults && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    className="pl-12"
                                                >
                                                    <div className="p-4 rounded-xl bg-muted/50 border text-sm italic">
                                                        <span className="font-bold text-emerald-600 block mb-1">💡 Explication :</span>
                                                        {q.explanation || "La réponse correcte est : " + q.correctAnswer}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ))}

                                <div className="flex justify-center pt-4">
                                    <Button
                                        className="rounded-full px-12 font-black text-lg h-14 shadow-2xl shadow-primary/30"
                                        onClick={() => setShowResults(true)}
                                        disabled={Object.keys(quizAnswers).length < quiz.length || showResults}
                                    >
                                        Vérifier mes réponses
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Comments Section */}
                    <Card className="border-none shadow-xl shadow-foreground/5 overflow-hidden">
                        <CardHeader className="bg-muted/30 border-b">
                            <CardTitle className="flex items-center gap-2">
                                <MessageSquare className="h-5 w-5 text-primary" />
                                Commentaires & Collaboration
                            </CardTitle>
                            <CardDescription>Échangez avec vos collaborateurs pour améliorer ce résumé</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-6">
                            {/* Comment Form */}
                            <form onSubmit={handleAddComment} className="flex gap-3">
                                <div className="flex-1">
                                    <textarea
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Ajouter un commentaire..."
                                        className="w-full min-h-[80px] p-3 rounded-xl border-2 border-muted bg-muted/20 focus:border-primary/30 focus:bg-background transition-all text-sm resize-none"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    className="rounded-xl h-auto aspect-square p-4"
                                    disabled={!newComment.trim() || createCommentMutation.isPending}
                                >
                                    <Send className={`h-5 w-5 ${createCommentMutation.isPending ? 'animate-pulse' : ''}`} />
                                </Button>
                            </form>

                            {/* Comments List */}
                            <div className="space-y-4">
                                {isLoadingComments ? (
                                    <div className="py-10 text-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto"></div>
                                    </div>
                                ) : comments?.length === 0 ? (
                                    <div className="py-10 text-center space-y-2 opacity-40">
                                        <MessageSquare className="h-10 w-10 mx-auto" />
                                        <p className="text-sm font-medium">Aucun commentaire pour le moment.</p>
                                    </div>
                                ) : (
                                    comments?.map((comment: any) => (
                                        <motion.div
                                            key={comment.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className={`p-4 rounded-2xl border transition-all group ${comment.resolved ? 'bg-muted/30 border-transparent opacity-60' : 'bg-background border-muted/50 shadow-sm hover:shadow-md'}`}
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex items-start gap-3">
                                                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                                                        {comment.user.name?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="font-bold text-sm">{comment.user.name}</span>
                                                            <span className="text-[10px] text-muted-foreground">{new Date(comment.createdAt).toLocaleDateString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                                                            {comment.resolved && <Badge variant="secondary" className="text-[9px] h-4 px-1">Résolu</Badge>}
                                                        </div>
                                                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{comment.body}</p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {!comment.resolved && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 rounded-full text-emerald-600 hover:bg-emerald-50"
                                                            onClick={() => resolveCommentMutation.mutate(comment.id)}
                                                            title="Marquer comme résolu"
                                                        >
                                                            <CheckCircle2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 rounded-full text-red-500 hover:bg-red-50"
                                                        onClick={() => deleteCommentMutation.mutate(comment.id)}
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Sidebar Info */}
                <motion.div variants={itemVariants} className="space-y-8">
                    {/* Key Info */}
                    <Card className="border-none shadow-xl shadow-foreground/5 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-3 opacity-20">
                            <Lightbulb className="h-20 w-20" />
                        </div>
                        <CardHeader>
                            <CardTitle className="text-xl font-bold flex items-center gap-2">
                                <HelpCircle className="h-5 w-5" />
                                Résumé Court
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm font-medium leading-relaxed opacity-90">
                                {summary.shortText}
                            </p>
                        </CardContent>
                    </Card>

                    {/* Keywords */}
                    {keywords && keywords.length > 0 && (
                        <Card className="border-none shadow-xl shadow-foreground/5">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-lg font-bold">Mots-clés stratégiques</CardTitle>
                                <CardDescription>Concepts clés abordés dans ce résumé</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    {keywords.map((keyword: string) => (
                                        <Badge
                                            key={keyword}
                                            className="px-3 py-1 bg-muted hover:bg-primary/20 hover:text-primary transition-colors text-foreground border-none rounded-lg text-xs font-bold"
                                        >
                                            {keyword}
                                        </Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* System Info */}
                    <Card className="border-none shadow-xl shadow-foreground/5 overflow-hidden">
                        <CardHeader className="pb-3 border-b bg-muted/30">
                            <CardTitle className="text-lg font-bold">Détails Système</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-4">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground font-medium">Statut du Résumé</span>
                                <Badge variant="secondary" className="font-bold uppercase text-[10px]">{summary.status}</Badge>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground font-medium">Version actuelle</span>
                                <span className="font-black">v{summary.version}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground font-medium">Généré le</span>
                                <span className="font-bold">{new Date(summary.createdAt).toLocaleDateString('fr-FR')}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground font-medium">PDFs Archives</span>
                                <span className="font-bold">{summary.pdfs?.length || 0}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground font-medium">Commentaires</span>
                                <span className="font-bold">{comments?.length || 0}</span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Action Card */}
                    <Card className="border-2 border-dashed border-primary/20 bg-primary/5 p-6 flex flex-col items-center text-center">
                        <Download className="h-10 w-10 text-primary mb-3" />
                        <h4 className="font-bold text-lg mb-1">Besoin d'aide ?</h4>
                        <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                            Ce résumé a été généré par l'IA. Si vous trouvez des erreurs, vous pouvez les corriger manuellement.
                        </p>
                        <Button variant="outline" size="sm" className="w-full font-bold border-primary/30 text-primary hover:bg-primary/10" onClick={handleEdit}>
                            Éditer maintenant
                        </Button>
                    </Card>
                </motion.div>
            </div >
        </motion.div >
    );
}
