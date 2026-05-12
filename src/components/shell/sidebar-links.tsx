import Link from "next/link";
import { Home, Flame, Compass, PlusCircle, Bell, Mail, Settings } from "lucide-react";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/popular", label: "Popular", icon: Flame },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/submit", label: "Create post", icon: PlusCircle },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/messages", label: "Messages", icon: Mail },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function NavLinks() {
  return (
    <div className="space-y-1">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          <Icon className="h-4 w-4" />
          <span>{label}</span>
        </Link>
      ))}
    </div>
  );
}

