import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true, // Important for cookies
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response interceptor for error handling
api.interceptors.response.use(
    response => response,
    async error => {
        if (error.response?.status === 401) {
            // Try to refresh token
            try {
                await api.post('/auth/refresh');
                // Retry the original request
                return api(error.config);
            } catch (refreshError) {
                // Redirect to login
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    },
);

export default api;

// API functions
export const authApi = {
    getMe: () => api.get('/auth/me'),
    logout: () => api.post('/auth/logout'),
};

export const coursesApi = {
    getCourses: () => api.get('/sync/courses'),
    getCourseContents: (courseId: string) => api.get(`/sync/courses/${courseId}/contents`),
    syncCourses: () => api.post('/sync/run'),
};

export const classroomApi = {
    downloadDriveFile: (fileId: string) => {
        window.open(`${API_URL}/classroom/drive/files/${fileId}`, '_blank');
    },
    viewDriveFile: (fileId: string) => {
        return `${API_URL}/classroom/drive/files/${fileId}`;
    },
};

export const summariesApi = {
    getSummaries: (courseId?: string) =>
        api.get('/summaries', { params: courseId ? { courseId } : {} }),
    getSummary: (id: string) => api.get(`/summaries/${id}`),
    updateSummary: (id: string, data: any) => api.patch(`/summaries/${id}`, data),
    regenerateSummary: (id: string) => api.post(`/summaries/${id}/regenerate`),
    approveSummary: (id: string) => api.post(`/summaries/${id}/approve`),
    getHistory: (id: string) => api.get(`/summaries/${id}/history`),
    restoreVersion: (summaryId: string, versionId: string) => api.post(`/summaries/${summaryId}/restore/${versionId}`),
};

export const commentsApi = {
    getComments: (summaryId: string) => api.get(`/comments/summaries/${summaryId}`),
    createComment: (data: { summaryId: string; body: string; anchor?: string }) =>
        api.post('/comments', data),
    updateComment: (id: string, body: string) => api.patch(`/comments/${id}`, { body }),
    resolveComment: (id: string) => api.patch(`/comments/${id}/resolve`),
    deleteComment: (id: string) => api.delete(`/comments/${id}`),
};

export const notificationsApi = {
    getNotifications: () => api.get('/notifications'),
    getUnreadCount: () => api.get('/notifications/unread-count'),
    markAsRead: (id: string) => api.patch(`/notifications/${id}/read`),
    markAllAsRead: () => api.patch('/notifications/mark-all-read'),
    deleteNotification: (id: string) => api.delete(`/notifications/${id}`),
};

export const pdfApi = {
    downloadPdf: (summaryId: string, version?: number) => {
        const params = version ? `?version=${version}` : '';
        window.open(`${API_URL}/pdf/summaries/${summaryId}${params}`, '_blank');
    },
    viewPdf: (summaryId: string, version?: number) => {
        const params = version ? `?version=${version}` : '';
        return `${API_URL}/pdf/summaries/${summaryId}${params}`;
    },
};
