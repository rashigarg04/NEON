import { useEffect, useState } from 'react';
import { Loader2, MessageSquare, Send } from 'lucide-react';
import api from '../services/api';

function formatTime(date) {
  return new Date(date).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function EnquiryMessages({ enquiryId, currentUserId, isClosed, onRead }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/my-enquiries/${enquiryId}/messages`);
        if (!cancelled) {
          const list = res.data.messages || [];
          setMessages(list);
          if (list.some((m) => !m.isRead)) {
            await api.patch(`/my-enquiries/${enquiryId}/messages/read`);
            if (onRead) onRead();
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || 'Unable to load conversation.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [enquiryId, onRead]);

  async function handleSend(event) {
    event.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;

    setSending(true);
    setError('');
    try {
      const res = await api.post(`/my-enquiries/${enquiryId}/messages`, {
        body: trimmed,
      });
      setMessages((prev) => [...prev, res.data.message]);
      setBody('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to send message.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-neon-border bg-neon-surface p-3.5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neon-navy">
          <MessageSquare className="h-3.5 w-3.5 text-neon-orange" />
          Conversation History
        </span>
        <span className="text-[11px] text-neon-slate">
          {messages.length} {messages.length === 1 ? 'message' : 'messages'}
        </span>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-4 text-xs text-neon-slate">
          <Loader2 className="h-4 w-4 animate-spin text-neon-orange" />
          Loading messages...
        </div>
      ) : messages.length === 0 ? (
        <p className="rounded-lg bg-white px-3 py-3 text-xs text-neon-slate">
          No messages yet. Start the conversation below.
        </p>
      ) : (
        <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {messages.map((msg) => {
            const isOwn = String(msg.senderId) === String(currentUserId);
            return (
              <div
                key={msg.id}
                className={`rounded-xl border p-3 text-xs ${
                  isOwn
                    ? 'ml-4 border-orange-200 bg-orange-50/70 sm:ml-10'
                    : 'mr-4 border-neon-border bg-white sm:mr-10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-neon-navy">
                      {msg.senderName}
                    </span>
                    <span className="rounded-full bg-neon-muted px-2 py-0.5 text-[10px] font-semibold capitalize text-neon-slate">
                      {msg.senderRole}
                    </span>
                    {!msg.isRead && !isOwn && (
                      <span className="rounded-full bg-neon-orange px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        New
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-neon-slate">
                    {formatTime(msg.createdAt)}
                  </span>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap break-words text-neon-navy">
                  {msg.body}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}

      {isClosed ? (
        <p className="text-[11px] text-neon-slate">
          This enquiry is closed. Messaging is disabled.
        </p>
      ) : (
        <form onSubmit={handleSend} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            aria-label="Message body"
            maxLength={3000}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a message to the other party..."
            className="flex-1 rounded-lg border border-neon-border bg-white px-3 py-2 text-xs text-neon-navy outline-none focus:border-neon-orange focus:ring-2 focus:ring-neon-orange/20"
          />
          <button
            type="submit"
            disabled={sending || !body.trim()}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-neon-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neon-navy-light disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Send
          </button>
        </form>
      )}
    </div>
  );
}

export default EnquiryMessages;
