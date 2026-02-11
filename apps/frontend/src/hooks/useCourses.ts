import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { coursesApi } from '@/lib/api';
import { useNotificationStore } from '@/stores/notificationStore';

export const useCourses = () => {
    return useQuery({
        queryKey: ['courses'],
        queryFn: async () => {
            const response = await coursesApi.getCourses();
            return response.data;
        },
    });
};

export const useCourseContents = (courseId: string) => {
    return useQuery({
        queryKey: ['courses', courseId, 'contents'],
        queryFn: async () => {
            const response = await coursesApi.getCourseContents(courseId);
            return response.data;
        },
        enabled: !!courseId,
    });
};

export const useSync = () => {
    const queryClient = useQueryClient();
    const { addToast } = useNotificationStore();

    return useMutation({
        mutationFn: coursesApi.syncCourses,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['courses'] });
            addToast({
                title: 'Synchronisation réussie',
                description: 'Vos cours ont été synchronisés avec Google Classroom',
            });
        },
        onError: () => {
            addToast({
                title: 'Erreur de synchronisation',
                description: 'Une erreur est survenue lors de la synchronisation',
                variant: 'destructive',
            });
        },
    });
};
