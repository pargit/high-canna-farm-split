"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@/lib/types";
import {
  createCategory,
  deleteCategory,
  reorderCategories,
  updateCategory,
} from "@/lib/admin/actions";

export function CategoryManager({
  businessId,
  categories,
}: {
  businessId: string;
  categories: Category[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(categories);
  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("");
  const [adding, setAdding] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    const res = await createCategory(businessId, newName.trim(), newEmoji.trim(), items.length);
    setAdding(false);
    if (res.error) return toast.error(res.error);
    setNewName("");
    setNewEmoji("");
    toast.success("Category added.");
    router.refresh();
  };

  const onDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = items.findIndex((c) => c.id === active.id);
    const to = items.findIndex((c) => c.id === over.id);
    const next = arrayMove(items, from, to);
    setItems(next); // optimistic
    const res = await reorderCategories(next.map((c) => c.id));
    if (res.error) {
      toast.error(res.error);
      setItems(items);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={items.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <ul className="flex flex-col gap-2">
            {items.map((c) => (
              <CategoryRow key={c.id} category={c} onChanged={() => router.refresh()} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      <form
        onSubmit={add}
        className="flex items-center gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-100"
      >
        <input
          value={newEmoji}
          onChange={(e) => setNewEmoji(e.target.value)}
          placeholder="🍁"
          className="w-14 rounded-lg border border-gray-200 px-2 py-2 text-center text-sm outline-none"
        />
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name"
          className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-interactive-blue"
        />
        <button
          type="submit"
          disabled={adding}
          className="flex items-center gap-1.5 rounded-lg bg-interactive-blue px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {adding ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
          Add
        </button>
      </form>
    </div>
  );
}

function CategoryRow({ category, onChanged }: { category: Category; onChanged: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: category.id,
  });
  const [name, setName] = useState(category.name);
  const [emoji, setEmoji] = useState(category.emoji ?? "");
  const [busy, setBusy] = useState(false);
  const dirty = name !== category.name || emoji !== (category.emoji ?? "");

  const save = async () => {
    setBusy(true);
    const res = await updateCategory(category.id, name.trim(), emoji.trim());
    setBusy(false);
    if (res.error) toast.error(res.error);
    else {
      toast.success("Saved.");
      onChanged();
    }
  };

  const remove = async () => {
    if (!confirm(`Delete "${category.name}" and all its products?`)) return;
    setBusy(true);
    const res = await deleteCategory(category.id);
    setBusy(false);
    if (res.error) toast.error(res.error);
    else {
      toast.success("Category deleted.");
      onChanged();
    }
  };

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
      className="flex items-center gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-100"
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="cursor-grab text-gray-300 hover:text-gray-500"
      >
        <GripVertical size={18} />
      </button>
      <input
        value={emoji}
        onChange={(e) => setEmoji(e.target.value)}
        className="w-12 rounded-lg border border-gray-200 px-2 py-1.5 text-center text-sm outline-none"
      />
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-interactive-blue"
      />
      {dirty && (
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="rounded-lg bg-interactive-blue px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          Save
        </button>
      )}
      <button
        type="button"
        onClick={remove}
        disabled={busy}
        aria-label="Delete category"
        className="text-gray-300 hover:text-red-500"
      >
        <Trash2 size={16} />
      </button>
    </li>
  );
}
