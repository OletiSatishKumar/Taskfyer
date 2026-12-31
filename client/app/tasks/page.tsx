"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Protected from "../Components/ui/Protected";
import TasksView, { View } from "../Components/tasks/TasksView";

function TasksPage() {
  const requested = useSearchParams().get("view");
  const view: View = requested === "board" || requested === "calendar" ? requested : "list";
  return (
    <Protected>
      <TasksView view={view} switcher />
    </Protected>
  );
}

export default function Page() {
  return (
    <Suspense>
      <TasksPage />
    </Suspense>
  );
}
