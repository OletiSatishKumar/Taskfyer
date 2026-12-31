"use client";
import Protected from "../Components/ui/Protected";
import TasksView from "../Components/tasks/TasksView";

export default function Page() {
  return (
    <Protected>
      <TasksView view="calendar" title="Calendar" />
    </Protected>
  );
}
