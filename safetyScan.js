// backend/src/services/safetyScan.js
// Fast in-memory text safety check used by WebSocket (before DB write)

const BLOCKED = [
  'meet me', 'my address', 'my phone', 'my number', 'call me on',
  'add me on', 'find me on', 'snapchat', 'whatsapp', 'tiktok',
  'instagram', 'dont tell', "don't tell", 'keep it secret',
];

const PII = [
  /\b\d{10,}\b/,
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
];

export async function checkTextSafety(text) {
  const lower = text.toLowerCase();
  for (const word of BLOCKED) {
    if (lower.includes(word)) return { safe: false, reason: 'blocked_phrase' };
  }
  for (const re of PII) {
    if (re.test(text)) return { safe: false, reason: 'pii_detected' };
  }
  return { safe: true };
}
