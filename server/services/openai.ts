import OpenAI from "openai";
import type { Mood } from "@shared/schema";

const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export interface EventLabeling {
  summary: string;
  moods: Mood[];
}

export async function labelEvent(
  title: string, 
  description?: string
): Promise<EventLabeling> {
  if (!openai) {
    console.log('OpenAI not configured, using fallback classification');
    return fallbackClassification(title, description);
  }

  try {
    const content = `${title}${description ? '. ' + description : ''}`;
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an expert at analyzing events and exhibitions. Analyze the given event and provide a 3-sentence summary and 2-3 mood tags that best describe the atmosphere and experience."
        },
        {
          role: "user",
          content: `다음 전시/이벤트를 3문장으로 요약하고, 아래 분위기 중 2-3개를 선택해서 JSON으로 반환하라:

분위기 옵션: healing, modern, retro, family, experimental, classic, outdoor, minimal

이벤트: ${content}

응답 형식:
{
  "summary": "3문장 요약",
  "moods": ["mood1", "mood2", "mood3"]
}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    // Validate moods
    const validMoods: Mood[] = ["healing", "modern", "retro", "family", "experimental", "classic", "outdoor", "minimal"];
    const filteredMoods = (result.moods || []).filter((mood: string) => 
      validMoods.includes(mood as Mood)
    ) as Mood[];

    return {
      summary: result.summary || content.substring(0, 200) + "...",
      moods: filteredMoods.length > 0 ? filteredMoods : ["modern"] as Mood[]
    };
  } catch (error) {
    console.error("Failed to label event with OpenAI:", error);
    
    // Fallback to keyword-based classification
    return fallbackClassification(title, description);
  }
}

function fallbackClassification(title: string, description?: string): EventLabeling {
  const content = `${title} ${description || ''}`.toLowerCase();
  const moods: Mood[] = [];

  // Simple keyword matching
  if (content.match(/힐링|명상|자연|평화|치유|웰니스|요가/)) moods.push("healing");
  if (content.match(/현대|모던|디지털|AI|기술|혁신|미래/)) moods.push("modern");
  if (content.match(/레트로|빈티지|80년대|90년대|클래식|옛날/)) moods.push("retro");
  if (content.match(/가족|아이|어린이|패밀리|체험|교육/)) moods.push("family");
  if (content.match(/실험|아방가르드|컨템포러리|창작|새로운/)) moods.push("experimental");
  if (content.match(/클래식|전통|고전|문화재|역사/)) moods.push("classic");
  if (content.match(/야외|공원|자연|산책|축제|페스티벌/)) moods.push("outdoor");
  if (content.match(/미니멀|단순|깔끔|모노톤|백색/)) moods.push("minimal");

  return {
    summary: `${title}${description ? '. ' + description.substring(0, 100) + '...' : ''}`,
    moods: moods.length > 0 ? moods.slice(0, 3) : ["modern"]
  };
}

export async function batchLabelEvents(events: Array<{
  id: string;
  title: string;
  description?: string;
}>): Promise<Array<{
  id: string;
  labeling: EventLabeling;
}>> {
  const results = [];
  
  // Process in batches to avoid rate limits
  for (const event of events) {
    try {
      const labeling = await labelEvent(event.title, event.description);
      results.push({
        id: event.id,
        labeling
      });
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error(`Failed to label event ${event.id}:`, error);
      results.push({
        id: event.id,
        labeling: fallbackClassification(event.title, event.description)
      });
    }
  }
  
  return results;
}
