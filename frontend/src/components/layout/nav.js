import { Bookmark, Clock3, Home, Settings } from "lucide-react";

export const NAV = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/history", label: "History", icon: Clock3 },
  { to: "/saved", label: "Saved", icon: Bookmark },
  { to: "/settings", label: "Settings", icon: Settings },
];
