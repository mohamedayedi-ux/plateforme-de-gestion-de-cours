import { motion } from 'framer-motion';
import { BookOpen, Search, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCourses } from '@/hooks/useCourses';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

export default function CourseListPage() {
    const { data: courses, isLoading } = useCourses();
    const [searchQuery, setSearchQuery] = useState('');

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    const filteredCourses = courses?.filter((course: any) =>
        course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.section?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-8 pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-foreground">Mes Cours</h1>
                    <p className="text-muted-foreground mt-2 text-lg">Retrouvez l'ensemble de vos cours synchronisés.</p>
                </div>
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher un cours..."
                        className="pl-10 h-12 bg-card/50 border-border/50 focus:ring-primary/20 rounded-xl"
                        value={searchQuery}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredCourses?.map((course: any, index: number) => (
                    <motion.div
                        key={course.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                    >
                        <Link to={`/courses/${course.id}`}>
                            <Card className="h-full hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 border-border/50 group overflow-hidden flex flex-col">
                                <CardHeader className="relative">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                                    <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors">{course.name}</CardTitle>
                                    {course.section && <CardDescription className="font-medium">{course.section}</CardDescription>}
                                </CardHeader>
                                <CardContent className="flex-1 flex flex-col justify-between">
                                    <div className="flex items-center gap-6 text-sm mb-6">
                                        <div className="flex items-center gap-1.5 font-semibold">
                                            <span className="h-2 w-2 rounded-full bg-blue-500" />
                                            {course._count?.contents || 0} contenus
                                        </div>
                                        <div className="flex items-center gap-1.5 font-semibold">
                                            <span className="h-2 w-2 rounded-full bg-purple-500" />
                                            {course._count?.summaries || 0} résumés
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-border/50 flex items-center justify-between text-primary font-bold text-sm">
                                        <span>Accéder au cours</span>
                                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    </motion.div>
                ))}
            </div>

            {filteredCourses?.length === 0 && (
                <div className="text-center py-24 bg-card/30 rounded-3xl border-2 border-dashed border-border/50">
                    <div className="bg-primary/10 h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold">Aucun cours trouvé</h3>
                    <p className="text-muted-foreground mt-2">Essayez de modifier votre recherche ou de synchroniser vos cours.</p>
                </div>
            )}
        </div>
    );
}
