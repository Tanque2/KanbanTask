import { useNavigate, Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { AuthForm } from '@/components/AuthForm';
import { apiError } from '@/lib/api';

export function LoginPage() {
  const { user, loading, login } = useAuthStore();
  const navigate = useNavigate();

  if (!loading && user) return <Navigate to="/board" replace />;

  async function handleSubmit(email, password) {
    try {
      await login(email, password);
      toast.success('¡Bienvenido de nuevo!');
      navigate('/board');
    } catch (err) {
      throw new Error(apiError(err, 'No se pudo iniciar sesión'));
    }
  }

  return <AuthForm mode="login" onSubmit={handleSubmit} />;
}
