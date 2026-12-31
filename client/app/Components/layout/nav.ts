import { AlarmClock, CalendarDays, CircleCheck, CircleDashed, CircleDot, FolderKanban, Layers, LayoutDashboard, ListTodo, MessageSquare, Settings, UserRound } from "lucide-react";

export type CountKey = "todo" | "progress" | "done" | "late";

export const navGroups = [
  {
    title: "Workspace",
    items: [
      { label: "Overview", href: "/", icon: LayoutDashboard },
      { label: "My Tasks", href: "/tasks", icon: ListTodo },
      { label: "My Deck", href: "/deck", icon: Layers },
      { label: "Calendar", href: "/calendar", icon: CalendarDays },
    ],
  },
  {
    title: "Task status",
    items: [
      { label: "To Do", href: "/pending", icon: CircleDashed, count: "todo" as CountKey },
      { label: "In Progress", href: "/in-progress", icon: CircleDot, count: "progress" as CountKey },
      { label: "Completed", href: "/completed", icon: CircleCheck, count: "done" as CountKey },
      { label: "Overdue", href: "/overdue", icon: AlarmClock, count: "late" as CountKey },
    ],
  },
  {
    title: "Team",
    items: [
      { label: "Projects", href: "/projects", icon: FolderKanban },
      { label: "Messages", href: "/messages", icon: MessageSquare },
    ],
  },
  {
    title: "Personal",
    items: [
      { label: "Profile", href: "/profile", icon: UserRound },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

// the header's breadcrumb, from the address
export const crumbsFor = (pathname: string): { label: string; href?: string }[] => {
  for (const group of navGroups) {
    const item = group.items.find((i) => isActive(pathname, i.href));
    if (!item) continue;
    const nested = pathname !== item.href;
    return [
      { label: group.title },
      { label: item.label, href: nested ? item.href : undefined },
      ...(nested ? [{ label: "Project" }] : []),
    ];
  }
  return [{ label: "Taskfyer" }];
};
