import { storage } from "../storage";
import { labelEvent } from "./openai";
import type { Event, InsertEvent, Mood } from "@shared/schema";

export class EventsService {
  async searchEvents(params: {
    lat?: number;
    lng?: number;
    radius?: number;
    moods?: Mood[];
    from?: string;
    to?: string;
    limit?: number;
    offset?: number;
  }) {
    const searchParams = {
      ...params,
      from: params.from ? new Date(params.from) : undefined,
      to: params.to ? new Date(params.to) : undefined,
      limit: params.limit || 50,
      offset: params.offset || 0
    };

    const events = await storage.getEvents(searchParams);
    
    return {
      events,
      nextCursor: events.length === searchParams.limit ? 
        (searchParams.offset + searchParams.limit).toString() : undefined
    };
  }

  async getEventById(id: string): Promise<Event | null> {
    const event = await storage.getEvent(id);
    return event || null;
  }

  async createEvent(eventData: Omit<InsertEvent, 'moods'> & { 
    moods?: Mood[] 
  }): Promise<Event> {
    let moods = eventData.moods;
    
    // If no moods provided, use AI labeling
    if (!moods || moods.length === 0) {
      try {
        const labeling = await labelEvent(eventData.title, eventData.description);
        moods = labeling.moods;
        
        // Update description with AI summary if not provided
        if (!eventData.description && labeling.summary) {
          eventData.description = labeling.summary;
        }
      } catch (error) {
        console.error('Failed to label event:', error);
        moods = ["modern"]; // fallback
      }
    }

    const insertData: InsertEvent = {
      ...eventData,
      moods: moods!,
      lat: eventData.lat.toString(),
      lng: eventData.lng.toString()
    };

    return await storage.createEvent(insertData);
  }

  async batchLabelEvents(eventIds?: string[]): Promise<{ updated: number }> {
    let eventsToLabel: Event[];
    
    if (eventIds && eventIds.length > 0) {
      // Label specific events
      eventsToLabel = [];
      for (const id of eventIds) {
        const event = await storage.getEvent(id);
        if (event) eventsToLabel.push(event);
      }
    } else {
      // Label events with minimal or no mood data
      const allEvents = await storage.getEvents({ limit: 100 });
      eventsToLabel = allEvents.filter(event => 
        !event.moods || event.moods.length === 0
      );
    }

    let updated = 0;
    
    for (const event of eventsToLabel) {
      try {
        const labeling = await labelEvent(event.title, event.description);
        
        await storage.updateEvent(event.id, {
          moods: labeling.moods,
          description: event.description || labeling.summary
        });
        
        updated++;
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      } catch (error) {
        console.error(`Failed to label event ${event.id}:`, error);
      }
    }

    return { updated };
  }

  async getUserSavedEvents(userId: string): Promise<Event[]> {
    return await storage.getUserSavedEvents(userId);
  }

  async saveEvent(userId: string, eventId: string): Promise<void> {
    await storage.saveEvent({ userId, eventId });
  }

  async unsaveEvent(userId: string, eventId: string): Promise<void> {
    await storage.unsaveEvent(userId, eventId);
  }
}

export const eventsService = new EventsService();
