
"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "@/services/api";

export default function ChatBot() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState<{ type: "user" | "bot"; text: string }[]>([]);
  const [chatId, setChatId] = useState<string | null>(null);
  const [chatList, setChatList] = useState<{ chat_id: string; last_message: string }[]>([]);
  const [open, setopen] = useState<boolean>(false);
  const [loading, setloading] = useState<boolean>(false);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : "";

  const fetchChats = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/chats`, {
        headers: { Authorization: `Bearer ${token}` },
      });


      const filtered = (res.data || []).filter(
        (c: { chat_id?: string; last_message?: string }) => c.chat_id && c.last_message
      );

      setChatList(filtered);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchChats();
  }, []);

  const newChat = () => {
    setChat([]);
    setChatId(null);
  };


  const sendMessage = async () => {
    if (!message.trim()) return;
    setloading(true);
    try {
      const res = await axios.post(
        `${API_BASE_URL}/chat`,
        { message, chat_id: chatId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setChatId(res.data.chat_id);

      setChat((prev) => [
        ...prev,
        { type: "user", text: message },
        { type: "bot", text: res.data.response },
      ]);

      setMessage("");
      fetchChats();
    } catch (err) {
      console.log(err);
    } finally {
      setloading(false);
    }
  };


  const loadChat = async (id: string) => {
    try {
      setChatId(id);

      const res = await axios.get(
        `${API_BASE_URL}/chat/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const formatted = res.data.flatMap((c: { message: string; response: string }) => [
        { type: "user" as const, text: c.message },
        { type: "bot" as const, text: c.response },
      ]);

      setChat(formatted);
    } catch (err) {
      console.log(err);
    }
  };


  const deleteChat = async (id: string) => {
    try {
      await axios.delete(`${API_BASE_URL}/chat/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // ✅ UI se turant hatao
      setChatList((prev) => prev.filter((c) => c.chat_id !== id));

      if (chatId === id) {
        setChat([]);
        setChatId(null);
      }
    } catch (err) {
      console.log(err);
    }
  };


return (
  <div className="relative z-50">
    <button
      type="button"
      aria-label="Toggle AI Assistant"
      onClick={() => setopen(prev => !prev)}
      className="fixed bottom-5 right-5 bg-[#14532D] hover:bg-[#166534] text-white rounded-full w-14 h-14 shadow-lg flex items-center justify-center text-xl transition cursor-pointer"
    >
      💬
    </button>

    {open && (
      <div className="fixed bottom-22 right-5 w-80 md:w-96 h-96 bg-white border border-[#E2EADF] rounded-2xl shadow-2xl flex overflow-hidden">
        <div className="w-1/3 border-r border-[#E2EADF] bg-[#F7FAF7] p-2 flex flex-col">
          <button
            type="button"
            onClick={newChat}
            className="bg-[#14532D] hover:bg-[#166534] text-white p-2 rounded-lg mb-2 text-xs font-semibold cursor-pointer transition"
          >
            + New Chat
          </button>

          <div className="overflow-y-auto flex-1">
            {chatList.map((c) => (
              <div
                key={c.chat_id}
                className={`flex justify-between items-center p-2 rounded-lg mb-1.5 cursor-pointer border ${
                  chatId === c.chat_id ? "bg-[#DCFCE7] border-[#166534]/30" : "bg-white border-[#E2EADF]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => loadChat(c.chat_id)}
                  className="text-left w-full text-xs text-[#172B20] truncate"
                >
                  {c.last_message || "New Chat"}
                </button>

                <button
                  type="button"
                  aria-label="Delete chat"
                  onClick={() => deleteChat(c.chat_id)}
                  className="text-[#DC2626] ml-1 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="w-2/3 flex flex-col">
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {chat.length === 0 && (
              <p className="text-[#647568] text-center mt-10 text-xs">
                Ask Unvision Assistant anything...
              </p>
            )}

            {chat.map((c, i) => (
              <div
                key={i}
                className={`flex ${
                  c.type === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`px-3 py-2 rounded-xl text-xs max-w-[80%] ${
                    c.type === "user"
                      ? "bg-[#14532D] text-white"
                      : "bg-[#F7FAF7] text-[#172B20] border border-[#E2EADF]"
                  }`}
                >
                  {c.text}
                </div>
              </div>
            ))}
          </div>

          <div className="flex p-2 border-t border-[#E2EADF] bg-white">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading) {
                  sendMessage();
                }
              }}
              className="border border-[#E2EADF] rounded-lg px-2.5 py-1.5 w-full text-xs mr-2 outline-none focus:border-[#166534] text-[#172B20]"
              placeholder="Type message..."
            />
            <button
              type="button"
              onClick={sendMessage}
              className="bg-[#14532D] hover:bg-[#166534] text-white px-3 rounded-lg text-xs font-semibold disabled:opacity-50 cursor-pointer"
              disabled={loading}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);
}
