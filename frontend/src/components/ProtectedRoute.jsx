import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuthStore();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-muted-foreground">Cargando…</div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
