import { useState } from "react";
import { Plus, Upload, StickyNote, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function QuickActions() {
  const [taskOpen, setTaskOpen] = useState(false);
  const [eventOpen, setEventOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createTaskMutation = useMutation({
    mutationFn: async (data: { title: string; description?: string; priority: string; dueDate?: string; dueTime?: string }) => {
      return await apiRequest("POST", "/api/tasks", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setTaskOpen(false);
      toast({ title: "Task created successfully" });
    },
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: { title: string; description?: string; date: string; time: string }) => {
      return await apiRequest("POST", "/api/events", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      setEventOpen(false);
      toast({ title: "Event created successfully" });
    },
  });

  const createNoteMutation = useMutation({
    mutationFn: async (data: { content: string; color: string; createdAt: string }) => {
      return await apiRequest("POST", "/api/notes", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      setNoteOpen(false);
      toast({ title: "Note created successfully" });
    },
  });

  const handleFileUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('category', 'upload');
        
        try {
          await fetch('/api/files', {
            method: 'POST',
            body: formData,
          });
          queryClient.invalidateQueries({ queryKey: ["/api/files"] });
          toast({ title: "File uploaded successfully" });
        } catch (error) {
          toast({ title: "Failed to upload file", variant: "destructive" });
        }
      }
    };
    input.click();
  };

  return (
    <div className="mb-8 animate-slide-up">
      <div className="flex flex-wrap gap-4">
        <Dialog open={taskOpen} onOpenChange={setTaskOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>New Task</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              createTaskMutation.mutate({
                title: formData.get('title') as string,
                description: formData.get('description') as string,
                priority: formData.get('priority') as string,
                dueDate: formData.get('dueDate') as string,
                dueTime: formData.get('dueTime') as string,
              });
            }} className="space-y-4">
              <Input name="title" placeholder="Task title" required />
              <Textarea name="description" placeholder="Description (optional)" />
              <Select name="priority" defaultValue="medium">
                <SelectTrigger>
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
              <div className="grid grid-cols-2 gap-4">
                <Input name="dueDate" type="date" />
                <Input name="dueTime" type="time" />
              </div>
              <Button type="submit" disabled={createTaskMutation.isPending}>
                {createTaskMutation.isPending ? "Creating..." : "Create Task"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <Button 
          onClick={handleFileUpload}
          variant="outline"
          className="bg-white text-slate-700 px-4 py-2 rounded-lg font-medium border border-slate-300 hover:bg-slate-50 transition-colors flex items-center space-x-2"
        >
          <Upload className="h-4 w-4" />
          <span>Upload File</span>
        </Button>

        <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
          <DialogTrigger asChild>
            <Button 
              variant="outline"
              className="bg-white text-slate-700 px-4 py-2 rounded-lg font-medium border border-slate-300 hover:bg-slate-50 transition-colors flex items-center space-x-2"
            >
              <StickyNote className="h-4 w-4" />
              <span>Quick Note</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Quick Note</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              createNoteMutation.mutate({
                content: formData.get('content') as string,
                color: formData.get('color') as string,
                createdAt: new Date().toISOString(),
              });
            }} className="space-y-4">
              <Textarea name="content" placeholder="What's on your mind?" required />
              <Select name="color" defaultValue="yellow">
                <SelectTrigger>
                  <SelectValue placeholder="Note color" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yellow">Yellow</SelectItem>
                  <SelectItem value="blue">Blue</SelectItem>
                  <SelectItem value="green">Green</SelectItem>
                  <SelectItem value="pink">Pink</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" disabled={createNoteMutation.isPending}>
                {createNoteMutation.isPending ? "Creating..." : "Create Note"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={eventOpen} onOpenChange={setEventOpen}>
          <DialogTrigger asChild>
            <Button 
              variant="outline"
              className="bg-white text-slate-700 px-4 py-2 rounded-lg font-medium border border-slate-300 hover:bg-slate-50 transition-colors flex items-center space-x-2"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>Schedule</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule Event</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              createEventMutation.mutate({
                title: formData.get('title') as string,
                description: formData.get('description') as string,
                date: formData.get('date') as string,
                time: formData.get('time') as string,
              });
            }} className="space-y-4">
              <Input name="title" placeholder="Event title" required />
              <Textarea name="description" placeholder="Description (optional)" />
              <div className="grid grid-cols-2 gap-4">
                <Input name="date" type="date" required />
                <Input name="time" type="time" required />
              </div>
              <Button type="submit" disabled={createEventMutation.isPending}>
                {createEventMutation.isPending ? "Creating..." : "Schedule Event"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
