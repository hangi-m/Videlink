import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, numeric, boolean, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Mood types
export const moodEnum = z.enum([
  "healing",
  "modern", 
  "retro",
  "family",
  "experimental",
  "classic",
  "outdoor",
  "minimal"
]);

export type Mood = z.infer<typeof moodEnum>;

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  preferences: jsonb("preferences").$type<{
    moods: Mood[];
    radius: number;
    notifications: boolean;
  }>(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Events table
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  venue: text("venue"),
  startsAt: timestamp("starts_at").notNull(),
  endsAt: timestamp("ends_at"),
  lat: text("lat").notNull(),
  lng: text("lng").notNull(),
  address: text("address"),
  moods: jsonb("moods").$type<Mood[]>().notNull(),
  imageUrl: text("image_url"),
  source: varchar("source", { enum: ["feed", "manual"] }).notNull().default("feed"),
  sourceUrl: text("source_url"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("events_location_idx").on(table.lat, table.lng),
  index("events_starts_at_idx").on(table.startsAt),
  index("events_moods_idx").on(table.moods),
]);

// Itineraries table
export const itineraries = pgTable("itineraries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  title: text("title"),
  eventIds: jsonb("event_ids").$type<string[]>().notNull(),
  mode: varchar("mode", { enum: ["walk", "drive"] }).notNull().default("walk"),
  polyline: text("polyline"),
  orderedStops: jsonb("ordered_stops").$type<string[]>(),
  totalDistance: numeric("total_distance", { precision: 8, scale: 2 }),
  totalDuration: numeric("total_duration", { precision: 8, scale: 2 }),
  isPublic: boolean("is_public").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User saved events
export const savedEvents = pgTable("saved_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  eventId: varchar("event_id").notNull().references(() => events.id),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("saved_events_user_idx").on(table.userId),
]);

// Analytics events
export const analyticsEvents = pgTable("analytics_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  type: varchar("type").notNull(), // view_event, apply_filter, gen_route, etc.
  payload: jsonb("payload").$type<Record<string, any>>(),
  timestamp: timestamp("timestamp").defaultNow(),
}, (table) => [
  index("analytics_events_type_idx").on(table.type),
  index("analytics_events_timestamp_idx").on(table.timestamp),
]);

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertItinerarySchema = createInsertSchema(itineraries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSavedEventSchema = createInsertSchema(savedEvents).omit({
  id: true,
  createdAt: true,
});

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents).omit({
  id: true,
  timestamp: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Itinerary = typeof itineraries.$inferSelect;
export type InsertItinerary = z.infer<typeof insertItinerarySchema>;
export type SavedEvent = typeof savedEvents.$inferSelect;
export type InsertSavedEvent = z.infer<typeof insertSavedEventSchema>;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
