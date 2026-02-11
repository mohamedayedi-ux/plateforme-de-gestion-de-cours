import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CourseDetailsPage from './pages/CourseDetailsPage';
import CourseListPage from './pages/CourseListPage';
import SummaryEditorPage from './pages/SummaryEditorPage';
import KnowledgeMapPage from './pages/KnowledgeMapPage';
import StudyModePage from './pages/StudyModePage';
import AdminPage from './pages/AdminPage';

// Layouts
import AppLayout from './components/layout/AppLayout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-lg">Chargement...</div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}

function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <AppLayout />
                    </ProtectedRoute>
                }
            >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="courses" element={<CourseListPage />} />
                <Route path="courses/:courseId" element={<CourseDetailsPage />} />
                <Route path="summaries/:summaryId" element={<SummaryEditorPage />} />
                <Route path="knowledge-map" element={<KnowledgeMapPage />} />
                <Route path="study-mode" element={<StudyModePage />} />
                <Route path="admin" element={<AdminPage />} />
            </Route>
        </Routes>
    );
}

export default App;
