import { 
  users, 
  events, 
  itineraries, 
  savedEvents, 
  analyticsEvents,
  type User, 
  type InsertUser,
  type Event,
  type InsertEvent,
  type Itinerary,
  type InsertItinerary,
  type SavedEvent,
  type InsertSavedEvent,
  type AnalyticsEvent,
  type InsertAnalyticsEvent,
  type Mood
} from "@shared/schema";
import { db } from "./db";
import { eq, and, inArray, sql, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User>;
  
  // Event operations
  getEvents(params: {
    lat?: number;
    lng?: number;
    radius?: number;
    moods?: Mood[];
    from?: Date;
    to?: Date;
    limit?: number;
    offset?: number;
  }): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, updates: Partial<InsertEvent>): Promise<Event>;
  clearAllEvents(): Promise<void>;
  
  // Itinerary operations
  getItinerary(id: string): Promise<Itinerary | undefined>;
  createItinerary(itinerary: InsertItinerary): Promise<Itinerary>;
  getUserItineraries(userId: string): Promise<Itinerary[]>;
  
  // Saved events operations
  saveEvent(savedEvent: InsertSavedEvent): Promise<SavedEvent>;
  unsaveEvent(userId: string, eventId: string): Promise<void>;
  getUserSavedEvents(userId: string): Promise<Event[]>;
  
  // Analytics operations
  logEvent(analyticsEvent: InsertAnalyticsEvent): Promise<AnalyticsEvent>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Event operations
  async getEvents(params: {
    lat?: number;
    lng?: number;
    radius?: number;
    moods?: Mood[];
    from?: Date;
    to?: Date;
    limit?: number;
    offset?: number;
  }): Promise<Event[]> {
    const conditions = [eq(events.isActive, true)];

    if (params.moods && params.moods.length > 0) {
      // Filter by moods using JSON contains
      conditions.push(
        sql`${events.moods} ?| ${params.moods}`
      );
    }

    if (params.from) {
      conditions.push(sql`${events.startsAt} >= ${params.from}`);
    }

    if (params.to) {
      conditions.push(sql`${events.startsAt} <= ${params.to}`);
    }

    if (params.lat && params.lng && params.radius) {
      // Spatial query for radius filtering (using approximate distance)
      conditions.push(
        sql`(6371 * acos(cos(radians(${params.lat})) * cos(radians(cast(${events.lat} as float))) * cos(radians(cast(${events.lng} as float)) - radians(${params.lng})) + sin(radians(${params.lat})) * sin(radians(cast(${events.lat} as float))))) <= ${params.radius}`
      );
    }

    let query = db.select().from(events);

    if (conditions.length > 1) {
      query = query.where(and(...conditions));
    } else if (conditions.length === 1) {
      query = query.where(conditions[0]);
    }

    query = query.orderBy(asc(events.startsAt));

    if (params.limit) {
      query = query.limit(params.limit);
    }

    if (params.offset) {
      query = query.offset(params.offset);
    }

    return await query;
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db
      .insert(events)
      .values(insertEvent)
      .returning();
    return event;
  }

  async updateEvent(id: string, updates: Partial<InsertEvent>): Promise<Event> {
    const [event] = await db
      .update(events)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return event;
  }

  async clearAllEvents(): Promise<void> {
    await db.delete(events);
  }

  // Itinerary operations
  async getItinerary(id: string): Promise<Itinerary | undefined> {
    const [itinerary] = await db.select().from(itineraries).where(eq(itineraries.id, id));
    return itinerary;
  }

  async createItinerary(insertItinerary: InsertItinerary): Promise<Itinerary> {
    const [itinerary] = await db
      .insert(itineraries)
      .values(insertItinerary)
      .returning();
    return itinerary;
  }

  async getUserItineraries(userId: string): Promise<Itinerary[]> {
    return await db.select().from(itineraries)
      .where(eq(itineraries.userId, userId))
      .orderBy(desc(itineraries.createdAt));
  }

  // Saved events operations
  async saveEvent(insertSavedEvent: InsertSavedEvent): Promise<SavedEvent> {
    const [savedEvent] = await db
      .insert(savedEvents)
      .values(insertSavedEvent)
      .returning();
    return savedEvent;
  }

  async unsaveEvent(userId: string, eventId: string): Promise<void> {
    await db.delete(savedEvents)
      .where(and(
        eq(savedEvents.userId, userId),
        eq(savedEvents.eventId, eventId)
      ));
  }

  async getUserSavedEvents(userId: string): Promise<Event[]> {
    const result = await db
      .select({ event: events })
      .from(savedEvents)
      .innerJoin(events, eq(savedEvents.eventId, events.id))
      .where(eq(savedEvents.userId, userId))
      .orderBy(desc(savedEvents.createdAt));

    return result.map(r => r.event);
  }

  // Analytics operations
  async logEvent(insertAnalyticsEvent: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const [analyticsEvent] = await db
      .insert(analyticsEvents)
      .values(insertAnalyticsEvent)
      .returning();
    return analyticsEvent;
  }
}

export const storage = new DatabaseStorage();
