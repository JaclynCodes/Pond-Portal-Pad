import { CheckSquare, Edit } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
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
    updateTaskMutation.mutate({
      id: task.id,
      updates: { completed: !task.completed }
    });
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
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center">
          <CheckSquare className="text-primary mr-2 h-5 w-5" />
          Today's Tasks
        </h3>
        <span className="text-sm text-slate-500">
          {pendingTasks.length} pending
        </span>
      </div>
      
      {todayTasks.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-slate-500">No tasks scheduled for today</p>
        </div>
      ) : (
        <div className="space-y-3">
          {todayTasks.map((task) => (
            <div 
              key={task.id}
              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-50 transition-colors group"
            >
              <Checkbox
                checked={task.completed}
                onCheckedChange={() => handleTaskToggle(task)}
                className="h-4 w-4"
              />
              <div className="flex-1">
                <p className={`text-sm font-medium ${task.completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                  {task.title}
                </p>
                <p className="text-xs text-slate-500">
                  {task.dueTime && `Due: ${task.dueTime}`} • 
                  <span className={`ml-1 ${getPriorityColor(task.priority)} capitalize`}>
                    Priority: {task.priority}
                  </span>
                </p>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="sm" className="p-1">
                  <Edit className="h-3 w-3 text-slate-400 hover:text-slate-600" />
                </Button>
              </div>
            </div>
          ))}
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
