// Session memory for Ella.
//
// Language models are stateless: they only "remember" what is included in the
// current request. To give Ella a memory we:
//   1. collect  – the browser sends each message together with a conversation ID,
//   2. save     – the server stores every turn under that ID,
//   3. recall   – earlier turns are sent to the Agent with the new message,
//   4. repeat   – this happens for every message in the conversation.
//
// The memory lives in the server's RAM (on your own computer while you run
// `npm start`). Restarting the server clears it.

import { MemorySession } from "@openai/agents";

// conversation ID -> MemorySession (the Agents SDK's in-memory history store).
// Each conversation gets its own entry, so histories are never mixed.
const sessions = new Map();

// Only accept simple IDs like the ones crypto.randomUUID() creates.
export function isValidSessionId(sessionId) {
  return typeof sessionId === "string" && /^[A-Za-z0-9-]{8,100}$/.test(sessionId);
}

// Return this conversation's memory, creating an empty one the first time.
export function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, new MemorySession({ sessionId }));
  }
  return sessions.get(sessionId);
}
