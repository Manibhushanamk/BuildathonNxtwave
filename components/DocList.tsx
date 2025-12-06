"use client";

import { FileText, Trash2 } from "lucide-react";

interface DocListProps {
  documents: any[];
  onSelect: (doc: any) => void;
  onDelete: (id: number) => void;
}

export default function DocList({
  documents,
  onSelect,
  onDelete,
}: DocListProps) {
  if (documents.length === 0) {
    return (
      <div className="text-gray-400 text-sm text-center py-4">
        No documents found.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => (
        <div
          key={doc.id}
          className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg hover:border-emerald-500 transition-all group cursor-pointer"
          onClick={() => onSelect(doc)}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="bg-emerald-50 p-2 rounded">
              <FileText className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="truncate">
              <h4 className="text-sm font-medium text-gray-900 truncate">
                {doc.fileName}
              </h4>
              <p className="text-xs text-gray-500">
                {new Date(doc.date).toLocaleDateString()}
              </p>
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(doc.id);
            }}
            className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
