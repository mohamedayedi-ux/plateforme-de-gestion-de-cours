import React from 'react';
import { Bell, Check, Trash2, Info, MessageSquare, AlertTriangle } from 'lucide-react';
import { useNotifications, useUnreadCount, useMarkAsRead, useMarkAllRead } from '@/hooks/useNotifications';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export const NotificationCenter = () => {
    const navigate = useNavigate();
    const { data: notifications, isLoading } = useNotifications();
    const { data: unreadCount = 0 } = useUnreadCount();
    const markAsReadMutation = useMarkAsRead();
    const markAllReadMutation = useMarkAllRead();

    const handleNotificationClick = (notification: any) => {
        if (!notification.read) {
            markAsReadMutation.mutate(notification.id);
        }
        if (notification.link) {
            navigate(notification.link);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'COMMENT_ADDED':
            case 'comment':
                return <MessageSquare className="h-4 w-4 text-blue-500" />;
            case 'warning':
                return <AlertTriangle className="h-4 w-4 text-amber-500" />;
            default:
                return <Info className="h-4 w-4 text-primary" />;
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative rounded-full hover:bg-muted transition-colors">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[10px] font-black items-center justify-center text-white">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0 rounded-2xl overflow-hidden shadow-2xl border-none">
                <div className="p-4 bg-muted/30 border-b flex items-center justify-between">
                    <h3 className="font-bold text-sm">Notifications</h3>
                    {unreadCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs font-bold text-primary hover:bg-primary/10"
                            onClick={() => markAllReadMutation.mutate()}
                        >
                            Tout marquer comme lu
                        </Button>
                    )}
                </div>
                <ScrollArea className="h-[400px]">
                    {isLoading ? (
                        <div className="p-8 text-center text-sm text-muted-foreground">
                            Chargement...
                        </div>
                    ) : notifications?.length === 0 ? (
                        <div className="p-8 text-center">
                            <Bell className="h-8 w-8 mx-auto mb-2 text-muted-foreground opacity-20" />
                            <p className="text-sm font-medium text-muted-foreground">Aucune notification</p>
                        </div>
                    ) : (
                        <div className="flex flex-col">
                            {notifications?.map((notification: any) => (
                                <button
                                    key={notification.id}
                                    onClick={() => handleNotificationClick(notification)}
                                    className={`flex items-start gap-3 p-4 text-left transition-colors hover:bg-muted/50 border-b last:border-0 ${!notification.read ? 'bg-primary/5' : ''}`}
                                >
                                    <div className={`mt-1 h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${!notification.read ? 'bg-primary/10' : 'bg-muted'}`}>
                                        {getIcon(notification.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm leading-tight ${!notification.read ? 'font-bold' : 'font-medium'}`}>
                                            {notification.title}
                                        </p>
                                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                                            {notification.message}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground mt-2 font-medium">
                                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, locale: fr })}
                                        </p>
                                    </div>
                                    {!notification.read && (
                                        <div className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0 shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                </ScrollArea>
                <DropdownMenuSeparator className="m-0" />
                <div className="p-2 bg-muted/10">
                    <Button variant="ghost" className="w-full h-8 text-xs font-bold text-muted-foreground">
                        Voir tout l'historique
                    </Button>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
