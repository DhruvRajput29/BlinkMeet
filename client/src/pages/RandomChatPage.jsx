import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Sparkles, Bot, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { UserLayout } from "../components/layouts/UserLayout";
import { ChatLayout } from "../components/chat/ChatLayout";
import { ChatComposer, ChatHeaderActions } from "../components/chat/ChatControls";
import { ReportModal } from "../components/chat/ReportModal";

const TOPICS = ["Any", "Technology", "Music & Movies", "Gaming", "Design", "Casual"];

export function RandomChatPage() {
  const { user, socket, setUser, onlineCount } = useAuth();
  const [searchParams] = useSearchParams();
  const topicParam = searchParams.get("topic");

  const initialTopic = TOPICS.includes(topicParam)
    ? topicParam
    : user?.preferences?.topic || "Any";

  const [preference, setPreference] = useState(initialTopic);
  const [phase, setPhase] = useState("idle"); // idle | waiting | chatting | ended
  const [roomId, setRoomId] = useState(null);
  const [partner, setPartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [notices, setNotices] = useState([]);
  const [input, setInput] = useState("");
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Spam or inappropriate messages");
  const [reportDetails, setReportDetails] = useState("");
  const [alertMsg, setAlertMsg] = useState("");

  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);

  useEffect(() => {
    if (topicParam && TOPICS.includes(topicParam)) {
      setPreference(topicParam);
    }
  }, [topicParam]);

  useEffect(() => {
    // Scroll only the message box, not the whole page.
    const box = messagesEndRef.current?.closest(".overflow-y-auto");
    box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [messages, notices, partnerTyping]);

  useEffect(() => {
    if (!socket) return;

    const onWaiting = () => {
      setPhase("waiting");
      setPartner(null);
      setRoomId(null);
      setMessages([]);
      setNotices([]);
      setAlertMsg("");
    };

    const onMatchFound = ({ roomId: newRoomId, partner: matchedPartner }) => {
      setRoomId(newRoomId);
      setPartner(matchedPartner);
      setPhase("chatting");
      setMessages([]);
      setPartnerTyping(false);
      setNotices([`Connected with ${matchedPartner.name}. Say hello!`]);
    };

    const onMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };

    const onTyping = ({ isTyping }) => {
      setPartnerTyping(Boolean(isTyping));
    };

    const onEnded = ({ reason }) => {
      setPhase("ended");
      setPartnerTyping(false);
      const reasonMap = {
        ended_by_you: "You ended this conversation.",
        ended_by_partner: "Your chat partner ended the conversation.",
        partner_disconnected: "Your chat partner disconnected.",
        partner_next: "Your chat partner moved to a new match.",
      };
      setNotices((prev) => [...prev, reasonMap[reason] || "Conversation ended."]);
    };

    const onChatError = ({ message }) => {
      setAlertMsg(message);
    };

    socket.on("queue:waiting", onWaiting);
    socket.on("match:found", onMatchFound);
    socket.on("chat:message", onMessage);
    socket.on("chat:typing", onTyping);
    socket.on("chat:ended", onEnded);
    socket.on("chat:error", onChatError);

    return () => {
      socket.off("queue:waiting", onWaiting);
      socket.off("match:found", onMatchFound);
      socket.off("chat:message", onMessage);
      socket.off("chat:typing", onTyping);
      socket.off("chat:ended", onEnded);
      socket.off("chat:error", onChatError);
    };
  }, [socket]);

  const startQueue = () => {
    if (!socket) {
      setAlertMsg("Real-time socket is still connecting. Please try again in a moment.");
      return;
    }
    socket.emit("queue:join", { preference });
  };

  const startBotDemo = () => {
    if (!socket) return;
    socket.emit("queue:bot");
  };

  const cancelQueue = () => {
    if (!socket) return;
    socket.emit("queue:leave");
    setPhase("idle");
  };

  const handleNext = () => {
    if (!socket) return;
    socket.emit("chat:next", { preference });
  };

  const handleEnd = () => {
    if (!socket) return;
    socket.emit("chat:end");
  };

  const handleInputChange = (val) => {
    setInput(val);
    if (!socket || !roomId || phase !== "chatting") return;
    if (user?.preferences?.allowTypingIndicator === false) return;

    socket.emit("chat:typing", { roomId, isTyping: true });
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit("chat:typing", { roomId, isTyping: false });
    }, 1000);
  };

  const sendMessage = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || !socket || !roomId || phase !== "chatting") return;
    socket.emit("chat:message", { roomId, text: trimmed });
    socket.emit("chat:typing", { roomId, isTyping: false });
    setInput("");
    setAlertMsg("");
  };

  const handleBlock = async () => {
    if (!partner || partner.isBot) return;
    try {
      const res = await apiRequest("/users/block", {
        method: "POST",
        body: JSON.stringify({ targetUserId: partner.id }),
      });
      setUser(res.user);
      socket.emit("chat:end");
      setAlertMsg(`${partner.name} has been blocked and will not be matched with you again.`);
    } catch (err) {
      setAlertMsg(err.message);
    }
  };

  const submitReport = async (e) => {
    e.preventDefault();
    if (!partner) return;
    try {
      await apiRequest("/reports", {
        method: "POST",
        body: JSON.stringify({
          reportedUserId: partner.id,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      setReportOpen(false);
      setReportDetails("");
      setAlertMsg("Report submitted to BlinkMeet moderators.");
    } catch (err) {
      setAlertMsg(err.message);
    }
  };

  return (
    <UserLayout maxWidth="max-w-5xl" showNavbar={false} >  
      {/* Idle State */}
      {phase === "idle" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center shadow-sm sm:p-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/25 bg-violet-500/15 text-violet-300">
            <Sparkles className="h-7 w-7" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-white">Start a Random Chat</h1>
          <p className="mx-auto mb-6 max-w-md text-sm text-slate-400">
            Choose a topic preference and connect instantaneously with an eligible online user.
            {onlineCount > 0 ? ` (${onlineCount} online right now)` : ""}
          </p>

          <div className="mx-auto mb-6 max-w-xs text-left">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
              Topic Preference
            </label>
            <select
              value={preference}
              onChange={(e) => setPreference(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {alertMsg && <p className="mb-4 text-xs text-amber-300">{alertMsg}</p>}

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={startQueue}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-500"
            >
              <Sparkles className="h-4 w-4" />
              Find Random Match
            </button>
            <button
              type="button"
              onClick={startBotDemo}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-700"
            >
              <Bot className="h-4 w-4 text-teal-400" />
              Solo Demo (BlinkBot)
            </button>
          </div>
        </div>
      )}

      {/* Waiting Screen */}
      {phase === "waiting" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-sm sm:p-10">
          <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-violet-400" />
          <h2 className="mb-2 text-xl font-bold text-white">
            Searching for an available match...
          </h2>
          <p className="mx-auto mb-6 max-w-md text-sm text-slate-400">
            Topic: <span className="font-semibold text-slate-200">{preference}</span>. Open a second
            browser tab with another account to test live peer-to-peer matching, or try BlinkBot!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={startBotDemo}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-500"
            >
              <Bot className="h-4 w-4" />
              Chat with BlinkBot Now
            </button>
            <button
              type="button"
              onClick={cancelQueue}
              className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700"
            >
              Cancel Search
            </button>
          </div>
        </div>
      )}

      {/* Active / Ended Chat Room */}
      {(phase === "chatting" || phase === "ended") && partner && (
        <ChatLayout
          banner={alertMsg}
          header={
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white"
                  style={{ backgroundColor: partner.avatarColor || "#53429b" }}
                >
                  {partner.name?.[0]?.toUpperCase() || "P"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white sm:text-base">
                      {partner.name}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        phase === "chatting" ? "bg-emerald-400" : "bg-slate-500"
                      }`}
                    />
                  </div>
                  <p className="text-xs text-slate-400">
                    {phase === "chatting" ? `Online • Topic: ${partner.topic}` : "Session ended"}
                  </p>
                </div>
              </div>

              <ChatHeaderActions
                showSafetyActions={!partner.isBot}
                canEnd={phase === "chatting"}
                onReport={() => setReportOpen(true)}
                onBlock={handleBlock}
                onNext={handleNext}
                onEnd={handleEnd}
              />
            </div>
          }
          composer={
            phase === "chatting" ? (
              <ChatComposer
                value={input}
                onChange={handleInputChange}
                onSubmit={sendMessage}
                placeholder="Type a message..."
              />
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
                >
                  <Sparkles className="h-4 w-4" />
                  Find New Match
                </button>
                <button
                  type="button"
                  onClick={() => setPhase("idle")}
                  className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700"
                >
                  Back to Lobby
                </button>
              </div>
            )
          }
        >
          <div className="space-y-3">
            {notices[0] && (
              <div className="mx-auto w-fit rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-center text-xs text-slate-400">
                {notices[0]}
              </div>
            )}

            {messages.map((m) => {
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
                    {new Date(m.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              );
            })}

            {partnerTyping && phase === "chatting" && (
              <div className="px-2 text-xs italic text-slate-400">
                {partner.name} is typing...
              </div>
            )}

            {notices.slice(1).map((n, idx) => (
              <div
                key={idx}
                className="mx-auto w-fit rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-center text-xs text-slate-400"
              >
                {n}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ChatLayout>
      )}

      <ReportModal
        open={reportOpen}
        partnerName={partner?.name}
        reason={reportReason}
        details={reportDetails}
        onReasonChange={setReportReason}
        onDetailsChange={setReportDetails}
        onClose={() => setReportOpen(false)}
        onSubmit={submitReport}
      />
    </UserLayout>
  );
}
