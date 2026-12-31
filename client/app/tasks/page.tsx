"use client";
import Protected from "../Components/ui/Protected";
import TasksView, { View } from "../Components/tasks/TasksView";

export default function Page({ searchParams }: { searchParams: { view?: string } }) {
  const view: View = searchParams.view === "board" || searchParams.view === "calendar" ? searchParams.view : "list";
  return (
    <Protected>
      <TasksView view={view} switcher />
    </Protected>
  );
}
