import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { LayoutGrid, LogOut, PanelRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';

export function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    toast.success('Sesión cerrada. ¡Vuelve pronto!');
    navigate('/');
  }

  return (
    <header className="flex items-center justify-between border-b bg-background px-4 py-3 shadow-soft">
      <div className="flex items-center gap-2 font-semibold">
        <LayoutGrid className="h-5 w-5 text-primary" />
        <span>KanbanTask</span>
      </div>
      <div className="flex items-center gap-2">
        {onToggleSidebar && (
          <Button variant="outline" size="sm" onClick={onToggleSidebar} aria-label="Mostrar u ocultar el panel de resumen">
            <PanelRight className="h-4 w-4" />
            <span className="hidden sm:inline">Resumen</span>
          </Button>
        )}
        <span className="hidden text-sm text-muted-foreground sm:inline">{user?.email}</span>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Cerrar sesión</span>
        </Button>
      </div>
    </header>
  );
}
