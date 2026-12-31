"use client";
import ChatWorkspace from "@/app/Components/projects/ChatWorkspace";
import { EmptyState, Page, PageHeader, PageSkeleton } from "@/app/Components/ui/Page";
import Protected from "@/app/Components/ui/Protected";
import useWorkspace from "@/hooks/useWorkspace";
import { MessageSquare } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";

function Messages() {
  const { projects, loading, reload } = useWorkspace();
  // a link from a notification, the search box or the People tab
  const linked = useSearchParams().get("channel");
  // null until a first channel has been chosen for the visitor
  const [selected, setSelected] = useState<string | null>(linked);

  useEffect(() => {
    if (linked) setSelected(linked);
  }, [linked]);

  useEffect(() => {
    if (selected !== null || loading) return;
    // on a phone the list comes first
    const wide = window.matchMedia("(min-width: 768px)").matches;
    setSelected(wide ? projects[0]?.channels.find((c) => c.type !== "dm")?._id ?? "" : "");
  }, [selected, loading, projects]);

  if (loading) return <PageSkeleton />;

  if (!projects.length) {
    return (
      <Page>
        <PageHeader title="Messages" />
        <div className="card">
          <EmptyState icon={MessageSquare} title="No conversations yet" text="Chat lives inside team projects. Create or join one to start talking.">
            <Link href="/projects" className="btn-primary">Go to projects</Link>
          </EmptyState>
        </div>
      </Page>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col p-3 md:p-4">
      {/* an open chat on a phone needs the whole height */}
      <div className={`flex-shrink-0 ${selected ? "hidden md:block" : ""}`}>
        <PageHeader title="Messages" note={`Chat with your team in ${projects.length} ${projects.length === 1 ? "project" : "projects"}`} />
      </div>
      <div className="min-h-[20rem] flex-1">
        <ChatWorkspace projects={projects} selected={selected ?? ""} onSelect={setSelected} onChange={reload} showNames />
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Protected>
      <Suspense>
        <Messages />
      </Suspense>
    </Protected>
  );
}
