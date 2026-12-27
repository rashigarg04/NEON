import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Loader2,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import api from '../services/api';

const STARTER_PROMPTS = [
  'What industrial water pumps are available?',
  'Show medical diagnostic equipment',
  'How do I request a quote and place an order?',
];

function MarketplaceAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! Ask me about NEON products, technical specifications, categories, or how to submit an RFQ.',
      products: [],
      navigationLinks: [{ label: 'Browse All Products', to: '/products' }],
      aiUsed: false,
    },
  ]);

  async function askAssistant(question) {
    const text = (question ?? input).trim();
    if (!text || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/ai/assistant', { message: text });
      const data = res.data;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          products: data.products || [],
          suggestedCategories: data.suggestedCategories || [],
          navigationLinks: data.navigationLinks || [],
          aiUsed: Boolean(data.aiUsed),
        },
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Assistant is temporarily unavailable. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open NEON AI Marketplace Assistant"
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-neon-navy px-4 py-3 text-xs font-bold text-white shadow-xl transition-transform hover:scale-105 hover:bg-neon-navy-light"
        >
          <Sparkles className="h-4 w-4 text-neon-orange" />
          <span>NEON Assistant</span>
        </button>
      ) : (
        <section
          aria-label="NEON Marketplace Assistant"
          className="flex h-[500px] max-h-[80vh] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-neon-border bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-neon-navy px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-neon-orange" />
              <div>
                <h2 className="text-xs font-bold">NEON Marketplace Assistant</h2>
                <p className="text-[10px] text-slate-300">
                  Catalog-grounded sourcing &amp; navigation helper
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="cursor-pointer rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-neon-surface p-3.5 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl p-3 ${
                  msg.role === 'user'
                    ? 'ml-8 bg-neon-orange text-white'
                    : 'mr-4 border border-neon-border bg-white text-neon-navy'
                }`}
              >
                {msg.role === 'assistant' && msg.id !== 'welcome' && (
                  <span className="mb-1 inline-block rounded-full bg-neon-muted px-2 py-0.5 text-[10px] font-semibold text-neon-slate">
                    {msg.aiUsed ? 'AI Assisted' : 'Catalog Fallback'}
                  </span>
                )}
                <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>

                {msg.products?.length > 0 && (
                  <div className="mt-2.5 space-y-1.5 border-t border-neon-border pt-2">
                    {msg.products.map((p) => (
                      <Link
                        key={p.id}
                        to={`/products/${p.slug || p.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between gap-2 rounded-lg bg-neon-surface px-2.5 py-2 text-[11px] font-semibold text-neon-navy hover:bg-orange-50 hover:text-neon-orange-dark"
                      >
                        <span className="truncate">
                          {p.productName} · {p.moq}
                        </span>
                        <ArrowRight className="h-3 w-3 shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}

                {msg.navigationLinks?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.navigationLinks.map((nav) => (
                      <Link
                        key={nav.to}
                        to={nav.to}
                        onClick={() => setOpen(false)}
                        className="rounded-full border border-neon-border bg-neon-surface px-2.5 py-1 text-[10px] font-semibold text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark"
                      >
                        {nav.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 rounded-xl border border-neon-border bg-white p-3 text-xs text-neon-slate">
                <Loader2 className="h-4 w-4 animate-spin text-neon-orange" />
                Checking NEON catalog...
              </div>
            )}

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                {error}
              </p>
            )}
          </div>

          {/* Starter Prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-neon-border bg-white px-3 py-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => askAssistant(prompt)}
                className="shrink-0 cursor-pointer rounded-full border border-neon-border bg-neon-surface px-2.5 py-1 text-[10px] font-medium text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askAssistant();
            }}
            className="flex items-center gap-2 border-t border-neon-border bg-white p-2.5"
          >
            <input
              type="text"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, specs, or quotes..."
              aria-label="Ask NEON Assistant"
              className="flex-1 rounded-lg border border-neon-border px-3 py-2 text-xs text-neon-navy outline-none focus:border-neon-orange"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-neon-orange p-2 text-white hover:bg-neon-orange-dark disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

export default MarketplaceAssistant;
