import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { summariesApi } from '@/lib/api';
import { useNotificationStore } from '@/stores/notificationStore';

export const useSummaryHistory = (summaryId: string) => {
    return useQuery({
        queryKey: ['summaries', 'history', summaryId],
        queryFn: async () => {
            const response = await summariesApi.getHistory(summaryId);
            return response.data;
        },
        enabled: !!summaryId,
    });
};

export const useRestoreVersion = (summaryId: string) => {
    const queryClient = useQueryClient();
    const { addToast } = useNotificationStore();

    return useMutation({
        mutationFn: (versionId: string) => summariesApi.restoreVersion(summaryId, versionId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['summaries', summaryId] });
            queryClient.invalidateQueries({ queryKey: ['summaries', 'history', summaryId] });
            addToast({
                title: "Version restaurée",
                description: "Le contenu a été restauré à partir de la version sélectionnée.",
            });
        },
    });
};
