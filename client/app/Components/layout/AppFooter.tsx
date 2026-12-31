import Link from "next/link";
import React from "react";

const links = [
  { label: "My Tasks", href: "/tasks" },
  { label: "Projects", href: "/projects" },
  { label: "Settings", href: "/settings" },
];

// stays under the page; phones have the bottom bar there instead
function AppFooter() {
  return (
    <footer className="hidden h-11 flex-shrink-0 items-center justify-between gap-4 border-t border-slate-200 bg-white px-4 text-xs text-slate-500 md:flex">
      <p>© {new Date().getFullYear()} Taskfyer. All rights reserved.</p>
      <nav aria-label="Footer" className="flex gap-5">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="font-medium transition-colors hover:text-orange-600">
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}

export default AppFooter;
