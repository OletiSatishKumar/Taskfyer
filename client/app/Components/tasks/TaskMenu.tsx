"use client";
import useTaskActions from "@/hooks/useTaskActions";
import { statusOf, statuses } from "@/utils/tasks";
import { Task } from "@/utils/types";
import { ArrowRight, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import React from "react";
import Menu from "../ui/Menu";

function TaskMenu({ task, className }: { task: Task; className?: string }) {
  const { edit, setStatus, remove } = useTaskActions();
  return (
    <Menu
      label={`Actions for ${task.title}`}
      className={`btn-icon !h-7 !w-7 ${className ?? ""}`}
      trigger={<MoreHorizontal size={16} />}
      items={[
        { label: "Edit", icon: <Pencil size={14} />, onSelect: () => edit(task) },
        "divider",
        ...statuses
          .filter((s) => s.id !== statusOf(task))
          .map((s) => ({ label: `Move to ${s.label}`, icon: <ArrowRight size={14} />, onSelect: () => setStatus(task, s.id) })),
        "divider",
        { label: "Delete", icon: <Trash2 size={14} />, danger: true, onSelect: () => remove(task) },
      ]}
    />
  );
}

export default TaskMenu;
