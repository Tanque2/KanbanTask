import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Pencil, Trash2, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import { Badge, PRIORITY_LABEL } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, cn } from '@/lib/utils';
import { useBoardStore } from '@/store/boardStore';
import { apiError } from '@/lib/api';

export function CardItem({ card, onEdit }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', card },
  });
  const { toggleCardCompleted, removeCard } = useBoardStore();

  const style = { transform: CSS.Translate.toString(transform), transition, opacity: isDragging ? 0.4 : 1 };
  const overdue = card.dueDate && !card.completed && new Date(card.dueDate) < new Date();

  async function handleDelete() {
    if (!window.confirm(`¿Eliminar la tarjeta "${card.title}"?`)) return;
    try {
      await removeCard(card.id);
      toast.success('Tarjeta eliminada');
    } catch (err) {
      toast.error(apiError(err));
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group rounded-md border bg-background p-3 shadow-soft',
        card.completed && 'opacity-70',
      )}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          className="mt-0.5 cursor-grab touch-none text-muted-foreground hover:text-foreground"
          aria-label="Arrastrar tarjeta"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <input
          type="checkbox"
          checked={card.completed}
          onChange={(e) => toggleCardCompleted(card.id, e.target.checked)}
          className="mt-1"
          aria-label={card.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
        />

        <div className="min-w-0 flex-1">
          <p className={cn('break-words text-sm font-medium', card.completed && 'line-through')}>{card.title}</p>
          {card.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{card.description}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <Badge variant={card.priority} title={`Prioridad: ${PRIORITY_LABEL[card.priority]}`}>
              {PRIORITY_LABEL[card.priority]}
            </Badge>
            {card.dueDate && (
              <span className={cn('inline-flex items-center gap-1 text-xs', overdue ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
                <Calendar className="h-3 w-3" />
                {formatDate(card.dueDate)}
              </span>
            )}
            {card.labels?.map((l) => (
              <Badge key={l} variant="outline">{l}</Badge>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button type="button" variant="ghost" size="icon" onClick={() => onEdit(card)} aria-label="Editar tarjeta">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon" onClick={handleDelete} aria-label="Eliminar tarjeta">
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    </div>
  );
}
