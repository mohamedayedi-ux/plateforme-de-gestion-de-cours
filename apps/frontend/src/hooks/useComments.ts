import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { commentsApi } from '@/lib/api';
import { useNotificationStore } from '@/stores/notificationStore';

export const useComments = (summaryId: string) => {
    return useQuery({
        queryKey: ['comments', summaryId],
        queryFn: async () => {
            const response = await commentsApi.getComments(summaryId);
            return response.data;
        },
        enabled: !!summaryId,
    });
};

export const useCreateComment = () => {
    const queryClient = useQueryClient();
    const { addToast } = useNotificationStore();

    return useMutation({
        mutationFn: (data: { summaryId: string; body: string; anchor?: string }) =>
            commentsApi.createComment(data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['comments', variables.summaryId] });
            addToast({
                title: 'Commentaire ajouté',
                description: 'Votre commentaire a été publié avec succès',
            });
        },
    });
};

export const useResolveComment = (summaryId: string) => {
    const queryClient = useQueryClient();
    const { addToast } = useNotificationStore();

    return useMutation({
        mutationFn: (id: string) => commentsApi.resolveComment(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['comments', summaryId] });
            addToast({
                title: 'Commentaire résolu',
                description: 'Le commentaire a été marqué comme résolu',
            });
        },
    });
};

export const useDeleteComment = (summaryId: string) => {
    const queryClient = useQueryClient();
    const { addToast } = useNotificationStore();

    return useMutation({
        mutationFn: (id: string) => commentsApi.deleteComment(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['comments', summaryId] });
            addToast({
                title: 'Commentaire supprimé',
                description: 'Le commentaire a été supprimé',
            });
        },
    });
};
