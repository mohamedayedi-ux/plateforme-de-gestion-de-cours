import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useSummaries } from '@/hooks/useSummaries';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Network, BookOpen } from 'lucide-react';

export default function KnowledgeMapPage() {
    const { data: summaries, isLoading } = useSummaries();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    // Extract all keywords and their associated summaries
    const keywordMap: Record<string, { summaries: any[], count: number }> = {};

    summaries?.forEach((summary: any) => {
        const keywords = typeof summary.keywords === 'string'
            ? JSON.parse(summary.keywords)
            : (summary.keywords || []);

        keywords.forEach((word: string) => {
            if (!keywordMap[word]) {
                keywordMap[word] = { summaries: [], count: 0 };
            }
            keywordMap[word].summaries.push(summary);
            keywordMap[word].count += 1;
        });
    });

    const sortedKeywords = Object.entries(keywordMap)
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 30); // Show top 30 concepts

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05 }
        }
    };

    return (
        <motion.div
            className="space-y-10 pb-20"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500/10 via-background to-background border p-8 md:p-12">
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-600">
                            <Network className="h-6 w-6" />
                        </div>
                        <Badge variant="outline" className="text-indigo-600 border-indigo-200">Visualisation</Badge>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
                        Knowledge Map
                    </h1>
                    <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
                        Explorez les connexions entre les concepts clés de vos différents cours.
                        Plus une bulle est grande, plus le concept revient souvent dans vos synthèses.
                    </p>
                </div>
                <div className="absolute top-0 right-0 -mr-20 -mt-20 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl animate-pulse" />
            </div>

            <div className="grid gap-8 lg:grid-cols-4">
                <div className="lg:col-span-3">
                    <Card className="border-none shadow-xl shadow-foreground/5 bg-muted/20 min-h-[600px] relative overflow-hidden flex items-center justify-center p-12">
                        <div className="flex flex-wrap items-center justify-center gap-6 relative z-10 max-w-4xl">
                            {sortedKeywords.length === 0 ? (
                                <div className="text-center space-y-4">
                                    <Lightbulb className="h-16 w-16 text-muted-foreground/20 mx-auto" />
                                    <h3 className="text-xl font-bold">En attente de données</h3>
                                    <p className="text-muted-foreground max-w-xs mx-auto">
                                        Synchronisez vos cours pour que l'IA puisse extraire les concepts et générer votre carte.
                                    </p>
                                </div>
                            ) : (
                                sortedKeywords.map(([word, data], idx) => {
                                    const size = Math.min(Math.max(data.count * 15, 60), 160);
                                    const fontSize = Math.min(Math.max(data.count * 2, 12), 24);

                                    return (
                                        <motion.div
                                            key={word}
                                            initial={{ scale: 0, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            transition={{
                                                type: 'spring',
                                                stiffness: 100,
                                                delay: idx * 0.05
                                            }}
                                            whileHover={{ scale: 1.1, zIndex: 50 }}
                                            className="relative group cursor-pointer"
                                            style={{ width: size, height: size }}
                                        >
                                            <div
                                                className="absolute inset-0 rounded-full bg-white shadow-lg border-2 border-indigo-100 flex items-center justify-center text-center p-4 hover:border-indigo-500 hover:shadow-indigo-500/20 transition-all duration-300"
                                            >
                                                <span
                                                    className="font-black text-indigo-900 leading-tight"
                                                    style={{ fontSize: `${fontSize}px` }}
                                                >
                                                    {word}
                                                </span>
                                            </div>

                                            {/* Tooltip on hover */}
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-48 bg-white rounded-xl shadow-2xl border p-3 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-300 z-50">
                                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Présent dans :</p>
                                                {data.summaries.slice(0, 3).map((s: any, i: number) => (
                                                    <div key={i} className="flex items-center gap-2 mb-1">
                                                        <BookOpen className="h-3 w-3 text-indigo-500 shrink-0" />
                                                        <p className="text-[10px] font-medium line-clamp-1">{s.course.name}</p>
                                                    </div>
                                                ))}
                                                {data.summaries.length > 3 && (
                                                    <p className="text-[9px] text-muted-foreground italic mt-1">
                                                        + {data.summaries.length - 3} autres sources
                                                    </p>
                                                )}
                                            </div>
                                        </motion.div>
                                    );
                                })
                            )}
                        </div>

                        {/* Background subtle grid/mesh */}
                        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                            <svg width="100%" height="100%">
                                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
                                </pattern>
                                <rect width="100%" height="100%" fill="url(#grid)" />
                            </svg>
                        </div>
                    </Card>
                </div>

                <div className="space-y-8">
                    <Card className="border-none shadow-xl shadow-foreground/5 overflow-hidden">
                        <CardHeader className="bg-indigo-500 p-6 text-white">
                            <CardTitle className="flex items-center gap-2">
                                <Trophy className="h-5 w-5" />
                                Top Concepts
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="space-y-4">
                                {sortedKeywords.slice(0, 5).map(([word, data], i) => (
                                    <div key={word} className="flex items-center justify-between group">
                                        <div className="flex items-center gap-3">
                                            <div className="h-6 w-6 rounded bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xs ring-1 ring-indigo-100">
                                                {i + 1}
                                            </div>
                                            <span className="font-bold text-sm group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{word}</span>
                                        </div>
                                        <Badge variant="secondary" className="font-bold text-[10px]">{data.count} cours</Badge>
                                    </div>
                                ))}
                                {sortedKeywords.length === 0 && (
                                    <p className="text-sm text-muted-foreground italic text-center py-4">
                                        Aucun concept identifié.
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl shadow-foreground/5 bg-indigo-50/50">
                        <CardHeader>
                            <CardTitle className="text-lg">Analyses Thématiques</CardTitle>
                            <CardDescription>Comprenez la structure de vos connaissances.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-4 bg-white rounded-xl shadow-sm border border-indigo-100">
                                <h4 className="font-bold text-xs uppercase tracking-widest text-indigo-600 mb-2">Diversité</h4>
                                <p className="text-sm">Vous avez exploré <span className="font-black">{Object.keys(keywordMap).length}</span> concepts uniques à travers vos cours.</p>
                            </div>
                            <div className="p-4 bg-white rounded-xl shadow-sm border border-indigo-100">
                                <h4 className="font-bold text-xs uppercase tracking-widest text-indigo-600 mb-2">Centralité</h4>
                                <p className="text-sm">Le concept de <span className="font-black">"{sortedKeywords[0]?.[0] || '...'}"</span> semble être le point central de vos études actuelles.</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </motion.div>
    );
}

const Trophy = ({ className }: { className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24" height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
);
