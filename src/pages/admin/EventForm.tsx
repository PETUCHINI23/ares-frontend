import { useState } from 'react';
import type { FormEvent } from 'react';
import type { EventInput, TicketEvent } from '../../api/types';
import Notice from '../../components/Notice';
import { CATEGORIES, CATEGORY_LABELS, toLocalInput } from '../../utils/format';

export default function EventForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: TicketEvent;
  onSubmit: (data: EventInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? '').trim();
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        title: text('title'),
        description: text('description'),
        category: text('category') as EventInput['category'],
        venue: text('venue'),
        city: text('city'),
        date: new Date(text('date')).toISOString(),
        price: Number(text('price')),
        capacity: Number(text('capacity')),
        imageUrl: text('imageUrl') || undefined,
      });
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <form className="form form--grid" onSubmit={submit}>
      <label className="field field--wide">
        <span>Título</span>
        <input name="title" defaultValue={initial?.title} minLength={3} maxLength={120} required />
      </label>
      <label className="field field--wide">
        <span>Descripción</span>
        <textarea name="description" rows={3} defaultValue={initial?.description} minLength={10} required />
      </label>
      <label className="field">
        <span>Categoría</span>
        <select name="category" defaultValue={initial?.category ?? 'CONCIERTO'}>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{CATEGORY_LABELS[cat]}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Fecha y hora</span>
        <input name="date" type="datetime-local" defaultValue={initial ? toLocalInput(initial.date) : ''} required />
      </label>
      <label className="field">
        <span>Recinto</span>
        <input name="venue" defaultValue={initial?.venue} required />
      </label>
      <label className="field">
        <span>Ciudad</span>
        <input name="city" defaultValue={initial?.city ?? 'Saltillo'} required />
      </label>
      <label className="field">
        <span>Precio por boleto (MXN)</span>
        <input name="price" type="number" min={0} step="0.01" defaultValue={initial?.price} required />
      </label>
      <label className="field">
        <span>Capacidad</span>
        <input
          name="capacity"
          type="number"
          min={Math.max(1, initial?.ticketsSold ?? 1)}
          step={1}
          defaultValue={initial?.capacity}
          required
        />
      </label>
      <label className="field field--wide">
        <span>URL de imagen (opcional)</span>
        <input name="imageUrl" type="url" defaultValue={initial?.imageUrl ?? ''} />
      </label>
      {error && <div className="field--wide"><Notice tone="error">{error}</Notice></div>}
      <div className="actions field--wide">
        <button className="btn btn--ink" type="submit" disabled={saving}>
          {saving ? 'Guardando…' : initial ? 'Guardar cambios' : 'Crear evento'}
        </button>
        <button className="btn btn--ghost" type="button" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
}
