import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapPin } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { UserLayout } from "../components/layouts/UserLayout";
import { ChatLayout } from "../components/chat/ChatLayout";
import { ChatComposer } from "../components/chat/ChatControls";

export function MessagesPage() {
  const { user, socket } = useAuth();
  const [searchParams] = useSearchParams();
  const initialPeerId = searchParams.get("user");

  const [peers, setPeers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedPeerId, setSelectedPeerId] = useState(initialPeerId || "");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadMessages = useCallback(async () => {
    try {
      const res = await apiRequest("/messages");
      setPeers(res.peers || []);
      setMessages(res.messages || []);
      if (!selectedPeerId && res.peers?.length) {
        setSelectedPeerId(initialPeerId || res.peers[0].id);
      }
    } catch {
      // ignore
    }
  }, [initialPeerId, selectedPeerId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (!selectedPeerId) return;
    apiRequest(`/messages/read/${selectedPeerId}`, { method: "PATCH" })
      .then(() => {
        setPeers((prev) =>
          prev.map((p) => (p.id === selectedPeerId ? { ...p, unreadCount: 0 } : p))
        );
      })
      .catch(() => {});
  }, [selectedPeerId]);

  // Show new messages without reloading the page.
  useEffect(() => {
    if (!socket) return;
    const onNewMessage = async ({ senderId }) => {
      if (senderId === selectedPeerId) {
        await apiRequest(`/messages/read/${senderId}`, { method: "PATCH" }).catch(() => {});
      }
      loadMessages();
    };
    socket.on("dm:new", onNewMessage);
    return () => socket.off("dm:new", onNewMessage);
  }, [socket, selectedPeerId, loadMessages]);

  useEffect(() => {
    // Scroll only the message box, not the whole page.
    const box = bottomRef.current?.closest(".overflow-y-auto");
    box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [messages, selectedPeerId]);

  const selectedPeer = peers.find((p) => p.id === selectedPeerId);
  const thread = messages.filter(
    (m) =>
      (m.senderId === user?.id && m.recipientId === selectedPeerId) ||
      (m.senderId === selectedPeerId && m.recipientId === user?.id)
  );

  const handleSend = async (e) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || !selectedPeerId) return;
    setSending(true);
    try {
      const res = await apiRequest("/messages", {
        method: "POST",
        body: JSON.stringify({ recipientId: selectedPeerId, text: clean }),
      });
      setMessages((prev) => [...prev, res.message]);
      setText("");
    } finally {
      setSending(false);
    }
  };

  return (
    <UserLayout
      title="Direct Messages"
      subtitle="Private conversations with BlinkMeet members."
    >
      {/* Mobile Peer Selector */}
      {peers.length > 0 && (
        <div className="mb-3 md:hidden">
          <label htmlFor="mobilePeerSelect" className="sr-only">
            Select conversation
          </label>
          <select
            id="mobilePeerSelect"
            value={selectedPeerId}
            onChange={(e) => setSelectedPeerId(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100"
          >
            {peers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.unreadCount > 0 ? `(${p.unreadCount} unread)` : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      <ChatLayout
        sidebar={
          <aside className="hidden min-h-0 overflow-y-auto border-r border-slate-800 md:block">
            <div className="border-b border-slate-800 p-3.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              Conversations
            </div>
            <div className="divide-y divide-slate-800/70">
              {peers.map((p) => {
                const active = p.id === selectedPeerId;
                const loc = [p.city, p.country].filter(Boolean).join(", ");
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPeerId(p.id)}
                    className={`flex w-full cursor-pointer items-center gap-3 p-3.5 text-left transition-colors ${
                      active ? "bg-slate-800" : "hover:bg-slate-800/50"
                    }`}
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white"
                      style={{ backgroundColor: p.avatarColor || "#53429b" }}
                    >
                      {p.name?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-white">{p.name}</span>
                        {p.unreadCount > 0 && (
                          <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {p.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-400">
                        {p.lastMessage?.text || loc || "Start a conversation"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        }
        header={
          selectedPeer ? (
            <div className="flex items-center gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold text-white"
                style={{ backgroundColor: selectedPeer.avatarColor || "#53429b" }}
              >
                {selectedPeer.name?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{selectedPeer.name}</p>
                <p className="flex items-center gap-1 truncate text-xs text-slate-400">
                  {[selectedPeer.city, selectedPeer.country].filter(Boolean).length > 0 && (
                    <>
                      <MapPin className="h-3 w-3 shrink-0" />
                      {[selectedPeer.city, selectedPeer.country].filter(Boolean).join(", ")} •{" "}
                    </>
                  )}
                  {selectedPeer.online ? "Online" : "Offline"}
                </p>
              </div>
            </div>
          ) : null
        }
        composer={
          selectedPeer ? (
            <ChatComposer
              value={text}
              onChange={setText}
              onSubmit={handleSend}
              disabled={sending}
              enableEmojis={false}
              placeholder={`Message ${selectedPeer.name}...`}
            />
          ) : null
        }
      >
        {!selectedPeer ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            Select a member to view messages.
          </div>
        ) : thread.length === 0 ? (
          <p className="mt-10 text-center text-sm text-slate-500">
            No messages yet with {selectedPeer.name}. Say hello!
          </p>
        ) : (
          <div className="space-y-3">
            {thread.map((m) => {
              const isMine = m.senderId === user?.id;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[82%] break-words rounded-2xl px-4 py-2.5 text-sm ${
                      isMine
                        ? "rounded-tr-sm bg-brand-600 text-white"
                        : "rounded-tl-sm border border-slate-700 bg-slate-800 text-slate-100"
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-slate-500">
                    {new Date(m.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </ChatLayout>
    </UserLayout>
  );
}
