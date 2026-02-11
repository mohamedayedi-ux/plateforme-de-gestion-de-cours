import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, Network, Brain, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Mes Cours', href: '/courses', icon: BookOpen },
    { name: 'Knowledge Map', href: '/knowledge-map', icon: Network },
    { name: 'Study Mode', href: '/study-mode', icon: Brain },
    { name: 'Admin', href: '/admin', icon: Settings },
];

export default function Sidebar() {
    const location = useLocation();

    return (
        <div className="hidden md:flex md:w-72 md:flex-col shrink-0 border-r border-border/50 bg-card/50 backdrop-blur-xl">
            <div className="flex-1 flex flex-col pt-8 pb-4">
                <div className="flex items-center flex-shrink-0 px-6 mb-10">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mr-3 shadow-lg shadow-primary/20">
                        <span className="text-white font-bold text-xl">C</span>
                    </div>
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">Companion</h1>
                </div>
                <nav className="flex-1 px-4 space-y-2">
                    {navigation.map(item => {
                        const Icon = item.icon;
                        const isActive = location.pathname.startsWith(item.href);
                        return (
                            <Link
                                key={item.name}
                                to={item.href}
                                className={cn(
                                    'group flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200',
                                    isActive
                                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-[1.02]'
                                        : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                                )}
                            >
                                <Icon className={cn('mr-3 h-5 w-5 flex-shrink-0', isActive ? 'text-white' : 'group-hover:text-primary')} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
}
