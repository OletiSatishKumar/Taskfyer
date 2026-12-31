"use client";
import ChatWorkspace from "@/app/Components/projects/ChatWorkspace";
import { EmptyState, Page, PageHeader, PageSkeleton } from "@/app/Components/ui/Page";
import Protected from "@/app/Components/ui/Protected";
import useWorkspace from "@/hooks/useWorkspace";
import { MessageSquare } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";

function Messages() {
  const { projects, loading, reload } = useWorkspace();
  // null until a first channel has been chosen for the visitor
  const [selected, setSelected] = useState<string | null>(null);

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
    <div className="h-full w-full p-3 md:p-6">
      <h1 className="sr-only">Messages</h1>
      <ChatWorkspace projects={projects} selected={selected ?? ""} onSelect={setSelected} onChange={reload} showNames />
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Protected>
      <Messages />
    </Protected>
  );
}
