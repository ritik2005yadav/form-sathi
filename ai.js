// Optional AI fallback. Used only when ANTHROPIC_API_KEY is set AND the built-in parser
// could not understand an answer. Claude returns the value as plain canonical text
// ("10000", "5 self wife child child mother", "road"), which the same rule parser then
// turns into the stored value, so the AI can never write a field shape the app doesn't expect.
import Anthropic from '@anthropic-ai/sdk';

const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
const MODEL = process.env.AI_MODEL?.trim() || 'claude-opus-5-5';
const client = apiKey ? new Anthropic({ apiKey, timeout: 15_000, maxRetries: 1 }) : null;

export const aiEnabled = Boolean(client);
export const aiModel = MODEL;

const FORMAT_RULES = {
  choice: (f) => `one option id from: ${f.options.map((o) => o.id).join(', ')}`,
  name: () => 'the person\'s name only, in the script it was spoken in, without words like "mera naam" or "hai"',
  amount: () => 'a whole number of rupees using digits only, e.g. 10000',
  duration: () => 'a number of days using digits only, e.g. 3 for "teen din", 7 for "ek hafta"',
  family: () => 'the total count followed by members using only these words: self spouse child mother father sibling grandparent, e.g. "5 self spouse child child mother"',
  digits: (f) => `exactly ${f.length} digits, nothing else`,
  text: () => 'a short clean sentence in the language it was spoken in',
  location: () => 'the place or address as spoken, cleaned up',
};

const SYSTEM = `You help fill Indian government forms from a citizen's spoken answer.
The answer comes from speech recognition, so it may be in Hindi, Kannada, English or a mix,
written in Devanagari, Kannada script or Latin letters, and may contain recognition errors.
Convert the answer into the value for ONE form field.
Reply with JSON only, no other text: {"value": string or null, "confidence": number from 0 to 1}.
Use null when the answer does not contain the information. Never invent details.`;

function extractJson(text) {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    return JSON.parse(m[0]);
  } catch {
    return null;
  }
}

export async function understand(field, answer, question) {
  if (!client) return { ok: false, reason: 'ai_disabled' };
  const rule = (FORMAT_RULES[field.type] || FORMAT_RULES.text)(field);
  const user = JSON.stringify({ question, answer, field: field.label?.en ?? field.id, value_format: rule });
  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system: SYSTEM,
      messages: [{ role: 'user', content: user }],
    });
    if (response.stop_reason === 'refusal') return { ok: false, reason: 'refused' };
    const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    const parsed = extractJson(text);
    if (!parsed || parsed.value == null || parsed.value === '') return { ok: false, reason: 'no_value' };
    const confidence = Number(parsed.confidence);
    return {
      ok: true,
      value: String(parsed.value).slice(0, 500),
      confidence: Number.isFinite(confidence) ? Math.max(0, Math.min(1, confidence)) : 0.5,
    };
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return { ok: false, reason: 'rate_limited' };
    if (err instanceof Anthropic.AuthenticationError) return { ok: false, reason: 'bad_key' };
    if (err instanceof Anthropic.APIConnectionError) return { ok: false, reason: 'unreachable' };
    console.error('[ai] request failed:', err?.status ?? '', err?.message ?? err);
    return { ok: false, reason: 'error' };
  }
}
