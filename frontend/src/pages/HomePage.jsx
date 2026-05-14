import { Link } from 'react-router-dom';
import { LayoutGrid, MoveHorizontal, PanelRight, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';

const FEATURES = [
  { icon: LayoutGrid, title: 'Tablero visual', text: 'Organiza tus tareas en columnas: pendientes, en progreso y completadas.' },
  { icon: MoveHorizontal, title: 'Arrastrar y soltar', text: 'Cambia el estado de una tarea simplemente moviéndola entre listas.' },
  { icon: PanelRight, title: 'Panel de resumen', text: 'Consulta tu progreso, próximas tareas y estadísticas de la semana.' },
  { icon: CheckCircle2, title: 'Sin fricción', text: 'Minimalista, personal y guardado automático. Empieza en minutos.' },
];

export function HomePage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2 font-semibold">
          <LayoutGrid className="h-5 w-5 text-primary" />
          KanbanTask
        </div>
        <nav className="flex items-center gap-2">
          {user ? (
            <Link to="/board"><Button>Ir a mi tablero</Button></Link>
          ) : (
            <>
              <Link to="/login"><Button variant="ghost">Iniciar sesión</Button></Link>
              <Link to="/register"><Button>Registrarse</Button></Link>
            </>
          )}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-6">
        <section className="py-16 text-center">
          <span className="mb-4 inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
            Kanban personal · minimalista
          </span>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Tu Kanban personal, <span className="text-primary">simple y visual</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            KanbanTask te ayuda a ver de un vistazo qué tienes pendiente, qué estás haciendo y qué has
            terminado. Sin equipos, sin notificaciones invasivas, sin curva de aprendizaje.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link to={user ? '/board' : '/register'}>
              <Button size="lg">{user ? 'Ir a mi tablero' : 'Empezar gratis'}</Button>
            </Link>
            {!user && (
              <Link to="/login"><Button size="lg" variant="outline">Ya tengo cuenta</Button></Link>
            )}
          </div>
        </section>

        <section className="grid gap-6 pb-20 sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-lg border bg-background p-6 shadow-soft">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t px-6 py-6 text-center text-sm text-muted-foreground">
        KanbanTask · Proyecto Intermodular · CFGS DAW · IES Leopoldo Queipo
      </footer>
    </div>
  );
}
