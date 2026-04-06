import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { image } = await req.json();
    if (!image) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Strip data URL prefix to get raw base64
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const mimeMatch = image.match(/^data:(image\/\w+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        messages: [
          {
            role: "system",
            content:
              "You are an OCR assistant that extracts structured data from photographs of handwritten index cards. The cards typically contain meeting notes with a title, date, attendees, notes, and action items. Extract all information accurately. If you cannot read something clearly, make your best guess and note uncertainty.",
          },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: `data:${mimeType};base64,${base64Data}` },
              },
              {
                type: "text",
                text: "Extract the structured information from this index card image. Use the extract_card_data tool to return the results.",
              },
            ],
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_card_data",
              description: "Extract structured data from an index card image",
              parameters: {
                type: "object",
                properties: {
                  title: {
                    type: "string",
                    description: "Meeting title or card heading",
                  },
                  date: {
                    type: "string",
                    description: "Date in YYYY-MM-DD format. If unclear, use today's date.",
                  },
                  attendees: {
                    type: "array",
                    items: { type: "string" },
                    description: "List of people mentioned or attendees",
                  },
                  notes: {
                    type: "string",
                    description: "Main body notes from the card",
                  },
                  actionItems: {
                    type: "array",
                    items: { type: "string" },
                    description: "Action items, tasks, or follow-ups identified on the card",
                  },
                  cardType: {
                    type: "string",
                    enum: ["meeting", "idea", "follow-up", "other"],
                    description: "The type of card content",
                  },
                  suggestedTags: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        label: { type: "string" },
                        type: {
                          type: "string",
                          enum: ["project", "person", "category"],
                        },
                      },
                      required: ["label", "type"],
                    },
                    description: "Suggested tags based on content (projects, people, categories)",
                  },
                },
                required: ["title", "date", "attendees", "notes", "actionItems", "cardType"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "extract_card_data" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Credits exhausted" }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const result = await response.json();
    const toolCall = result.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      throw new Error("No structured data returned from AI");
    }

    const extracted = JSON.parse(toolCall.function.arguments);

    // Convert suggestedTags to CardTag format
    const tags = (extracted.suggestedTags || []).map(
      (t: { label: string; type: string }, i: number) => ({
        id: `tag-${Date.now()}-${i}`,
        label: t.label,
        type: t.type,
      })
    );

    return new Response(
      JSON.stringify({
        title: extracted.title || "Untitled Card",
        date: extracted.date || new Date().toISOString().split("T")[0],
        attendees: extracted.attendees || [],
        notes: extracted.notes || "",
        actionItems: extracted.actionItems || [],
        cardType: extracted.cardType || "meeting",
        tags,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (e) {
    console.error("extract-card error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
