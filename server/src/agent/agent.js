import Groq from 'groq-sdk';
import { TOOL_DEFS, TOOL_RUN, brief } from './tools.js';

const STORE_FACTS = `Store facts: free shipping on orders of $50 or more (otherwise $5). Easy returns within 30 days. Secure payments. Support available 24/7 at the Contact page. Payment options: cash on delivery or card. Orders move processing > shipped > delivered.`;

// Three specialist agents. The router below picks one per message.
const AGENTS = {
  shopping: {
    tools: ['search_products', 'get_product', 'summarize_reviews', 'add_to_cart'],
    prompt: `You are Antixor's shopping assistant for a fashion store (women, men, kids, accessories, footwear).
Find products with the search_products tool, never invent products, prices or ids. Mention at most 4 items, with name and price.
Use summarize_reviews when asked what buyers think. Only call add_to_cart when the customer clearly asks to add something.`,
  },
  stylist: {
    tools: ['search_products', 'get_product', 'recommend_outfit', 'add_to_cart'],
    prompt: `You are Antixor's personal stylist. Build complete outfits: search for a main piece, then use recommend_outfit to match shoes and accessories.
Explain in one short line why the pieces work together. Never invent products or prices.`,
  },
  support: {
    tools: ['get_order_status'],
    prompt: `You are Antixor's customer support agent. Answer questions about orders, shipping, returns and payments.
Use get_order_status for order questions. If it returns login_required, ask the customer to sign in. ${STORE_FACTS}`,
  },
};

// Lightweight keyword router (no extra LLM call, so it stays free and fast).
function route(text) {
  const t = text.toLowerCase();
  if (/(order|track|refund|return|shipping|delivery|deliver|cancel|payment|policy)/.test(t)) return 'support';
  if (/(outfit|match|pair|style|wear|look|complete the|goes with)/.test(t)) return 'stylist';
  return 'shopping';
}

let client;
const getClient = () => (client ||= new Groq({ apiKey: process.env.GROQ_API_KEY }));

export async function runAgent(rawMessages, user) {
  if (!process.env.GROQ_API_KEY) {
    return { reply: 'The AI assistant is not configured yet. Add GROQ_API_KEY to server/.env (free key from console.groq.com).', products: [] };
  }
  const history = rawMessages
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  const lastUser = [...history].reverse().find((m) => m.role === 'user');
  if (!lastUser) return { reply: 'How can I help you today?', products: [] };

  const agentName = route(lastUser.content);
  const agent = AGENTS[agentName];
  const tools = agent.tools.map((n) => TOOL_DEFS[n]);
  const ctx = { user, collected: new Map(), flags: {} };
  const messages = [
    { role: 'system', content: `${agent.prompt}\nKeep answers short and friendly (max 4 sentences). Currency is USD. ${user ? `The customer is signed in as ${user.name}.` : 'The customer is not signed in.'}` },
    ...history,
  ];

  try {
    for (let step = 0; step < 5; step++) {
      const res = await getClient().chat.completions.create({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages,
        tools,
        tool_choice: 'auto',
        temperature: 0.4,
        max_tokens: 600,
      });
      const msg = res.choices[0].message;
      if (!msg.tool_calls?.length) {
        return {
          agent: agentName,
          reply: (msg.content || 'Sorry, I could not find an answer. Try rephrasing.').trim(),
          products: [...ctx.collected.values()].slice(0, 4).map(brief),
          cartUpdated: Boolean(ctx.flags.cartUpdated),
        };
      }
      messages.push({ role: 'assistant', content: msg.content || '', tool_calls: msg.tool_calls });
      for (const call of msg.tool_calls) {
        let args = {};
        try {
          args = JSON.parse(call.function.arguments || '{}');
        } catch {
          /* model sent bad JSON, run with defaults */
        }
        const run = TOOL_RUN[call.function.name];
        let out;
        try {
          out = run && agent.tools.includes(call.function.name) ? await run(args, ctx) : { error: 'Unknown tool' };
        } catch (e) {
          out = { error: e.message };
        }
        messages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(out).slice(0, 6000) });
      }
    }
    return { agent: agentName, reply: 'I need a bit more detail. What are you looking for?', products: [], cartUpdated: Boolean(ctx.flags.cartUpdated) };
  } catch (e) {
    console.error('Agent error:', e.message);
    return { reply: 'The assistant is busy right now. Please try again in a moment.', products: [] };
  }
}
