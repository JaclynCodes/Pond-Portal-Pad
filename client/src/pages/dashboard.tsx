import { useState } from "react";
import Navigation from "@/components/navigation";
import TaskSection from "@/components/task-section";
import FileSection from "@/components/file-section";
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
    <div className="bg-slate-50 font-inter text-slate-800 min-h-screen">
      <Navigation searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="mb-8 animate-fade-in">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome to your Pondspace</h2>
          <p className="text-slate-600">Your digital garden where thoughts grow with care.</p>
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
            <FileSection searchQuery={searchQuery} />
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
