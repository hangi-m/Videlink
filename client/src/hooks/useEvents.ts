import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { analytics } from "@/lib/analytics";
import type { Event, Mood } from "@/types";

interface EventsParams {
  lat?: number;
  lng?: number;
  radius?: number;
  moods?: Mood[];
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}

export function useEvents(params: EventsParams = {}) {
  return useQuery({
    queryKey: ["/api/events", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          if (Array.isArray(value)) {
            value.forEach(v => searchParams.append(key, v.toString()));
          } else {
            searchParams.set(key, value.toString());
          }
        }
      });

      const response = await fetch(`/api/events?${searchParams}`);
      if (!response.ok) {
        throw new Error('Failed to fetch events');
      }
      
      const data = await response.json();
      
      // Track analytics
      analytics.applyFilter({
        moods: params.moods,
        radius: params.radius,
        dateRange: params.from && params.to ? { from: params.from, to: params.to } : undefined
      });
      
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

export function useEvent(id: string | undefined) {
  return useQuery({
    queryKey: ["/api/events", id],
    queryFn: async () => {
      if (!id) throw new Error("Event ID is required");
      
      const response = await fetch(`/api/events/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch event');
      }
      
      const event = await response.json();
      
      // Track analytics
      analytics.viewEvent(id);
      
      return event;
    },
    enabled: !!id,
  });
}

export function useCreateRoute() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (params: {
      eventIds: string[];
      mode: "walk" | "drive";
      userId?: string;
      title?: string;
    }) => {
      const response = await apiRequest("POST", "/api/route", params);
      const data = await response.json();
      
      // Track analytics
      analytics.generateRoute(params.eventIds, params.mode);
      
      return data;
    },
    onSuccess: () => {
      // Invalidate itineraries cache if needed
      queryClient.invalidateQueries({ queryKey: ["/api/itineraries"] });
    },
  });
}

export function useItinerary(id: string | undefined) {
  return useQuery({
    queryKey: ["/api/itinerary", id],
    queryFn: async () => {
      if (!id) throw new Error("Itinerary ID is required");
      
      const response = await fetch(`/api/itinerary/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch itinerary');
      }
      
      return response.json();
    },
    enabled: !!id,
  });
}

export function useSaveEvent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ userId, eventId }: { userId: string; eventId: string }) => {
      return await apiRequest("POST", `/api/users/${userId}/saved-events`, { eventId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-events"] });
    },
  });
}

export function useUnsaveEvent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ userId, eventId }: { userId: string; eventId: string }) => {
      return await apiRequest("DELETE", `/api/users/${userId}/saved-events/${eventId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-events"] });
    },
  });
}

export function useDownloadICS() {
  return useMutation({
    mutationFn: async ({ type, id }: { type: "event" | "itinerary"; id: string }) => {
      const response = await fetch(`/api/ics/${type}/${id}`);
      if (!response.ok) {
        throw new Error('Failed to generate calendar file');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-${id}.ics`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      // Track analytics
      analytics.addCalendarIcs(type, id);
    },
  });
}
