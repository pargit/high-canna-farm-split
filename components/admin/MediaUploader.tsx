"use client";

import { useRef, useState } from "react";
import Image from "next/image";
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
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import imageCompression from "browser-image-compression";
import { createClient } from "@/lib/supabase/client";
import { isVideo } from "@/lib/format";

// Drag-and-drop media manager (PRD Feature 1). Uploads to the Supabase `media`
// bucket, compresses images client-side, supports reorder + delete, and reports
// the ordered public-URL list back via onChange.
export function MediaUploader({
  value,
  onChange,
  max = 5,
  allowVideo = true,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  allowVideo?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = max - value.length;
    const picked = Array.from(files).slice(0, room);
    setBusy(true);
    const supabase = createClient();
    const uploaded: string[] = [];
    try {
      for (const file of picked) {
        const isVid = file.type.startsWith("video/");
        const payload = isVid
          ? file
          : await imageCompression(file, { maxWidthOrHeight: 1600, maxSizeMB: 1.5, useWebWorker: true });
        const ext = file.name.split(".").pop() ?? "bin";
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("media").upload(path, payload, {
          contentType: file.type,
          upsert: false,
        });
        if (error) {
          toast.error(`Upload failed: ${error.message}`);
          continue;
        }
        uploaded.push(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
      }
      if (uploaded.length) onChange([...value, ...uploaded]);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = (url: string) => onChange(value.filter((u) => u !== url));

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (over && active.id !== over.id) {
      const from = value.indexOf(active.id as string);
      const to = value.indexOf(over.id as string);
      onChange(arrayMove(value, from, to));
    }
  };

  return (
    <div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={value} strategy={rectSortingStrategy}>
          <div className="flex flex-wrap gap-2">
            {value.map((url) => (
              <Thumb key={url} url={url} onRemove={() => remove(url)} />
            ))}
            {value.length < max && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={busy}
                className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-interactive-blue hover:text-interactive-blue"
              >
                {busy ? <Loader2 size={22} className="animate-spin" /> : <Plus size={22} />}
              </button>
            )}
          </div>
        </SortableContext>
      </DndContext>
      <input
        ref={inputRef}
        type="file"
        accept={allowVideo ? "image/jpeg,image/png,image/webp,video/mp4" : "image/jpeg,image/png,image/webp"}
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <p className="mt-1.5 text-xs text-gray-400">
        Up to {max} files · drag to reorder · first is the cover
        {allowVideo ? " · MP4 supported" : ""}
      </p>
    </div>
  );
}

function Thumb({ url, onRemove }: { url: string; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: url,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative h-20 w-20 overflow-hidden rounded-xl bg-gray-100 ring-1 ring-gray-200"
    >
      {isVideo(url) ? (
        <video className="h-full w-full object-cover" src={url} muted playsInline />
      ) : (
        <Image src={url} alt="" fill sizes="80px" className="object-cover" />
      )}
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="absolute bottom-0.5 start-0.5 cursor-grab rounded bg-black/50 p-0.5 text-white"
      >
        <GripVertical size={12} />
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove"
        className="absolute end-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white"
      >
        <X size={12} />
      </button>
    </div>
  );
}
