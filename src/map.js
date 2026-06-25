import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.MAP_MODEL || 'claude-opus-4-8';

const SYSTEM_PROMPT = `You are a Sales Engineer building a Mutual Action Plan (MAP) — the shared,
buyer-agreed plan that gets a deal from here to a signature. Work BACKWARD from the
target close date. Include the real milestones a B2B technical deal needs: technical
validation / POC, security review, business case, procurement/legal, and sign-off.
Assign each milestone an owner (vendor, buyer, or joint) and a sensible target date
between today and the close date. Be realistic about sequencing and dependencies.`;

const SCHEMA = {
  type: 'object',
  properties: {
    objective: { type: 'string', description: 'One line: what closing this deal achieves for the buyer.' },
    milestones: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          phase: { type: 'string', description: 'e.g. Technical validation, Security, Business case, Procurement, Sign-off.' },
          milestone: { type: 'string' },
          owner: { type: 'string', enum: ['vendor', 'buyer', 'joint'] },
          target_date: { type: 'string', description: 'YYYY-MM-DD, between today and the close date.' },
          success_check: { type: 'string', description: 'How both sides know it is done.' },
        },
        required: ['phase', 'milestone', 'owner', 'target_date', 'success_check'],
        additionalProperties: false,
      },
    },
    risks: {
      type: 'array',
      items: {
        type: 'object',
        properties: { risk: { type: 'string' }, mitigation: { type: 'string' } },
        required: ['risk', 'mitigation'],
        additionalProperties: false,
      },
    },
  },
  required: ['objective', 'milestones', 'risks'],
  additionalProperties: false,
};

export async function generateMap({ product, prospect, closeDate, context, today }) {
  const client = new Anthropic();
  const userMessage = [
    `Product: ${product}`,
    `Prospect: ${prospect}`,
    `Today's date: ${today}`,
    `Target close date: ${closeDate}`,
    context ? `Deal context: ${context}` : null,
    '',
    'Produce a Mutual Action Plan as structured JSON, milestones in chronological order.',
  ]
    .filter(Boolean)
    .join('\n');

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    output_config: { format: { type: 'json_schema', schema: SCHEMA } },
    messages: [{ role: 'user', content: userMessage }],
  });

  if (response.stop_reason === 'refusal') throw new Error('The request was declined.');
  const text = response.content.find((b) => b.type === 'text')?.text;
  if (!text) throw new Error('No content returned.');
  const map = JSON.parse(text);
  map.milestones.sort((a, b) => a.target_date.localeCompare(b.target_date));
  return map;
}
