import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CardItem } from './CardItem';
import { useBoardStore } from '@/store/boardStore';
import { apiError } from '@/lib/api';
import { cn } from '@/lib/utils';

export function Column({ list, onAddCard, onEditCard }) {
  const { setNodeRef, isOver } = useDroppable({ id: list.id, data: { type: 'list', list } });
  const { renameList, removeList } = useBoardStore();
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(list.title);

  const overLimit = list.cardLimit != null && list.cards.length > list.cardLimit;

  async function commitTitle() {
    setEditingTitle(false);
    const next = title.trim();
    if (!next || next === list.title) {
      setTitle(list.title);
      return;
    }
    try {
      await renameList(list.id, next);
    } catch (err) {
      toast.error(apiError(err));
      setTitle(list.title);
    }
  }

  async function handleDeleteList() {
    if (!window.confirm(`¿Eliminar la lista "${list.title}" y sus tarjetas?`)) return;
    try {
      await removeList(list.id);
      toast.success('Lista eliminada');
    } catch (err) {
      toast.error(apiError(err));
    }
  }

  return (
    <div className="flex w-72 flex-shrink-0 flex-col rounded-lg bg-blue-200/80 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        {editingTitle ? (
          <Input
            value={title}
            maxLength={30}
            autoFocus
            onChange={(e) => setTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => e.key === 'Enter' && commitTitle()}
            className="h-8"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditingTitle(true)}
            className="truncate text-left text-sm font-semibold"
            title="Doble clic para renombrar"
          >
            {list.title}
          </button>
        )}
        <div className="flex items-center gap-1">
          <span className={cn('rounded bg-background px-1.5 text-xs text-muted-foreground', overLimit && 'bg-destructive text-destructive-foreground')}>
            {list.cards.length}{list.cardLimit != null ? `/${list.cardLimit}` : ''}
          </span>
          <Button type="button" variant="ghost" size="icon" onClick={handleDeleteList} aria-label={`Eliminar lista ${list.title}`}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={cn('flex min-h-[60px] flex-1 flex-col gap-2 overflow-y-auto rounded-md p-1 transition-colors', isOver && 'bg-accent')}
      >
        <SortableContext items={list.cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {list.cards.map((card) => (
            <CardItem key={card.id} card={card} onEdit={onEditCard} />
          ))}
        </SortableContext>
        {list.cards.length === 0 && (
          <p className="px-1 py-4 text-center text-xs text-muted-foreground">Sin tarjetas</p>
        )}
      </div>

      <Button type="button" variant="ghost" className="mt-2 justify-start" onClick={() => onAddCard(list.id)}>
        <Plus className="h-4 w-4" /> Añadir tarjeta
      </Button>
    </div>
  );
}
