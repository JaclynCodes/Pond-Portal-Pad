import { useState } from "react";
import Navigation from "@/components/navigation";
import TaskSection from "@/components/task-section";
import FileSection from "@/components/file-section";
import LibrarySection from "@/components/library-section";
import CalendarWidget from "@/components/calendar-widget";
import GoalProgress from "@/components/goal-progress";
import QuickNotes from "@/components/quick-notes";
import MobileNav from "@/components/mobile-nav";
import QuickActions from "@/components/quick-actions";
import JouleTracker from "@/components/joule-tracker";
import PondWisdom from "@/components/pond-wisdom";
import PondChat from "@/components/pond-chat";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 min-h-screen text-pink-100 crt-screen retro-grid relative">
      {/* Scan line effect */}
      <div className="scan-line"></div>
      
      <Navigation searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Dashboard Header */}
        <div className="mb-8 animate-fade-in text-center">
          <h2 className="text-4xl font-bold neon-text mb-4" data-text="◊ PONDSPACE.EXE ◊">
            ◊ PONDSPACE.EXE ◊
          </h2>
          <p className="text-cyan-300 font-mono text-lg tracking-wider">
            &gt; digital_garden.initialize() 
            <span className="animate-pulse text-yellow-400 ml-2">█</span>
          </p>
          <div className="text-xs text-pink-400 mt-2 font-mono">
            // Your care-based ecosystem where fragments bloom with neon dreams
          </div>
        </div>

        {/* Quick Actions */}
        <QuickActions />

        {/* Pond Wisdom */}
        <div className="mb-8">
          <PondWisdom />
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-slide-up">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            <TaskSection searchQuery={searchQuery} />
            <LibrarySection searchQuery={searchQuery} />
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            <JouleTracker />
            <CalendarWidget />
            <GoalProgress />
            <QuickNotes searchQuery={searchQuery} />
          </div>
        </div>
      </div>

      {/* Pond Chat Interface */}
      <PondChat />

      <MobileNav />
    </div>
  );
}
