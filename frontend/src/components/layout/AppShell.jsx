import { Outlet, useLocation } from "react-router-dom";
import DesktopNav from "./DesktopNav";
import BottomNav from "./BottomNav";

// Focused screens hide the tab bar on phones (they have their own back/close).
const FOCUSED = [/^\/new/, /^\/s\//];

export default function AppShell() {
  const { pathname } = useLocation();
  const focused = FOCUSED.some((r) => r.test(pathname));
  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-[1400px]">
      <DesktopNav />
      <main className={`min-w-0 flex-1 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] lg:px-8 lg:pt-8 ${focused ? "pb-32 lg:pb-10" : "pb-32 lg:pb-10"}`}>
        <div className="mx-auto max-w-5xl"><Outlet /></div>
      </main>
      {!focused && <BottomNav />}
    </div>
  );
}
