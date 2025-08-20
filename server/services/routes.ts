import { storage } from "../storage";
import { generateRoute } from "./kakao";
import type { Itinerary, InsertItinerary } from "@shared/schema";

export class RoutesService {
  async generateItinerary(params: {
    eventIds: string[];
    mode: 'walk' | 'drive';
    userId?: string;
    title?: string;
  }): Promise<{ 
    itinerary: Itinerary; 
    reasons?: string[] 
  }> {
    const { eventIds, mode, userId, title } = params;
    
    if (eventIds.length < 2) {
      throw new Error('At least 2 events are required to create an itinerary');
    }

    // Get event details
    const events = [];
    for (const eventId of eventIds) {
      const event = await storage.getEvent(eventId);
      if (event) {
        events.push(event);
      }
    }

    if (events.length !== eventIds.length) {
      throw new Error('Some events not found');
    }

    // Sort events by start time for logical ordering
    events.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
    
    // Create waypoints for route generation
    const waypoints = events.map(event => ({
      lat: parseFloat(event.lat),
      lng: parseFloat(event.lng),
      name: event.title
    }));

    try {
      // Generate route using Kakao service
      const routeResult = await generateRoute(waypoints, mode);
      
      // Create itinerary
      const itineraryData: InsertItinerary = {
        userId,
        title: title || `${events[0].title} 외 ${events.length - 1}개 장소`,
        eventIds: events.map(e => e.id),
        mode,
        polyline: routeResult.polyline,
        orderedStops: routeResult.orderedStops,
        totalDistance: routeResult.distance.toString(),
        totalDuration: routeResult.duration.toString(),
        isPublic: false
      };

      const itinerary = await storage.createItinerary(itineraryData);
      
      // Generate optimization reasons
      const reasons = [
        `총 ${events.length}개 장소를 효율적으로 연결`,
        `예상 이동시간: ${Math.round(routeResult.duration)}분`,
        `총 거리: ${routeResult.distance.toFixed(1)}km`
      ];

      return { itinerary, reasons };
      
    } catch (error) {
      console.error('Failed to generate route:', error);
      throw new Error('Failed to generate route');
    }
  }

  async getItinerary(id: string): Promise<Itinerary | null> {
    const itinerary = await storage.getItinerary(id);
    return itinerary || null;
  }

  async getUserItineraries(userId: string): Promise<Itinerary[]> {
    return await storage.getUserItineraries(userId);
  }

  async getItineraryWithEvents(id: string): Promise<{
    itinerary: Itinerary;
    events: Array<any>;
  } | null> {
    const itinerary = await storage.getItinerary(id);
    if (!itinerary) return null;

    const events = [];
    for (const eventId of itinerary.eventIds) {
      const event = await storage.getEvent(eventId);
      if (event) events.push(event);
    }

    return { itinerary, events };
  }
}

export const routesService = new RoutesService();
