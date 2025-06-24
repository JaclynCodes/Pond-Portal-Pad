import { useState, useRef } from "react";
import { Book, BookOpen, Download, Eye, Trash2, Plus, Upload } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import FilingIntentSelector from "./filing-intent-selector";
import GrowthStageIndicator from "./growth-stage-indicator";
import type { File } from "@shared/schema";

interface LibrarySectionProps {
  searchQuery: string;
}

export default function LibrarySection({ searchQuery }: LibrarySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"bookshelf" | "grid">("bookshelf");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: files = [], isLoading } = useQuery<File[]>({
    queryKey: ["/api/files"],
  });

  const deleteFileMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("DELETE", `/api/files/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      toast({ title: "Book archived", description: "File has been removed from the library." });
    },
  });

  const uploadFileMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', getCategoryFromFile(file));
      
      const response = await fetch('/api/files', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      toast({ title: "Book added to library", description: "File has been successfully uploaded." });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    onError: () => {
      toast({ title: "Upload failed", description: "Could not add the book to your library.", variant: "destructive" });
    },
  });

  const getCategoryFromFile = (file: File) => {
    const type = file.type.toLowerCase();
    const name = file.name.toLowerCase();
    
    if (type.includes('pdf')) return 'pdf';
    if (type.includes('image')) return 'image';
    if (type.includes('spreadsheet') || name.includes('.xlsx') || name.includes('.csv')) return 'spreadsheet';
    if (type.includes('presentation') || name.includes('.ppt')) return 'presentation';
    if (type.includes('text') || name.includes('.txt') || name.includes('.md')) return 'document';
    if (type.includes('zip') || type.includes('archive')) return 'archive';
    if (name.includes('.js') || name.includes('.py') || name.includes('.html')) return 'code';
    
    return 'uncategorized';
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadFileMutation.mutate(file);
    }
  };

  const filteredFiles = files.filter(file => {
    const matchesSearch = searchQuery === "" || 
      file.originalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || file.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const categories = ["all", ...new Set(files.map(file => file.category))];

  const getBookColor = (category: string) => {
    const colors = {
      "document": "from-blue-600 to-blue-800",
      "image": "from-purple-600 to-purple-800", 
      "code": "from-green-600 to-green-800",
      "spreadsheet": "from-yellow-600 to-yellow-800",
      "presentation": "from-red-600 to-red-800",
      "pdf": "from-indigo-600 to-indigo-800",
      "archive": "from-gray-600 to-gray-800",
      "uncategorized": "from-teal-600 to-teal-800"
    };
    return colors[category as keyof typeof colors] || "from-slate-600 to-slate-800";
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const getBookHeight = (size: number) => {
    // Vary book height based on file size
    const minHeight = 180;
    const maxHeight = 220;
    const sizeKB = size / 1024;
    const height = minHeight + (Math.min(sizeKB / 1000, 1) * (maxHeight - minHeight));
    return Math.floor(height);
  };

  const BookSpine = ({ file }: { file: File }) => {
    const height = getBookHeight(file.size);
    const color = getBookColor(file.category);
    
    return (
      <div 
        className={`relative group cursor-pointer transition-all duration-300 hover:scale-105 hover:z-10`}
        style={{ height: `${height}px` }}
      >
        <div className={`
          h-full w-16 bg-gradient-to-b ${color} 
          border-l-4 border-l-white/20 border-r-2 border-r-black/20
          shadow-lg hover:shadow-xl transition-all duration-300
          cyber-border retro-glow
          relative overflow-hidden
        `}>
          {/* Book spine text */}
          <div className="absolute inset-0 flex flex-col justify-between p-2 text-white">
            <div className="text-xs font-mono writing-vertical-rl text-orientation-mixed transform rotate-180 flex-1 overflow-hidden">
              <div className="truncate max-w-full">
                {file.originalName.replace(/\.[^/.]+$/, "")}
              </div>
            </div>
            
            {/* File type indicator */}
            <div className="text-[10px] font-mono opacity-80">
              {file.type.split('/')[1]?.toUpperCase().slice(0, 3) || "DOC"}
            </div>
          </div>

          {/* Holographic effects */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform skew-x-12 translate-x-full group-hover:translate-x-[-200%] transition-transform duration-700"></div>
        </div>

        {/* Hover tooltip */}
        <div className="absolute left-20 top-0 bg-black/90 text-green-300 p-3 rounded-lg border border-green-400/50 min-w-64 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50 font-mono text-sm">
          <div className="space-y-2">
            <div className="font-semibold text-green-400">{file.originalName}</div>
            <div className="text-xs space-y-1">
              <div>Size: {formatFileSize(file.size)}</div>
              <div>Type: {file.type}</div>
              <div>Category: {file.category}</div>
              <div>Uploaded: {new Date(file.uploadDate).toLocaleDateString()}</div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <GrowthStageIndicator stage={file.growthStage || "pre-seed"} size="sm" />
              <FilingIntentSelector value={file.filingIntent || "shimmer-unfiled"} onChange={() => {}} size="sm" />
            </div>
            <div className="flex gap-2 mt-3">
              <Button size="sm" variant="outline" className="h-6 px-2 text-xs border-green-400/50 text-green-300">
                <Eye className="h-3 w-3" />
              </Button>
              <Button size="sm" variant="outline" className="h-6 px-2 text-xs border-blue-400/50 text-blue-300">
                <Download className="h-3 w-3" />
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="h-6 px-2 text-xs border-red-400/50 text-red-300"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteFileMutation.mutate(file.id);
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center space-y-2">
          <BookOpen className="h-8 w-8 animate-spin mx-auto text-purple-400" />
          <p className="text-sm text-muted-foreground font-mono">Loading library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Library Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 cyber-border">
            <Book className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold retro-glow text-purple-300">Digital Library</h2>
            <p className="text-sm text-muted-foreground font-mono">
              {filteredFiles.length} books • {categories.length - 1} categories
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileUpload}
            className="hidden"
            accept=".pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png,.gif,.xlsx,.csv,.ppt,.pptx,.zip,.js,.py,.html,.css"
          />
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadFileMutation.isPending}
            className="cyber-border border-green-400/50 text-green-300 hover:border-green-300"
          >
            <Upload className="h-4 w-4 mr-1" />
            {uploadFileMutation.isPending ? "Adding..." : "Add Book"}
          </Button>
          
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-40 cyber-border bg-black/40 border-purple-400/50">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent className="bg-black border-purple-400/50">
              {categories.map(category => (
                <SelectItem key={category} value={category} className="text-green-300">
                  {category === "all" ? "All Categories" : category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(viewMode === "bookshelf" ? "grid" : "bookshelf")}
            className="cyber-border border-purple-400/50 text-purple-300"
          >
            {viewMode === "bookshelf" ? <Book className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {filteredFiles.length === 0 ? (
        <Card className="p-8 text-center cyber-border bg-black/40 border-purple-400/30">
          <CardContent className="space-y-4">
            <BookOpen className="h-12 w-12 mx-auto text-purple-400/50" />
            <div>
              <h3 className="font-semibold text-purple-300">No books found</h3>
              <p className="text-sm text-muted-foreground font-mono mt-2">
                {searchQuery ? "Try adjusting your search or filters" : "Upload some files to start building your library"}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Bookshelf View */}
          {viewMode === "bookshelf" && (
            <div className="space-y-6">
              {/* Group books by category for bookshelf display */}
              {categories.filter(cat => cat !== "all").map(category => {
                const categoryFiles = filteredFiles.filter(file => file.category === category);
                if (categoryFiles.length === 0) return null;
                
                return (
                  <div key={category} className="space-y-3">
                    <h3 className="text-lg font-semibold text-purple-300 font-mono cyber-glow">
                      {category.toUpperCase()} COLLECTION
                    </h3>
                    
                    {/* Bookshelf */}
                    <div className="relative">
                      {/* Shelf */}
                      <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-r from-amber-700 to-amber-900 border-t-2 border-amber-500/50 shadow-lg cyber-border"></div>
                      
                      {/* Books */}
                      <div className="flex items-end space-x-1 pb-4 overflow-x-auto">
                        {categoryFiles.map((file) => (
                          <BookSpine key={file.id} file={file} />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Grid View */}
          {viewMode === "grid" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFiles.map((file) => (
                <Card key={file.id} className="p-4 cyber-border bg-black/40 border-purple-400/30 hover:border-purple-400/60 transition-colors group">
                  <CardContent className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`p-2 rounded-lg bg-gradient-to-r ${getBookColor(file.category)}`}>
                          <BookOpen className="h-4 w-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate text-purple-300">{file.originalName}</h4>
                          <p className="text-xs text-muted-foreground font-mono">{file.category}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteFileMutation.mutate(file.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
                      <span>{formatFileSize(file.size)}</span>
                      <span>{new Date(file.uploadDate).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <GrowthStageIndicator stage={file.growthStage || "pre-seed"} size="sm" />
                      <FilingIntentSelector value={file.filingIntent || "shimmer-unfiled"} onChange={() => {}} size="sm" />
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1 cyber-border border-green-400/50 text-green-300">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 cyber-border border-blue-400/50 text-blue-300">
                        <Download className="h-3 w-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}