import { useMemo } from 'react';
import { X, TrendingUp, ListChecks, CalendarClock } from 'lucide-react';
import { useBoardStore } from '@/store/boardStore';
import { Button } from '@/components/ui/button';
import { Badge, PRIORITY_LABEL } from '@/components/ui/badge';
import { formatDate, cn } from '@/lib/utils';
import { computeSummary } from '@/lib/summary';

export function Sidebar({ open, onClose }) {
  const lists = useBoardStore((s) => s.lists);
  const summary = useMemo(() => computeSummary(lists), [lists]);

  if (!open) return null;

  return (
    <aside className="flex w-80 flex-shrink-0 flex-col gap-4 overflow-y-auto border-l bg-background p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Resumen</h2>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar panel">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <section className="rounded-lg border p-3">
        <div className="mb-1 flex items-center gap-2 text-sm font-medium">
          <TrendingUp className="h-4 w-4 text-primary" /> Progreso general
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-all" style={{ width: `${summary.progress}%` }} />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {summary.totals.completed} de {summary.totals.cards} tareas completadas ({summary.progress}%)
        </p>
      </section>

      <section className="rounded-lg border p-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium">
          <ListChecks className="h-4 w-4 text-primary" /> Tareas por lista
        </div>
        <ul className="space-y-1 text-sm">
          {summary.perList.map((l) => (
            <li key={l.listId} className="flex justify-between">
              <span className="truncate">{l.title}</span>
              <span className="text-muted-foreground">{l.count}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-lg border p-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium">
          <CalendarClock className="h-4 w-4 text-primary" /> Próximas tareas
        </div>
        {summary.upcoming.length === 0 ? (
          <p className="text-xs text-muted-foreground">No hay tareas con fecha límite.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {summary.upcoming.map((c) => {
              const overdue = new Date(c.dueDate) < new Date();
              return (
                <li key={c.id} className="flex items-center justify-between gap-2">
                  <span className="truncate">{c.title}</span>
                  <span className="flex items-center gap-1">
                    <Badge variant={c.priority}>{PRIORITY_LABEL[c.priority]}</Badge>
                    <span className={cn('text-xs', overdue ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
                      {formatDate(c.dueDate)}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="rounded-lg border p-3">
        <div className="mb-2 text-sm font-medium">Esta semana</div>
        <div className="flex justify-between text-sm">
          <span>Creadas: <strong>{summary.week.created}</strong></span>
          <span>Completadas: <strong>{summary.week.completed}</strong></span>
        </div>
      </section>
    </aside>
  );
}
