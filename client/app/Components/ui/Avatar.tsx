import React from "react";

const sizes = { xs: "h-6 w-6 text-[0.65rem]", sm: "h-8 w-8 text-xs", md: "h-9 w-9 text-sm", lg: "h-16 w-16 text-xl" };

interface Props {
  name?: string;
  photo?: string;
  size?: keyof typeof sizes;
  className?: string;
}

function Avatar({ name = "?", photo, size = "sm", className = "" }: Props) {
  const hue = Array.from(name).reduce((sum, c) => sum + c.charCodeAt(0) * 7, 0) % 360;
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
  const base = `flex flex-shrink-0 items-center justify-center rounded-full font-semibold ${sizes[size]} ${className}`;

  // the default picture is the app logo, which says nothing about who someone is
  if (photo && photo !== "/logo.png") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt={name} title={name} className={`${base} object-cover`} />;
  }
  return (
    <span className={base} style={{ background: `hsl(${hue} 60% 92%)`, color: `hsl(${hue} 55% 32%)` }} title={name}>
      {initials || "?"}
    </span>
  );
}

export function AvatarStack({ people, max = 4 }: { people: { _id: string; name: string }[]; max?: number }) {
  return (
    <span className="flex items-center">
      {people.slice(0, max).map((person) => (
        <Avatar key={person._id} name={person.name} size="xs" className="-ml-1.5 ring-2 ring-white first:ml-0" />
      ))}
      {people.length > max && <span className="ml-1.5 text-xs text-slate-500">+{people.length - max}</span>}
    </span>
  );
}

export default Avatar;
