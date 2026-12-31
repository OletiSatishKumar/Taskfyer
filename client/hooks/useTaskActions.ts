"use client";
import { useDialog } from "@/app/Components/ui/Dialogs";
import { useTasks } from "@/context/taskContext";
import { API, errorMessage } from "@/utils/api";
import { Status, statusPatch } from "@/utils/tasks";
import { Task } from "@/utils/types";
import axios from "axios";
import toast from "react-hot-toast";
import { workspaceChanged } from "./useWorkspace";

// one set of actions for personal and project tasks
export default function useTaskActions() {
  const { updateTask, deleteTask, openModalForEdit } = useTasks();
  const ask = useDialog();

  const update = async (task: Task, patch: Record<string, unknown>) => {
    if (!task.projectId) return updateTask({ _id: task._id, ...patch });
    try {
      await axios.patch(`${API}/projects/${task.projectId}/tasks/${task._id}`, patch);
      workspaceChanged();
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    }
  };

  const setStatus = (task: Task, status: Status) => update(task, statusPatch(status));

  const remove = async (task: Task) => {
    const sure = await ask({ title: "Delete task?", text: `"${task.title}" will be removed for good.`, confirm: "Delete", danger: true });
    if (!sure) return false;
    if (!task.projectId) return deleteTask(task._id);
    try {
      await axios.delete(`${API}/projects/${task.projectId}/tasks/${task._id}`);
      workspaceChanged();
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    }
  };

  return { update, setStatus, remove, edit: openModalForEdit as (task: Task) => void };
}
