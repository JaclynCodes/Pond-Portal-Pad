import { useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Event } from "@shared/schema";

export default function CalendarWidget() {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const today = new Date();
  const isToday = (date: Date) => {
    return date.toDateString() === today.toDateString();
  };

  const isSameMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth() && date.getFullYear() === currentDate.getFullYear();
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    
    // Start from Sunday of the week containing the first day
    startDate.setDate(startDate.getDate() - startDate.getDay());
    
    const days = [];
    const currentDay = new Date(startDate);
    
    // Generate 42 days (6 weeks)
    for (let i = 0; i < 42; i++) {
      days.push(new Date(currentDay));
      currentDay.setDate(currentDay.getDate() + 1);
    }
    
    return days;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };

  const getUpcomingEvents = () => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    return events.filter(event => 
      event.date === todayStr || event.date === tomorrowStr
    ).slice(0, 2);
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900 flex items-center">
            <Calendar className="text-primary mr-2 h-5 w-5" />
            Calendar
          </h3>
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const days = getDaysInMonth();
  const upcomingEvents = getUpcomingEvents();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center">
          <Calendar className="text-primary mr-2 h-5 w-5" />
          Calendar
        </h3>
        <Button variant="link" className="text-sm text-slate-500 hover:text-slate-700 transition-colors p-0">
          View full
        </Button>
      </div>
      
      {/* Mini Calendar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigateMonth('prev')}
            className="p-1 hover:bg-slate-100 rounded"
          >
            <ChevronLeft className="h-4 w-4 text-slate-400" />
          </Button>
          <span className="font-medium text-slate-900">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigateMonth('next')}
            className="p-1 hover:bg-slate-100 rounded"
          >
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </Button>
        </div>
        
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 mb-2">
          {dayNames.map(day => (
            <div key={day}>{day}</div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {days.map((day, index) => (
            <button
              key={index}
              className={`p-1 rounded cursor-pointer transition-colors ${
                !isSameMonth(day) 
                  ? 'text-slate-400' 
                  : isToday(day)
                    ? 'bg-primary text-white'
                    : 'hover:bg-slate-100'
              }`}
            >
              {day.getDate()}
            </button>
          ))}
        </div>
      </div>
      
      {/* Upcoming Events */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-slate-700 mb-3">Upcoming Events</h4>
        {upcomingEvents.length === 0 ? (
          <p className="text-sm text-slate-500">No upcoming events</p>
        ) : (
          <div className="space-y-2">
            {upcomingEvents.map((event) => {
              const eventDate = new Date(event.date);
              const isEventToday = isToday(eventDate);
              
              return (
                <div 
                  key={event.id}
                  className={`flex items-start space-x-3 p-2 rounded-lg ${
                    isEventToday ? 'bg-blue-50' : ''
                  }`}
                >
                  <div 
                    className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                    style={{ backgroundColor: event.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">{event.title}</p>
                    <p className="text-xs text-slate-500">
                      {isEventToday ? 'Today' : 'Tomorrow'}, {event.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
