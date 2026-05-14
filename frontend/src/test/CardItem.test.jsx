import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DndContext } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import { CardItem } from '@/components/board/CardItem';

const card = {
  id: 'c1',
  title: 'Escribir la introducción',
  description: 'Primer borrador del capítulo 1',
  priority: 'ALTA',
  dueDate: null,
  labels: ['tfg', 'urgente'],
  completed: false,
  listId: 'l1',
  position: 0,
};

function renderCard() {
  render(
    <DndContext>
      <SortableContext items={[card.id]}>
        <CardItem card={card} onEdit={() => {}} />
      </SortableContext>
    </DndContext>,
  );
}

describe('CardItem', () => {
  it('muestra el título, la prioridad y las etiquetas', () => {
    renderCard();
    expect(screen.getByText('Escribir la introducción')).toBeInTheDocument();
    expect(screen.getByText('Alta')).toBeInTheDocument();
    expect(screen.getByText('tfg')).toBeInTheDocument();
    expect(screen.getByText('urgente')).toBeInTheDocument();
  });

  it('expone los botones de editar y eliminar', () => {
    renderCard();
    expect(screen.getByRole('button', { name: /editar tarjeta/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /eliminar tarjeta/i })).toBeInTheDocument();
  });
});
