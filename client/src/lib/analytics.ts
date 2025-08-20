import { apiRequest } from "./queryClient";

export interface AnalyticsEvent {
  type: "view_event" | "apply_filter" | "gen_route" | "save_itinerary" | "share_kakao" | "add_calendar_ics";
  payload: Record<string, any>;
}

export async function trackEvent(event: AnalyticsEvent) {
  try {
    await apiRequest("POST", "/api/analytics", {
      type: event.type,
      payload: event.payload,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    // Analytics failures shouldn't break the app
    console.warn("Failed to track analytics event:", error);
  }
}

export const analytics = {
  viewEvent: (eventId: string) => {
    trackEvent({
      type: "view_event",
      payload: { eventId }
    });
  },

  applyFilter: (filters: {
    moods?: string[];
    radius?: number;
    dateRange?: { from: string; to: string };
  }) => {
    trackEvent({
      type: "apply_filter",
      payload: filters
    });
  },

  generateRoute: (eventIds: string[], mode: string) => {
    trackEvent({
      type: "gen_route",
      payload: { eventIds, mode }
    });
  },

  saveItinerary: (itineraryId: string) => {
    trackEvent({
      type: "save_itinerary",
      payload: { itineraryId }
    });
  },

  shareKakao: (type: "event" | "itinerary", id: string) => {
    trackEvent({
      type: "share_kakao",
      payload: { type, id }
    });
  },

  addCalendarIcs: (type: "event" | "itinerary", id: string) => {
    trackEvent({
      type: "add_calendar_ics",
      payload: { type, id }
    });
  }
};
