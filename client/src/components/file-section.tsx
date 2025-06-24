import { useState } from "react";
import { Folder, FileText, Upload, MoreHorizontal } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import type { File as FileType } from "@shared/schema";

interface FileSectionProps {
  searchQuery: string;
}

export default function FileSection({ searchQuery }: FileSectionProps) {
  const [dragActive, setDragActive] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: files = [], isLoading } = useQuery<FileType[]>({
    queryKey: ["/api/files"],
  });

  const filteredFiles = files.filter(file =>
    file.originalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    file.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const recentFiles = filteredFiles.slice(0, 3);

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return { icon: FileText, color: 'text-red-600 bg-red-100' };
    if (type.includes('excel') || type.includes('spreadsheet')) return { icon: FileText, color: 'text-green-600 bg-green-100' };
    if (type.includes('word') || type.includes('document')) return { icon: FileText, color: 'text-blue-600 bg-blue-100' };
    return { icon: FileText, color: 'text-slate-600 bg-slate-100' };
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'finance': return 'bg-blue-100 text-blue-800';
      case 'project': return 'bg-green-100 text-green-800';
      case 'notes': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    
    if (diffHours < 24) {
      return `${diffHours} hours ago`;
    } else if (diffHours < 48) {
      return 'Yesterday';
    } else {
      return `${Math.ceil(diffHours / 24)} days ago`;
    }
  };

  const handleFileUpload = async (file: File) => {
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
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleFileSelect = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        handleFileUpload(file);
      }
    };
    input.click();
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-slate-900 flex items-center">
            <Folder className="text-primary mr-2 h-5 w-5" />
            Recent Files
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
          <Folder className="text-primary mr-2 h-5 w-5" />
          Recent Files
        </h3>
        <Button variant="link" className="text-sm text-slate-500 hover:text-slate-700 transition-colors p-0">
          View all
        </Button>
      </div>
      
      {recentFiles.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-slate-500">No files uploaded yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recentFiles.map((file) => {
            const { icon: Icon, color } = getFileIcon(file.type);
            return (
              <div 
                key={file.id}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{file.originalName}</p>
                  <p className="text-xs text-slate-500">
                    Modified {formatDate(file.uploadDate)} • {formatFileSize(file.size)}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(file.category)}`}>
                    {file.category}
                  </Badge>
                  <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 p-1 transition-opacity">
                    <MoreHorizontal className="h-3 w-3 text-slate-400 hover:text-slate-600" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Drag & Drop Upload Area */}
      <div className="mt-6 pt-4 border-t border-slate-100">
        <div 
          className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
            dragActive 
              ? 'border-primary bg-primary/5' 
              : 'border-slate-300 hover:border-primary hover:bg-primary/5'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleFileSelect}
        >
          <Upload className="mx-auto h-8 w-8 text-slate-400 mb-2" />
          <p className="text-sm text-slate-600">
            Drag & drop files here or <span className="text-primary font-medium">browse</span>
          </p>
        </div>
      </div>
    </div>
  );
}
