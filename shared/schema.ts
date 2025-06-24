import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  completed: boolean("completed").default(false),
  priority: text("priority").notNull().default("medium"), // high, medium, low
  dueDate: text("due_date"),
  dueTime: text("due_time"),
  growthStage: text("growth_stage").default("pre-seed"), // pre-seed, bud, bloom, drift, trace
  filingIntent: text("filing_intent").default("shimmer-unfiled"), // seed, preserve, ripple-downstream, bless, archive, compost, shimmer-unfiled, forget-me-not
  jouleValue: integer("joule_value").default(1), // j1-j5 energy value
});

export const files = pgTable("files", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  originalName: text("original_name").notNull(),
  size: integer("size").notNull(),
  type: text("type").notNull(),
  category: text("category").notNull(),
  uploadDate: text("upload_date").notNull(),
  growthStage: text("growth_stage").default("pre-seed"), // pre-seed, bud, bloom, drift, trace
  filingIntent: text("filing_intent").default("shimmer-unfiled"), // seed, preserve, ripple-downstream, bless, archive, compost, shimmer-unfiled, forget-me-not
});

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  date: text("date").notNull(),
  time: text("time").notNull(),
  color: text("color").default("#3B82F6"),
});

export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  progress: integer("progress").default(0), // 0-100
  color: text("color").default("#3B82F6"),
});

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  color: text("color").default("yellow"),
  createdAt: text("created_at").notNull(),
  growthStage: text("growth_stage").default("pre-seed"), // pre-seed, bud, bloom, drift, trace
  filingIntent: text("filing_intent").default("shimmer-unfiled"), // seed, preserve, ripple-downstream, bless, archive, compost, shimmer-unfiled, forget-me-not
  jouleValue: integer("joule_value").default(1), // j1-j5 energy value
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  sender: text("sender").notNull(), // 'user' or 'pond'
  timestamp: text("timestamp").notNull(),
  messageType: text("message_type").default("chat"), // chat, wisdom, care-reminder, blessing
  context: text("context"), // optional context about what triggered the message
  jouleValue: integer("joule_value").default(0), // energy gained from interaction
});

export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true });
export const insertFileSchema = createInsertSchema(files).omit({ id: true });
export const insertEventSchema = createInsertSchema(events).omit({ id: true });
export const insertGoalSchema = createInsertSchema(goals).omit({ id: true });
export const insertNoteSchema = createInsertSchema(notes).omit({ id: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true });

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;

export type InsertFile = z.infer<typeof insertFileSchema>;
export type File = typeof files.$inferSelect;

export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type Goal = typeof goals.$inferSelect;

export type InsertNote = z.infer<typeof insertNoteSchema>;
export type Note = typeof notes.$inferSelect;

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
