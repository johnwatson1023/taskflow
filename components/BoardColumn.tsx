"use client";

import { useDroppable } from "@dnd-kit/core";
import { ReactNode } from "react";
import { Status } from "@/lib/types";

export default function BoardColumn({
  id,
  children
}: {
  id: Status;
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <section
      ref={setNodeRef}
      className={`min-h-[420px] min-w-0 rounded-2xl border p-4
        transition-colors duration-200
        ${isOver
          ? "border-indigo-400 bg-indigo-50 ring-2 ring-inset ring-indigo-200"
          : "border-slate-200 bg-[#f0f2f6]"
        }`}
    >
      {children}
    </section>
  );
}