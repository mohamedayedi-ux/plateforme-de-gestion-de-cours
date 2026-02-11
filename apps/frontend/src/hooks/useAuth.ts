import { useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

export const useAuth = () => {
    const { setUser, logout: logoutStore } = useAuthStore();

    const { data, isLoading, error } = useQuery({
        queryKey: ['auth', 'me'],
        queryFn: async () => {
            const response = await authApi.getMe();
            return response.data;
        },
        retry: false,
    });

    useEffect(() => {
        if (data) {
            setUser(data);
        } else if (error) {
            setUser(null);
        }
    }, [data, error, setUser]);

    const logoutMutation = useMutation({
        mutationFn: authApi.logout,
        onSuccess: () => {
            logoutStore();
            window.location.href = '/login';
        },
    });

    return {
        user: data,
        isLoading,
        error,
        logout: logoutMutation.mutate,
    };
};
