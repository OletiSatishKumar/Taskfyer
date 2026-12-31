"use client";
import { useEvents } from "@/context/eventsContext";
import { useUserContext } from "@/context/userContext";
import { API, errorMessage } from "@/utils/api";
import { Project, ProjectTask } from "@/utils/types";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";

export interface TeamProject extends Project {
  tasks: ProjectTask[];
}

const CHANGED = "workspace-changed";
// call after changing project data, so open lists refresh without waiting for the server
export const workspaceChanged = () => window.dispatchEvent(new Event(CHANGED));

export function useWorkspaceListener(reload: () => void) {
  useEffect(() => {
    window.addEventListener(CHANGED, reload);
    return () => window.removeEventListener(CHANGED, reload);
  }, [reload]);
}

// every project the user belongs to, with its members, channels and tasks
export default function useWorkspace(enabled = true) {
  const userId: string | undefined = useUserContext().user._id;
  const listen = useEvents();
  const [projects, setProjects] = useState<TeamProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    if (!userId || !enabled) return;
    try {
      const list = await axios.get(`${API}/projects`);
      const full = await Promise.all(
        list.data.map(async ({ _id }: { _id: string }) => {
          const [project, tasks] = await Promise.all([
            axios.get(`${API}/projects/${_id}`),
            axios.get(`${API}/projects/${_id}/tasks`),
          ]);
          return { ...project.data, tasks: tasks.data } as TeamProject;
        })
      );
      setProjects(full);
      setError("");
    } catch (err) {
      console.log("Error loading projects", err);
      setError(errorMessage(err));
    }
    setLoading(false);
  }, [userId, enabled]);

  useEffect(() => {
    reload();
    return listen((event) => {
      if (event.type === "tasks" || event.type === "project" || event.type === "connected") reload();
    });
  }, [reload, listen]);

  useWorkspaceListener(reload);

  return { projects, loading, error, reload };
}
