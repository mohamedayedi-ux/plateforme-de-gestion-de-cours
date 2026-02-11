import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { summariesApi } from '@/lib/api';
import { useNotificationStore } from '@/stores/notificationStore';

export const useSummaries = (courseId?: string) => {
    return useQuery({
        queryKey: courseId ? ['summaries', 'course', courseId] : ['summaries'],
        queryFn: async () => {
            const response = await summariesApi.getSummaries(courseId);
            return response.data;
        },
    });
};

export const useSummary = (id: string) => {
    return useQuery({
        queryKey: ['summaries', id],
        queryFn: async () => {
            const response = await summariesApi.getSummary(id);
            return response.data;
        },
        enabled: !!id,
    });
};

export const useUpdateSummary = () => {
    const queryClient = useQueryClient();
    const { addToast } = useNotificationStore();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) =>
            summariesApi.updateSummary(id, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['summaries', variables.id] });
            queryClient.invalidateQueries({ queryKey: ['summaries'] });
            addToast({
                title: 'Résumé mis à jour',
                description: 'Les modifications ont été enregistrées',
            });
        },
    });
};

export const useRegenerateSummary = () => {
    const queryClient = useQueryClient();
    const { addToast } = useNotificationStore();

    return useMutation({
        mutationFn: (id: string) => summariesApi.regenerateSummary(id),
        onSuccess: () => {
            addToast({
                title: 'Régénération en cours',
                description: 'Le résumé sera régénéré dans quelques instants',
            });
        },
    });
};

export const useApproveSummary = () => {
    const queryClient = useQueryClient();
    const { addToast } = useNotificationStore();

    return useMutation({
        mutationFn: (id: string) => summariesApi.approveSummary(id),
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['summaries', id] });
            queryClient.invalidateQueries({ queryKey: ['summaries'] });
            addToast({
                title: 'Résumé approuvé',
                description: 'Le résumé a été approuvé avec succès',
            });
        },
    });
};
