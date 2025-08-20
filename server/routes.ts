// server/routes.ts
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { eventsService } from "./services/events";
import { routesService } from "./services/routes";
import { z } from "zod";

/** ───────── Mood enum: 리터럴로 고정하여 타입 유도 ───────── */
const MOODS = [
  "healing", "modern", "retro", "family",
  "experimental", "classic", "outdoor", "minimal",
] as const;
type Mood = typeof MOODS[number];
const moodZ = z.enum(MOODS);

/** ───────── ICS utils ───────── */
const icsEscape = (s: string = "") =>
  s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const safeId = (x: any): string => (x?._id?.toString?.() ?? x?.id ?? "").toString();
const formatICSDate = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health
  app.get("/api/health", async (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Events search
  app.get("/api/events", async (req, res) => {
    try {
      const querySchema = z.object({
        lat: z.coerce.number().min(-90).max(90).optional(),
        lng: z.coerce.number().min(-180).max(180).optional(),
        radius: z.coerce.number().min(0).max(100).default(10).optional(),
        mood: z.array(moodZ).optional(),
        from: z.string().datetime().optional(), // 서비스가 string 기대
        to: z.string().datetime().optional(),   // 서비스가 string 기대
        limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
        offset: z.coerce.number().int().min(0).default(0).optional(),
      });

      const parsed = querySchema.parse({
        ...req.query,
        mood: req.query.mood
          ? (Array.isArray(req.query.mood) ? req.query.mood : [req.query.mood])
          : undefined,
      });

      const result = await eventsService.searchEvents({
        lat: parsed.lat,
        lng: parsed.lng,
        radius: parsed.radius,
        moods: parsed.mood,           // Mood[] | undefined
        from: parsed.from,            // string | undefined
        to: parsed.to,                // string | undefined
        limit: parsed.limit ?? 20,
        offset: parsed.offset ?? 0,
      });

      // non-blocking analytics
      (async () => {
        try {
          await storage.logEvent({
            userId: undefined,
            type: "apply_filter",
            payload: {
              moods: parsed.mood ?? [],
              radius: parsed.radius ?? 10,
              lat: parsed.lat ?? 37.5665,
              lng: parsed.lng ?? 126.9780,
            },
          });
        } catch (e) { console.error("Analytics logging error:", e); }
      })();

      res.json(result);
    } catch (error) {
      console.error("Events search error:", error);
      res.status(400).json({ message: "Invalid search parameters" });
    }
  });

  // Get event
  app.get("/api/events/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const event = await eventsService.getEventById(id);
      if (!event) return res.status(404).json({ message: "Event not found" });

      (async () => {
        try {
          await storage.logEvent({ userId: undefined, type: "view_event", payload: { eventId: id } });
        } catch (e) { console.error("Analytics logging error:", e); }
      })();

      res.json(event);
    } catch (error) {
      console.error("Get event error:", error);
      res.status(500).json({ message: "Failed to fetch event" });
    }
  });

  // Generate route
  app.post("/api/route", async (req, res) => {
    try {
      const bodySchema = z.object({
        eventIds: z.array(z.string()).min(2),
        mode: z.enum(["walk", "drive"] as const).default("walk"),
        userId: z.string().optional(),
        title: z.string().optional(),
      });
      const body = bodySchema.parse(req.body);

      const result = await routesService.generateItinerary(body);

      (async () => {
        try {
          await storage.logEvent({
            userId: body.userId,
            type: "gen_route",
            payload: { eventIds: body.eventIds, mode: body.mode },
          });
        } catch (e) { console.error("Analytics logging error:", e); }
      })();

      res.json(result);
    } catch (error) {
      console.error("Route generation error:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to generate route" });
    }
  });

  // Get itinerary
  app.get("/api/itinerary/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await routesService.getItineraryWithEvents(id);
      if (!result) return res.status(404).json({ message: "Itinerary not found" });
      res.json(result);
    } catch (error) {
      console.error("Get itinerary error:", error);
      res.status(500).json({ message: "Failed to fetch itinerary" });
    }
  });

  // Batch label
  app.post("/api/label", async (req, res) => {
    try {
      const bodySchema = z.object({ ids: z.array(z.string()).optional() });
      const body = bodySchema.parse(req.body);
      const result = await eventsService.batchLabelEvents(body.ids);
      res.json(result);
    } catch (error) {
      console.error("Batch labeling error:", error);
      res.status(500).json({ message: "Failed to label events" });
    }
  });

  // Danger: clear all
  app.delete("/api/events", async (_req, res) => {
    try {
      await storage.clearAllEvents();
      res.json({ message: "All events cleared" });
    } catch (error) {
      console.error("Clear events error:", error);
      res.status(500).json({ message: "Failed to clear events" });
    }
  });

  // Seed
  app.post("/api/seed", async (_req, res) => {
    try {
      const sampleEvents: Array<{
        title: string;
        description?: string;
        venue?: string;
        address?: string;
        lat: string;  // ← createEvent이 string 기대
        lng: string;  // ← createEvent이 string 기대
        startsAt: Date;
        endsAt?: Date;
        moods: Mood[];
        imageUrl?: string;
      }> = [
        {
          title: "서울시립미술관 현대미술 전시",
          description: "현대 한국 작가들의 실험적인 작품을 만날 수 있는 특별 전시입니다.",
          venue: "서울시립미술관",
          address: "서울특별시 중구 덕수궁길 61",
          lat: "37.5659",
          lng: "126.9751",
          startsAt: new Date("2024-08-15T10:00:00Z"),
          endsAt: new Date("2024-08-15T18:00:00Z"),
          moods: ["modern", "experimental"],
          imageUrl: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&h=300&fit=crop",
        },
        {
          title: "한옥마을 전통차 체험",
          description: "고즈넉한 한옥에서 전통차를 마시며 힐링하는 시간을 가져보세요.",
          venue: "북촌한옥마을",
          address: "서울특별시 종로구 계동길 37",
          lat: "37.5814",
          lng: "126.9834",
          startsAt: new Date("2024-08-15T14:00:00Z"),
          endsAt: new Date("2024-08-15T16:00:00Z"),
          moods: ["healing", "classic"],
          imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
        },
        {
          title: "홍대 레트로 음악 축제",
          description: "80-90년대 음악과 함께하는 추억의 레트로 파티입니다.",
          venue: "홍대 클럽데이",
          address: "서울특별시 마포구 와우산로 144",
          lat: "37.5519",
          lng: "126.9203",
          startsAt: new Date("2024-08-15T20:00:00Z"),
          endsAt: new Date("2024-08-15T23:59:00Z"),
          moods: ["retro", "experimental"],
          imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop",
        },
        {
          title: "한강공원 가족 피크닉",
          description: "가족과 함께 한강에서 즐기는 야외 피크닉 활동입니다.",
          venue: "여의도한강공원",
          address: "서울특별시 영등포구 여의동로 330",
          lat: "37.5285",
          lng: "126.9342",
          startsAt: new Date("2024-08-16T11:00:00Z"),
          endsAt: new Date("2024-08-16T17:00:00Z"),
          moods: ["family", "outdoor"],
          imageUrl: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=300&fit=crop",
        },
        {
          title: "명동 미니멀 갤러리 전시",
          description: "간결하고 세련된 현대 미술 작품들을 감상할 수 있습니다.",
          venue: "갤러리 현대",
          address: "서울특별시 중구 사간동 80",
          lat: "37.5735",
          lng: "126.9788",
          startsAt: new Date("2024-08-16T10:00:00Z"),
          endsAt: new Date("2024-08-16T19:00:00Z"),
          moods: ["minimal", "modern"],
          imageUrl: "https://images.unsplash.com/photo-1578321272176-b7bbc0679853?w=400&h=300&fit=crop",
        },
      ];

      const createdEvents = [];
      for (const eventData of sampleEvents) {
        const event = await eventsService.createEvent(eventData);
        createdEvents.push(event);
      }

      res.json({
        message: "Sample events created successfully",
        count: createdEvents.length,
        events: createdEvents,
      });
    } catch (error) {
      console.error("Seed error:", error);
      res.status(500).json({ message: "Failed to seed events" });
    }
  });

  // ICS
  app.get("/api/ics/:type/:id", async (req, res) => {
    try {
      const { type, id } = req.params;

      if (type === "event") {
        const event = await eventsService.getEventById(id);
        if (!event) return res.status(404).json({ message: "Event not found" });

        const ics = generateEventICS(event);
        res.setHeader("Content-Type", "text/calendar");
        res.setHeader("Content-Disposition", `attachment; filename="${icsEscape(event.title)}.ics"`);
        res.send(ics);
      } else if (type === "itinerary") {
        const result = await routesService.getItineraryWithEvents(id);
        if (!result) return res.status(404).json({ message: "Itinerary not found" });

        const ics = generateItineraryICS(result.itinerary, result.events);
        res.setHeader("Content-Type", "text/calendar");
        res.setHeader("Content-Disposition", `attachment; filename="${icsEscape(result.itinerary.title)}.ics"`);
        res.send(ics);
      } else {
        res.status(400).json({ message: "Invalid type" });
      }
    } catch (error) {
      console.error("ICS generation error:", error);
      res.status(500).json({ message: "Failed to generate calendar file" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

/** ───────── ICS builders ───────── */
function generateEventICS(event: any): string {
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : new Date(start.getTime() + 2 * 60 * 60 * 1000);

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Videlink//Event Calendar//EN
BEGIN:VEVENT
UID:${safeId(event)}@videlink.app
DTSTAMP:${formatICSDate(new Date())}
DTSTART:${formatICSDate(start)}
DTEND:${formatICSDate(end)}
SUMMARY:${icsEscape(event.title)}
DESCRIPTION:${icsEscape(event.description ?? "")}
LOCATION:${icsEscape(event.venue ?? "")}
END:VEVENT
END:VCALENDAR`;
}

function generateItineraryICS(itinerary: any, events: any[]): string {
  const stamp = formatICSDate(new Date());
  let out = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Videlink//Itinerary Calendar//EN`;

  for (const ev of events) {
    const start = new Date(ev.startsAt);
    const end = ev.endsAt ? new Date(ev.endsAt) : new Date(start.getTime() + 2 * 60 * 60 * 1000);

    out += `
BEGIN:VEVENT
UID:${safeId(ev)}-${safeId(itinerary)}@videlink.app
DTSTAMP:${stamp}
DTSTART:${formatICSDate(start)}
DTEND:${formatICSDate(end)}
SUMMARY:${icsEscape(ev.title)} (${icsEscape(itinerary.title)})
DESCRIPTION:${icsEscape(ev.description ?? "")}
LOCATION:${icsEscape(ev.venue ?? "")}
END:VEVENT`;
  }

  out += `
END:VCALENDAR`;
  return out;
}
