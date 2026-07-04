"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import LinkCard from "./LinkCard";
import { addLink, reorderLinks, type LinkItem } from "@/lib/links";

interface LinkListProps {
  links: LinkItem[];
  uid: string;
  onLinksChange: (links: LinkItem[]) => void;
}

export default function LinkList({ links, uid, onLinksChange }: LinkListProps) {
  const [addingLink, setAddingLink] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [addingLoading, setAddingLoading] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = links.findIndex((l) => l.id === active.id);
    const newIndex = links.findIndex((l) => l.id === over.id);

    // Optimistic update
    const reordered = arrayMove(links, oldIndex, newIndex).map((link, i) => ({
      ...link,
      order: i,
    }));
    onLinksChange(reordered);

    // Sync to Firestore in background
    try {
      await reorderLinks(uid, reordered);
    } catch (err) {
      console.error("Failed to reorder links:", err);
      // Rollback
      onLinksChange(links);
    }
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingLoading(true);
    try {
      await addLink(uid, newTitle, newUrl, links.length);
      // Refresh by adding locally
      const newLink: LinkItem = {
        id: Date.now().toString(), // temporary ID, will be replaced on next fetch
        title: newTitle,
        url: newUrl,
        order: links.length,
        clicks: 0,
      };
      onLinksChange([...links, newLink]);
      setNewTitle("");
      setNewUrl("");
      setAddingLink(false);
    } catch (err) {
      console.error("Failed to add link:", err);
    } finally {
      setAddingLoading(false);
    }
  };

  const handleUpdate = (updated: LinkItem) => {
    onLinksChange(links.map((l) => (l.id === updated.id ? updated : l)));
  };

  const handleDelete = (linkId: string) => {
    onLinksChange(links.filter((l) => l.id !== linkId));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-[family-name:var(--font-heading)]">Your Links</h2>
        <button
          onClick={() => setAddingLink(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-shade-1 transition-colors"
        >
          <Plus size={16} />
          Add Link
        </button>
      </div>

      {addingLink && (
        <form
          onSubmit={handleAddLink}
          className="mb-4 rounded-xl border-2 border-dashed border-primary bg-white p-4"
        >
          <div className="flex flex-col gap-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Link title"
              required
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-night focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://..."
              required
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-night focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={addingLoading}
                className="rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-white hover:bg-primary-shade-1 transition-colors disabled:opacity-50"
              >
                {addingLoading ? "Adding..." : "Add"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingLink(false);
                  setNewTitle("");
                  setNewUrl("");
                }}
                className="rounded-lg border border-gray-300 px-4 py-1.5 text-sm font-semibold text-night hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={links.map((l) => l.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <LinkCard
                key={link.id}
                link={link}
                uid={uid}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {links.length === 0 && !addingLink && (
        <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
          <p className="text-gray-600">No links yet. Add your first link!</p>
        </div>
      )}
    </div>
  );
}
