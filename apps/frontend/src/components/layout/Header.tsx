import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useSync } from '@/hooks/useCourses';
import { NotificationCenter } from '../NotificationCenter';

interface User {
    name: string;
    role: string;
}

export default function Header() {
    const { user, logout } = useAuth() as { user: User | null; logout: () => void };
    const syncMutation = useSync();

    return (
        <header className="sticky top-0 z-10 border-b border-border/50 bg-background/80 backdrop-blur-md px-4 md:px-8 h-20 flex items-center">
            <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
                <div className="flex items-center space-x-4">
                    <Button
                        variant="secondary"
                        size="sm"
                        className="rounded-xl font-semibold shadow-sm"
                        disabled={syncMutation.isPending}
                        onClick={() => syncMutation.mutate()}
                    >
                        <RefreshCw
                            className={cn('h-4 w-4 mr-2', syncMutation.isPending && 'animate-spin')}
                        />
                        Synchroniser
                    </Button>
                </div>

                <div className="flex items-center space-x-6">
                    <NotificationCenter />

                    <div className="flex items-center space-x-4 border-l border-border/50 pl-6">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold text-foreground leading-none">{user?.name}</p>
                            <p className="text-[10px] uppercase tracking-wider font-bold text-primary mt-1">{user?.role}</p>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/5 font-semibold"
                            onClick={() => logout()}
                        >
                            Déconnexion
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    );
}

function cn(...args: any[]) {
    return args.filter(Boolean).join(' ');
}
