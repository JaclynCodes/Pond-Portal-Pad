import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, insertFileSchema, insertEventSchema, insertGoalSchema, insertNoteSchema, insertMessageSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
// @ts-ignore
import { JewelPersonality } from "./jewel/jewel.js";

// Initialize Jewel personality for intelligent pond responses
const jewel = new JewelPersonality();

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Tasks routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks", details: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const validatedTask = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedTask);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid task data" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const task = await storage.updateTask(id, updates);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteTask(id);
      if (!deleted) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: "Failed to delete task" });
    }
  });

  // Files routes
  app.get("/api/files", async (req, res) => {
    try {
      const files = await storage.getFiles();
      res.json(files);
    } catch (error) {
      console.error("Error fetching files:", error);
      res.status(500).json({ error: "Failed to fetch files", details: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/files", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const fileData = {
        name: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        type: req.file.mimetype,
        category: req.body.category || "uncategorized",
        uploadDate: new Date().toISOString(),
      };

      const file = await storage.createFile(fileData);
      res.status(201).json(file);
    } catch (error) {
      res.status(400).json({ error: "Failed to upload file" });
    }
  });

  app.delete("/api/files/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const file = await storage.getFile(id);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }

      // Delete physical file
      const filePath = path.join(uploadDir, file.name);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      const deleted = await storage.deleteFile(id);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: "Failed to delete file" });
    }
  });

  // Events routes
  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ error: "Failed to fetch events", details: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const validatedEvent = insertEventSchema.parse(req.body);
      const event = await storage.createEvent(validatedEvent);
      res.status(201).json(event);
    } catch (error) {
      res.status(400).json({ error: "Invalid event data" });
    }
  });

  app.patch("/api/events/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const event = await storage.updateEvent(id, updates);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(400).json({ error: "Failed to update event" });
    }
  });

  app.delete("/api/events/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteEvent(id);
      if (!deleted) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: "Failed to delete event" });
    }
  });

  // Goals routes
  app.get("/api/goals", async (req, res) => {
    try {
      const goals = await storage.getGoals();
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ error: "Failed to fetch goals", details: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      const validatedGoal = insertGoalSchema.parse(req.body);
      const goal = await storage.createGoal(validatedGoal);
      res.status(201).json(goal);
    } catch (error) {
      res.status(400).json({ error: "Invalid goal data" });
    }
  });

  app.patch("/api/goals/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const goal = await storage.updateGoal(id, updates);
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json(goal);
    } catch (error) {
      res.status(400).json({ error: "Failed to update goal" });
    }
  });

  app.delete("/api/goals/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteGoal(id);
      if (!deleted) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: "Failed to delete goal" });
    }
  });

  // Notes routes
  app.get("/api/notes", async (req, res) => {
    try {
      const notes = await storage.getNotes();
      res.json(notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ error: "Failed to fetch notes", details: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/notes", async (req, res) => {
    try {
      const validatedNote = insertNoteSchema.parse(req.body);
      const note = await storage.createNote(validatedNote);
      res.status(201).json(note);
    } catch (error) {
      res.status(400).json({ error: "Invalid note data" });
    }
  });

  app.patch("/api/notes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const note = await storage.updateNote(id, updates);
      if (!note) {
        return res.status(404).json({ error: "Note not found" });
      }
      res.json(note);
    } catch (error) {
      res.status(400).json({ error: "Failed to update note" });
    }
  });

  app.delete("/api/notes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteNote(id);
      if (!deleted) {
        return res.status(404).json({ error: "Note not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: "Failed to delete note" });
    }
  });

  // Messages endpoints
  app.get("/api/messages", async (_req, res) => {
    try {
      const messages = await storage.getMessages();
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages", details: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      const validatedMessage = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(validatedMessage);
      
      // If this is a user message, generate an intelligent pond response
      if (message.sender === "user") {
        setTimeout(async () => {
          try {
            console.log("Generating Jewel response for:", message.content);
            
            // Check if this is a filing request
            const isFilingRequest = message.content.toLowerCase().includes('file') || 
                                   message.content.toLowerCase().includes('organize') ||
                                   message.content.toLowerCase().includes('tidy') ||
                                   message.content.toLowerCase().includes('sort');
            
            if (isFilingRequest) {
              // Perform automated filing
              const tasks = await storage.getTasks();
              const notes = await storage.getNotes();
              
              const filedItems = [];
              
              // File unfiled tasks
              for (const task of tasks) {
                if (!task.filingIntent || task.filingIntent === 'shimmer-unfiled') {
                  const filing = jewel.analyzeItemForFiling(task, 'task');
                  await storage.updateTask(task.id, {
                    filingIntent: filing.filingIntent,
                    growthStage: filing.growthStage
                  });
                  filedItems.push({ ...task, ...filing });
                }
              }
              
              // File unfiled notes
              for (const note of notes) {
                if (!note.filingIntent || note.filingIntent === 'shimmer-unfiled') {
                  const filing = jewel.analyzeItemForFiling(note, 'note');
                  await storage.updateNote(note.id, {
                    filingIntent: filing.filingIntent,
                    growthStage: filing.growthStage
                  });
                  filedItems.push({ ...note, ...filing });
                }
              }
              
              const response = jewel.generateFilingResponse(filedItems);
              
              await storage.createMessage({
                content: response.content,
                sender: "pond",
                timestamp: new Date().toISOString(),
                messageType: response.messageType || "pond",
                context: "filing_response",
                jouleValue: 2
              });
              return;
            }
            
            // Use enhanced response for temporal attunement queries
            let response;
            if (message.content.toLowerCase().includes('news') || 
                message.content.toLowerCase().includes('world') || 
                message.content.toLowerCase().includes('current')) {
              response = await jewel.generateEnhancedResponse(message.content);
            } else {
              response = jewel.generateResponse(message.content);
            }
            
            console.log("Jewel response:", response);
            
            await storage.createMessage({
              content: response.content,
              sender: "pond",
              timestamp: new Date().toISOString(),
              messageType: response.messageType || "chat",
              context: "jewel_response",
              jouleValue: 1
            });
            console.log("Pond response saved successfully");
        } catch (err: unknown) {
          console.error("Failed to generate pond response:", err);
          if (err instanceof Error) {
            console.error("Error details:", err.stack);
          }
          // Fallback response
          await storage.createMessage({
            content: "The pond reflects your words with gentle understanding. I'm here to help tend your digital garden.",
            sender: "pond",
            timestamp: new Date().toISOString(),
            messageType: "chat",
            context: "fallback_response",
            jouleValue: 1
          });
        }
      }, 1500);
    }
      
      res.json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to create message" });
    }
  });

  app.delete("/api/messages/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteMessage(id);
      if (!success) {
        return res.status(404).json({ error: "Message not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete message" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
