import { CheckSquare, Edit, Sparkles } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import FilingIntentSelector from "./filing-intent-selector";
import GrowthStageIndicator from "./growth-stage-indicator";
import type { Task } from "@shared/schema";

interface TaskSectionProps {
  searchQuery: string;
}

export default function TaskSection({ searchQuery }: TaskSectionProps) {
  const queryClient = useQueryClient();
  
  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: Partial<Task> }) => {
      return await apiRequest("PATCH", `/api/tasks/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
  });

  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const todayTasks = filteredTasks.filter(task => {
    if (!task.dueDate) return false;
    const today = new Date().toISOString().split('T')[0];
    return task.dueDate === today;
  });

  const pendingTasks = todayTasks.filter(task => !task.completed);

  const handleTaskToggle = (task: Task) => {
    const updates: Partial<Task> = { 
      completed: !task.completed,
      // Auto-update growth stage and filing intent based on completion
      ...(task.completed ? {
        growthStage: "bud",
        filingIntent: "shimmer-unfiled"
      } : {
        growthStage: "bloom",
        filingIntent: "bless"
      })
    };
    
    updateTaskMutation.mutate({
      id: task.id,
      updates
    });
  };

  // Check if task was recently created (within last 5 minutes) for shimmer effect
  const isRecentlyCreated = (task: Task) => {
    const now = new Date();
    const taskDate = new Date(); // Task creation would need timestamp - using current for demo
    return (now.getTime() - taskDate.getTime()) < 5 * 60 * 1000;
  };

  // Check if task was recently completed for vibrant shimmer
  const isRecentlyCompleted = (task: Task) => {
    return task.completed && task.filingIntent === "bless";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "text-red-600";
      case "medium": return "text-orange-600";
      case "low": return "text-green-600";
      default: return "text-slate-600";
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-slate-900 flex items-center">
            <CheckSquare className="text-primary mr-2 h-5 w-5" />
            Today's Tasks
          </h3>
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 rounded-xl shadow-2xl border-2 border-pink-500/50 p-6 hologram cute-cyber">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-cyan-300 flex items-center font-mono">
          <CheckSquare className="text-pink-400 mr-2 h-5 w-5 animate-pulse" />
          <span className="neon-text text-base">TASK.QUEUE</span>
        </h3>
        <span className="text-sm text-yellow-400 font-mono">
          [{pendingTasks.length}] pending
        </span>
      </div>
      
      {todayTasks.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-slate-500">No tasks scheduled for today</p>
        </div>
      ) : (
        <div className="space-y-3">
          {todayTasks.map((task) => {
            const shimmerClass = isRecentlyCompleted(task) ? "shimmer-pulse-vibrant" : 
                               isRecentlyCreated(task) ? "shimmer-pulse-basic" : "";
            
            return (
              <div 
                key={task.id}
                className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-50 transition-all group relative ${shimmerClass}`}
              >
                {isRecentlyCompleted(task) && (
                  <div className="absolute top-2 right-2 opacity-40">
                    <Sparkles className="h-3 w-3 text-amber-400" />
                  </div>
                )}
                
                <Checkbox
                  checked={task.completed}
                  onCheckedChange={() => handleTaskToggle(task)}
                  className="h-4 w-4"
                />
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <p className={`text-sm font-medium ${task.completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                      {task.title}
                    </p>
                    {task.jouleValue && task.jouleValue > 1 && (
                      <span className="text-xs bg-amber-100 text-amber-700 px-1 rounded">
                        j{task.jouleValue}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-2 text-xs text-slate-500">
                    {task.dueTime && <span>Due: {task.dueTime}</span>}
                    <span className={`${getPriorityColor(task.priority)} capitalize`}>
                      {task.priority}
                    </span>
                    <GrowthStageIndicator stage={task.growthStage || "pre-seed"} size="sm" />
                    <FilingIntentSelector 
                      value={task.filingIntent || "shimmer-unfiled"} 
                      onChange={() => {}} 
                      size="sm" 
                    />
                  </div>
                </div>
                
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="sm" className="p-1">
                    <Edit className="h-3 w-3 text-slate-400 hover:text-slate-600" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      <div className="mt-4 pt-4 border-t border-slate-100">
        <Button variant="link" className="text-primary text-sm font-medium hover:text-blue-600 transition-colors p-0">
          View all tasks →
        </Button>
      </div>
    </div>
  );
}
