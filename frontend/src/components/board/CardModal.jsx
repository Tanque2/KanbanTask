import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useBoardStore } from '@/store/boardStore';
import { toDateInputValue } from '@/lib/utils';
import { apiError } from '@/lib/api';

const PRIORITIES = [
  { value: 'ALTA', label: 'Alta' },
  { value: 'MEDIA', label: 'Media' },
  { value: 'BAJA', label: 'Baja' },
];

export function CardModal({ open, onClose, listId, card }) {
  const isEdit = Boolean(card);
  const { addCard, updateCard } = useBoardStore();

  const [title, setTitle] = useState(card?.title ?? '');
  const [description, setDescription] = useState(card?.description ?? '');
  const [priority, setPriority] = useState(card?.priority ?? 'MEDIA');
  const [dueDate, setDueDate] = useState(toDateInputValue(card?.dueDate));
  const [labelsText, setLabelsText] = useState((card?.labels ?? []).join(', '));
  const [saving, setSaving] = useState(false);

  const parsedLabels = labelsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const titleError = !title.trim() ? 'El título es obligatorio' : title.length > 120 ? 'Máximo 120 caracteres' : null;
  const descError = description.length > 500 ? 'Máximo 500 caracteres' : null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (titleError || descError) return;
    setSaving(true);
    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      labels: parsedLabels,
    };
    try {
      if (isEdit) {
        await updateCard(card.id, payload);
        toast.success('Tarjeta actualizada con éxito');
      } else {
        await addCard(listId, payload);
        toast.success('Tarjeta creada con éxito');
      }
      onClose();
    } catch (err) {
      toast.error(apiError(err, 'No se pudo guardar la tarjeta'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title={isEdit ? 'Editar tarjeta' : 'Nueva tarjeta'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="card-title">Título</Label>
          <Input id="card-title" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
          {titleError && <p className="text-xs text-destructive">{titleError}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="card-desc">Descripción</Label>
          <Textarea id="card-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{descError ? <span className="text-destructive">{descError}</span> : 'Opcional'}</span>
            <span>{description.length}/500</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="card-priority">Prioridad</Label>
            <select
              id="card-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="flex h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
            >
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="card-due">Fecha límite</Label>
            <Input id="card-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="card-labels">Etiquetas</Label>
          <Input
            id="card-labels"
            value={labelsText}
            onChange={(e) => setLabelsText(e.target.value)}
            placeholder="trabajo, urgente, personal"
          />
          {parsedLabels.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {parsedLabels.map((l) => (
                <Badge key={l} variant="outline">{l}</Badge>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saving || Boolean(titleError) || Boolean(descError)}>
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
