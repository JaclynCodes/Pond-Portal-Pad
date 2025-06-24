import { Home, CheckSquare, Folder, Calendar, StickyNote } from "lucide-react";

export default function MobileNav() {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 z-40">
      <div className="flex justify-around">
        <button className="flex flex-col items-center py-2 px-3 text-primary">
          <Home className="h-5 w-5 mb-1" />
          <span className="text-xs">Dashboard</span>
        </button>
        <button className="flex flex-col items-center py-2 px-3 text-slate-400">
          <CheckSquare className="h-5 w-5 mb-1" />
          <span className="text-xs">Tasks</span>
        </button>
        <button className="flex flex-col items-center py-2 px-3 text-slate-400">
          <Folder className="h-5 w-5 mb-1" />
          <span className="text-xs">Files</span>
        </button>
        <button className="flex flex-col items-center py-2 px-3 text-slate-400">
          <Calendar className="h-5 w-5 mb-1" />
          <span className="text-xs">Calendar</span>
        </button>
        <button className="flex flex-col items-center py-2 px-3 text-slate-400">
          <StickyNote className="h-5 w-5 mb-1" />
          <span className="text-xs">Notes</span>
        </button>
      </div>
    </div>
  );
}
