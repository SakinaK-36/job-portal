"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

interface MessageItem {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
}

interface ConversationPartner {
  id: string;
  name: string;
  subtitle: string;
  lastMessage?: string;
}

function MessagesContent() {
  const searchParams = useSearchParams();
  const initialContactId = searchParams.get("contactId") || "";

  const [activeContactId, setActiveContactId] = useState(initialContactId);
  const [partners, setPartners] = useState<ConversationPartner[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);

  // Load conversations list
  useEffect(() => {
    fetch("/api/messages")
      .then((res) => res.json())
      .then((data: { conversations?: ConversationPartner[]; currentUserId?: string }) => {
        if (data.currentUserId) {
          setCurrentUserId(data.currentUserId);
        }
        if (data.conversations && data.conversations.length > 0) {
          setPartners(data.conversations);
          // Auto-select first conversation if none specified in URL
          if (!initialContactId) {
            setActiveContactId(data.conversations[0].id);
          }
        }
      });
  }, [initialContactId]);

  // Load active chat thread
  useEffect(() => {
    if (!activeContactId) return;

    fetch(`/api/messages?contactId=${activeContactId}`)
      .then((res) => res.json())
      .then((data: { thread?: MessageItem[]; currentUserId?: string }) => {
        if (data.thread) {
          setMessages(data.thread);
        }
        if (data.currentUserId) {
          setCurrentUserId(data.currentUserId);
        }
      });
  }, [activeContactId]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim() || !activeContactId) return;

    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: activeContactId,
          content: newMessage,
        }),
      });

      const data = await res.json();
      if (res.ok && data.message) {
        setMessages((prev) => [...prev, data.message]);
        setNewMessage("");
      }
    } finally {
      setSending(false);
    }
  }

  const activePartner = partners.find((p) => p.id === activeContactId);

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">InMail Messages</h1>
        <p className="text-gray-500 text-sm mt-1">Direct communication between recruiters and applicants</p>
      </div>

      <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[550px]">
        {/* Conversations Sidebar */}
        <div className="border-r dark:border-gray-800 p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Conversations</h2>
          {partners.length === 0 ? (
            <p className="text-xs text-gray-500 py-6 text-center">No active message threads yet.</p>
          ) : (
            <div className="space-y-1">
              {partners.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActiveContactId(p.id)}
                  className={`w-full text-left p-3 rounded-xl transition text-xs flex flex-col gap-0.5 cursor-pointer ${
                    activeContactId === p.id
                      ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold"
                      : "hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                  }`}
                >
                  <span className="font-semibold text-sm text-gray-900 dark:text-white">{p.name}</span>
                  <span className="text-[11px] text-gray-400">{p.subtitle}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat Thread */}
        <div className="col-span-2 flex flex-col justify-between p-6">
          {!activeContactId ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              Select a conversation to start chatting.
            </div>
          ) : (
            <>
              {/* Header */}
              {activePartner && (
                <div className="pb-3 border-b dark:border-gray-800 mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-gray-900 dark:text-white text-base">{activePartner.name}</h2>
                    <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                      {activePartner.subtitle}
                    </span>
                  </div>
                </div>
              )}

              {/* Messages History */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 mb-4">
                {messages.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-10">Start the conversation by sending a note below.</p>
                ) : (
                  messages.map((m) => {
                    const isSender = m.senderId === currentUserId;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isSender ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs ${
                            isSender
                              ? "bg-blue-600 text-white rounded-br-xs"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-xs"
                          }`}
                        >
                          {m.content}
                        </div>
                        <span className="text-[10px] text-gray-400 mt-1 px-1">
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Message Composer */}
              <form onSubmit={handleSend} className="flex gap-2 border-t dark:border-gray-800 pt-4">
                <input
                  type="text"
                  placeholder="Type an InMail reply..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 border dark:border-gray-700 rounded-xl px-4 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 text-gray-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                >
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="max-w-5xl mx-auto py-12 text-center text-gray-400">Loading messages...</div>}>
      <MessagesContent />
    </Suspense>
  );
}