import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Column } from './Column';
import { CardItem } from './CardItem';
import { CardModal } from './CardModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useBoardStore } from '@/store/boardStore';
import { apiError } from '@/lib/api';

export function Board() {
  const { lists, addList, moveCard } = useBoardStore();
  const [activeCard, setActiveCard] = useState(null);
  const [modal, setModal] = useState(null);
  const [newListTitle, setNewListTitle] = useState('');
  const [addingList, setAddingList] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const findCard = (id) => {
    for (const l of lists) {
      const c = l.cards.find((card) => card.id === id);
      if (c) return { card: c, list: l };
    }
    return null;
  };

  function handleDragStart({ active }) {
    setActiveCard(findCard(active.id)?.card ?? null);
  }

  function handleDragEnd({ active, over }) {
    setActiveCard(null);
    if (!over) return;
    const source = findCard(active.id);
    if (!source) return;

    let targetList = lists.find((l) => l.id === over.id);
    let targetIndex;
    if (targetList) {
      targetIndex = targetList.cards.length;
    } else {
      const overInfo = findCard(over.id);
      if (!overInfo) return;
      targetList = overInfo.list;
      targetIndex = targetList.cards.findIndex((c) => c.id === over.id);
    }

    const sameSpot = source.list.id === targetList.id && source.list.cards[targetIndex]?.id === active.id;
    if (sameSpot) return;
    moveCard(active.id, targetList.id, targetIndex);
  }

  async function handleCreateList(e) {
    e.preventDefault();
    const title = newListTitle.trim();
    if (!title) return;
    setAddingList(true);
    try {
      await addList(title);
      setNewListTitle('');
      toast.success('Lista creada con éxito');
    } catch (err) {
      toast.error(apiError(err, 'No se pudo crear la lista'));
    } finally {
      setAddingList(false);
    }
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveCard(null)}
      >
        <div className="flex h-full items-start gap-4 overflow-x-auto p-4">
          {lists.map((list) => (
            <Column
              key={list.id}
              list={list}
              onAddCard={(listId) => setModal({ listId, card: null })}
              onEditCard={(card) => setModal({ listId: card.listId, card })}
            />
          ))}

          <form onSubmit={handleCreateList} className="flex w-72 flex-shrink-0 flex-col gap-2 rounded-lg bg-blue-200/60 p-3">
            <label htmlFor="new-list" className="text-sm font-medium">Añadir lista</label>
            <Input
              id="new-list"
              value={newListTitle}
              maxLength={30}
              placeholder="Título de la lista"
              onChange={(e) => setNewListTitle(e.target.value)}
            />
            <Button type="submit" variant="outline" disabled={addingList || !newListTitle.trim()}>
              <Plus className="h-4 w-4" /> Crear lista
            </Button>
          </form>
        </div>

        <DragOverlay>{activeCard ? <CardItem card={activeCard} onEdit={() => {}} /> : null}</DragOverlay>
      </DndContext>

      {modal && (
        <CardModal
          open
          onClose={() => setModal(null)}
          listId={modal.listId}
          card={modal.card}
        />
      )}
    </>
  );
}
