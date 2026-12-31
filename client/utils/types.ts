interface Task {
  _id: string;
  title: string;
  description: string;
  status: string;
  completed: boolean;
  dueDate: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  // set when the task belongs to a team project
  projectId?: string;
  projectName?: string;
  assignee?: Person | null;
}

export type { Task };

export interface Person {
  _id: string;
  name: string;
  email: string;
}

export interface Channel {
  _id: string;
  name: string;
  type?: "channel" | "dm";
  participants?: string[];
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  owner: string;
  members: Person[];
  channels: Channel[];
  isOwner: boolean;
  inviteToken?: string;
  requests: Person[];
}

export interface ProjectTask {
  _id: string;
  title: string;
  description: string;
  priority: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  completed: boolean;
  dueDate: string | null;
  assignee: Person | null;
}

export interface Message {
  _id: string;
  channel: string;
  user: Person | null;
  text: string;
  file?: { name: string; size: number; type: string };
  createdAt: string;
  task: { _id: string; title: string; completed: boolean } | null;
}

export interface Notification {
  _id: string;
  text: string;
  link: string;
  read: boolean;
  updatedAt: string;
}

export type ProjectEvent =
  | { type: "message"; projectId: string; message: Message }
  | { type: "tasks"; projectId: string }
  | { type: "project"; projectId: string }
  | { type: "notification"; notification: Notification }
  | { type: "connected" };
