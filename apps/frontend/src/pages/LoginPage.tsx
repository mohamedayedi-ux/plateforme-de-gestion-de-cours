import { motion } from 'framer-motion';
import { Sparkles, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
    const handleGoogleLogin = () => {
        // Redirect to backend Google OAuth
        window.location.href = '/api/auth/google';
    };

    const handleDemoLogin = () => {
        // Redirect to backend demo login
        window.location.href = '/api/auth/demo';
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900 via-slate-900 to-black p-6 overflow-hidden relative">
            {/* Animated Background Elements */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-pulse" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-secondary/20 rounded-full blur-[80px]" />

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="w-full max-w-lg relative z-10"
            >
                <Card className="border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary via-secondary to-primary" />

                    <CardHeader className="text-center space-y-6 pt-12 pb-8">
                        <motion.div
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="relative inline-block mx-auto"
                        >
                            <div className="mx-auto h-24 w-24 rounded-3xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-2xl shadow-primary/40 rotate-12 hover:rotate-0 transition-transform duration-500">
                                <BookOpen className="h-12 w-12 text-white -rotate-12 group-hover:rotate-0 transition-transform" />
                            </div>
                        </motion.div>

                        <div className="space-y-2">
                            <CardTitle className="text-4xl font-black tracking-tight text-white mb-2">
                                Companion
                            </CardTitle>
                            <CardDescription className="text-slate-300 text-lg font-medium">
                                L'intelligence artificielle au service de vos cours.
                            </CardDescription>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-6 px-10 pb-12">
                        <div className="grid gap-4">
                            <Button
                                onClick={handleDemoLogin}
                                className="w-full h-14 text-base font-bold rounded-2xl bg-gradient-to-r from-primary to-indigo-600 text-white hover:opacity-90 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
                            >
                                <Sparkles className="mr-2 h-5 w-5 text-yellow-300 fill-yellow-300/20" />
                                Entrer en Mode Démo (Recommandé)
                            </Button>

                            <Button
                                onClick={handleGoogleLogin}
                                variant="outline"
                                className="w-full h-14 text-base font-bold rounded-2xl border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition-all focus:ring-0"
                            >
                                <svg className="mr-3 h-5 w-5 opacity-50 text-white" viewBox="0 0 24 24">
                                    <path
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                        fill="currentColor"
                                    />
                                    <path
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        fill="currentColor"
                                    />
                                    <path
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                                        fill="currentColor"
                                    />
                                    <path
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                        fill="currentColor"
                                    />
                                </svg>
                                Se connecter avec Google
                            </Button>
                        </div>

                        <div className="flex items-center justify-center space-x-2 text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mt-8">
                            <span className="h-px w-8 bg-slate-800" />
                            <span>Secured by Companion</span>
                            <span className="h-px w-8 bg-slate-800" />
                        </div>
                    </CardContent>
                </Card>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="mt-12 flex justify-center gap-8 text-slate-500 font-bold text-[10px] uppercase tracking-widest"
                >
                    <div className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-primary" /> Résumés IA
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-secondary" /> PDFs Automatiques
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}
