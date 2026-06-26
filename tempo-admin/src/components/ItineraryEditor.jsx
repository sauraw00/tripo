import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableItem({ item, index, onChange, onRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: `item-${index}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="itinerary-item">
      <button type="button" className="drag-handle" {...attributes} {...listeners}>
        ⠿
      </button>
      <div className="itinerary-fields">
        <input
          placeholder="Day 1"
          value={item.day}
          onChange={(e) => onChange(index, 'day', e.target.value)}
          required
        />
        <input
          placeholder="Time"
          value={item.time}
          onChange={(e) => onChange(index, 'time', e.target.value)}
        />
        <input
          placeholder="Event title"
          value={item.title}
          onChange={(e) => onChange(index, 'title', e.target.value)}
          required
        />
        <textarea
          rows={2}
          placeholder="Description (optional)"
          value={item.description}
          onChange={(e) => onChange(index, 'description', e.target.value)}
        />
      </div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onRemove(index)}>
        ✕
      </button>
    </div>
  );
}

export default function ItineraryEditor({ items, onChange }) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = Number(String(active.id).replace('item-', ''));
    const newIndex = Number(String(over.id).replace('item-', ''));
    const reordered = arrayMove(items, oldIndex, newIndex).map((item, i) => ({
      ...item,
      order: i,
    }));
    onChange(reordered);
  };

  const updateItem = (index, field, value) => {
    const next = items.map((item, i) => (i === index ? { ...item, [field]: value } : item));
    onChange(next);
  };

  const addItem = () => {
    onChange([
      ...items,
      { day: `Day ${items.length + 1}`, title: '', description: '', time: '', order: items.length },
    ]);
  };

  const removeItem = (index) => {
    onChange(items.filter((_, i) => i !== index).map((item, i) => ({ ...item, order: i })));
  };

  return (
    <div className="itinerary-editor">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={items.map((_, i) => `item-${i}`)}
          strategy={verticalListSortingStrategy}
        >
          {items.map((item, index) => (
            <SortableItem
              key={`item-${index}`}
              item={item}
              index={index}
              onChange={updateItem}
              onRemove={removeItem}
            />
          ))}
        </SortableContext>
      </DndContext>
      <button type="button" className="btn btn-ghost btn-sm" onClick={addItem}>
        + Add Itinerary Point
      </button>
    </div>
  );
}
