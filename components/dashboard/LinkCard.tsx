"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2, ExternalLink, BarChart3 } from "lucide-react";
import { updateLink, deleteLink, type LinkItem } from "@/lib/links";

interface LinkCardProps {
  link: LinkItem;
  uid: string;
  onUpdate: (link: LinkItem) => void;
  onDelete: (linkId: string) => void;
}

export default function LinkCard({ link, uid, onUpdate, onDelete }: LinkCardProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(link.title);
  const [url, setUrl] = useState(link.url);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateLink(uid, link.id, { title, url });
      onUpdate({ ...link, title, url });
      setEditing(false);
    } catch (err) {
      console.error("Failed to update link:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteLink(uid, link.id);
      onDelete(link.id);
    } catch (err) {
      console.error("Failed to delete link:", err);
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="rounded-xl border-2 border-primary bg-white p-4"
      >
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Link title"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-night focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-night focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-white hover:bg-primary-shade-1 transition-colors disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => {
                setEditing(false);
                setTitle(link.title);
                setUrl(link.url);
              }}
              className="rounded-lg border border-gray-300 px-4 py-1.5 text-sm font-semibold text-night hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-xl border bg-white p-4 transition-shadow ${
        isDragging
          ? "border-primary shadow-lg shadow-primary/20"
          : "border-gray-300"
      }`}
    >
      <div className="flex items-center gap-3">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-gray-600 hover:text-night touch-none"
        >
          <GripVertical size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-night truncate">{link.title}</p>
          <p className="text-sm text-gray-600 truncate">{link.url}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-sm text-gray-600" title="Clicks">
            <BarChart3 size={14} />
            {link.clicks ?? 0}
          </span>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-600 hover:text-night transition-colors"
          >
            <ExternalLink size={16} />
          </a>
          <button
            onClick={() => setEditing(true)}
            className="text-gray-600 hover:text-night transition-colors"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-gray-600 hover:text-primary transition-colors disabled:opacity-50"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
