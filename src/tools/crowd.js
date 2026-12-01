import { readFileSync } from "node:fs";
import { tool } from "@openai/agents";
import { z } from "zod";

const cafeteria = JSON.parse(
  readFileSync(new URL("../../data/cafeteria.json", import.meta.url), "utf8")
);

const places = [
  "Cafeteria Sector A",
  "Cafeteria Sector B",
  "Cafeteria Sector C",
  "Subway",
];

export const getCrowdForecast = tool({
  name: "get_crowd_forecast",
  description:
    "Look up simulated crowd levels, estimated waits, and free seats for a 15-minute lunch slot. Omit place to compare all places.",
  parameters: z.object({
    time: z
      .string()
      .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
      .describe("Requested local time in HH:MM format; it is rounded down to the nearest 15-minute slot."),
    place: z.enum(places).optional().describe("Optional cafeteria or Subway location to filter the results."),
  }),
  execute: async ({ time, place }) => {
    console.log("[tool] get_crowd_forecast", { time, place });

    const [hour, minute] = time.split(":").map(Number);
    const slotMinute = Math.floor(minute / 15) * 15;
    const slotTime = `${String(hour).padStart(2, "0")}:${String(slotMinute).padStart(2, "0")}`;
    const slot = cafeteria.slots.find((item) => item.time === slotTime);

    if (!slot) {
      return JSON.stringify({
        requestedTime: time,
        error: "No forecast is available for that time. Forecasts cover 11:30 through 13:30.",
      });
    }

    const forecasts = place
      ? slot.places.filter((item) => item.place === place)
      : slot.places;

    return JSON.stringify({ requestedTime: time, slotTime, forecasts });
  },
});
