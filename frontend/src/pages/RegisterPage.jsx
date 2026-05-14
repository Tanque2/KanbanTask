import { useNavigate, Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { AuthForm } from '@/components/AuthForm';
import { apiError } from '@/lib/api';

export function RegisterPage() {
  const { user, loading, register } = useAuthStore();
  const navigate = useNavigate();

  if (!loading && user) return <Navigate to="/board" replace />;

  async function handleSubmit(email, password) {
    try {
      await register(email, password);
      toast.success('Cuenta creada. ¡Bienvenido a KanbanTask!');
      navigate('/board');
    } catch (err) {
      throw new Error(apiError(err, 'No se pudo completar el registro'));
    }
  }

  return <AuthForm mode="register" onSubmit={handleSubmit} />;
}
