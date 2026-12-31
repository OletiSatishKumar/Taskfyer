"use client";
import { Filters, noFilters } from "@/app/Components/tasks/TaskFilters";
import { useTasks } from "@/context/taskContext";
import { useUserContext } from "@/context/userContext";
import { DAY, descriptionOf, dueDay, isLate, sortTasks, statusOf, today } from "@/utils/tasks";
import { Task } from "@/utils/types";
import moment from "moment";
import { useState } from "react";
import useWorkspace from "./useWorkspace";

// personal tasks, or the ones assigned to you in projects, after the filters
export default function useFilteredTasks(scope: (task: Task) => boolean = () => true) {
  const { tasks, loaded } = useTasks();
  const userId = useUserContext().user._id;
  const [filters, setFilters] = useState<Filters>(noFilters);
  const { projects, loading } = useWorkspace();

  const personal = filters.source === "personal";
  const source: Task[] = personal
    ? tasks
    : projects
        .filter((p) => filters.source === "assigned" || p._id === filters.source)
        .flatMap((p) =>
          p.tasks
            .filter((t) => t.assignee?._id === userId)
            .map((t) => ({ ...t, dueDate: t.dueDate ?? "", updatedAt: t.updatedAt ?? "", createdAt: t.createdAt ?? "", status: t.status ?? "active", projectId: p._id, projectName: p.name }))
        );

  const week = moment().add(7, "days").format(DAY);
  const inScope = source.filter(scope);
  const q = filters.search.trim().toLowerCase();
  const shown = inScope.filter((task) => {
    const day = dueDay(task);
    return (
      (!q || `${task.title} ${descriptionOf(task)}`.toLowerCase().includes(q)) &&
      (!filters.priority || task.priority === filters.priority) &&
      (!filters.status || statusOf(task) === filters.status) &&
      (!filters.due ||
        (filters.due === "late" && isLate(task)) ||
        (filters.due === "today" && day === today()) ||
        (filters.due === "week" && day >= today() && day <= week) ||
        (filters.due === "none" && !day))
    );
  });

  return {
    filters,
    setFilters,
    projects,
    total: inScope.length,
    shown: sortTasks(shown, filters.sort),
    loading: personal ? !loaded : loading,
  };
}
