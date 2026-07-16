import { useState } from "react";
import { Menu, Landmark } from "lucide-react";
import Sidebar from "./Sidebar";

export default function DashboardLayout({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ink-50">
      <Sidebar open={open} onClose={() => setOpen(false)} />

      {/* Content is offset by the fixed sidebar width on desktop */}
      <div className="lg:pl-64">
        {/* Mobile top bar — the only place the menu button lives */}
        <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-ink-100 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="rounded-lg p-2 text-ink-600 transition hover:bg-ink-50 hover:text-ink-900"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary-600 text-white">
              <Landmark className="h-4 w-4" />
            </div>
            <span className="font-display text-base font-semibold text-ink-900">Sahayak AI</span>
          </div>
        </div>

        <main className="min-h-screen">{children}</main>
      </div>
    </div>
  );
}
