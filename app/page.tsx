"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "ai";
  text: string;
};

type Chat = {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
};

type TabId = "chat" | "resume" | "interview" | "roadmap" | "linkedin";

type Tab = {
  id: TabId;
  label: string;
  description: string;
  icon: React.ReactNode;
  comingSoon?: boolean;
};

const STORAGE_KEY = "careerpilot-chats";
const THEME_KEY = "careerpilot-theme";

const TABS: Tab[] = [
  {
    id: "chat",
    label: "AI Chat",
    description: "Ask anything about your career — resumes, interviews, skills, and more.",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
      </svg>
    ),
  },
  {
    id: "resume",
    label: "Resume Reviewer",
    description: "Upload your resume and get AI-powered feedback on structure, keywords, and impact.",
    comingSoon: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
      </svg>
    ),
  },
  {
    id: "interview",
    label: "Interview Coach",
    description: "Practice mock interviews with tailored questions and real-time coaching tips.",
    comingSoon: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" />
      </svg>
    ),
  },
  {
    id: "roadmap",
    label: "Career Roadmap",
    description: "Build a personalized step-by-step plan to reach your career goals.",
    comingSoon: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z" />
      </svg>
    ),
  },
  {
    id: "linkedin",
    label: "LinkedIn Post Generator",
    description: "Craft engaging LinkedIn posts that showcase your expertise and grow your network.",
    comingSoon: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
      </svg>
    ),
  },
];

function createChat(): Chat {
  return {
    id: crypto.randomUUID(),
    title: "New chat",
    messages: [],
    updatedAt: Date.now(),
  };
}

function deriveTitle(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "New chat";
  return trimmed.length > 32 ? `${trimmed.slice(0, 32)}…` : trimmed;
}

function loadChats(): Chat[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Chat[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadTheme(): "light" | "dark" {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* ignore */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function useThemeClasses(isDark: boolean) {
  return {
    shell: isDark ? "bg-zinc-950 text-zinc-100" : "bg-white text-zinc-900",
    sidebar: isDark ? "bg-zinc-900 border-zinc-800" : "bg-zinc-50 border-zinc-200",
    sidebarBtn: isDark ? "hover:bg-zinc-800 text-zinc-300" : "hover:bg-zinc-200 text-zinc-700",
    navActive: isDark ? "bg-zinc-800 text-zinc-100" : "bg-zinc-200 text-zinc-900",
    header: isDark ? "border-zinc-800 bg-zinc-950/80" : "border-zinc-200 bg-white/80",
    userBubble: isDark ? "bg-zinc-800" : "bg-zinc-100",
    inputWrap: isDark
      ? "bg-zinc-900 border-zinc-700 focus-within:border-zinc-500"
      : "bg-white border-zinc-300 focus-within:border-zinc-400",
    sendBtn: isDark
      ? "bg-zinc-100 text-zinc-900 hover:bg-white disabled:bg-zinc-700 disabled:text-zinc-500"
      : "bg-zinc-900 text-white hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400",
    suggestion: isDark
      ? "border-zinc-700 hover:bg-zinc-900 text-zinc-300"
      : "border-zinc-200 hover:bg-zinc-50 text-zinc-600",
    muted: isDark ? "text-zinc-400" : "text-zinc-500",
    border: isDark ? "border-zinc-800" : "border-zinc-200",
    card: isDark ? "bg-zinc-900 border-zinc-800" : "bg-zinc-50 border-zinc-200",
    badge: isDark ? "bg-amber-900/40 text-amber-400" : "bg-amber-100 text-amber-700",
    iconWrap: isDark ? "bg-zinc-800" : "bg-zinc-100",
  };
}

function SendIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden>
      <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  );
}

function LoadingDots({ isDark }: { isDark: boolean }) {
  const dot = isDark ? "bg-zinc-400" : "bg-zinc-500";
  return (
    <div className="flex items-center gap-1.5 py-1" aria-label="AI is responding">
      <span className={`h-2 w-2 animate-bounce rounded-full ${dot} [animation-delay:-0.3s]`} />
      <span className={`h-2 w-2 animate-bounce rounded-full ${dot} [animation-delay:-0.15s]`} />
      <span className={`h-2 w-2 animate-bounce rounded-full ${dot}`} />
    </div>
  );
}

function PlaceholderPage({ tab, isDark }: { tab: Tab; isDark: boolean }) {
  const t = useThemeClasses(isDark);

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className={`w-full max-w-lg rounded-2xl border p-8 text-center ${t.card}`}>
        <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl ${t.iconWrap}`}>
          {tab.icon}
        </div>
        <span className={`mb-4 inline-block rounded-full px-3 py-1 text-xs font-medium ${t.badge}`}>
          Coming soon
        </span>
        <h2 className="mb-3 text-2xl font-semibold">{tab.label}</h2>
        <p className={`text-sm leading-relaxed ${t.muted}`}>{tab.description}</p>
      </div>
    </div>
  );
}

type ChatPanelProps = {
  isDark: boolean;
  activeChat: Chat | null;
  input: string;
  loading: boolean;
  setInput: (v: string) => void;
  sendMessage: (text?: string) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
};

function ChatPanel({
  isDark,
  activeChat,
  input,
  loading,
  setInput,
  sendMessage,
  messagesEndRef,
  textareaRef,
}: ChatPanelProps) {
  const t = useThemeClasses(isDark);

  const suggestions = [
    "Help me write a professional resume summary",
    "What skills should I learn for a software career?",
    "How do I prepare for a technical interview?",
  ];

  function handleTextareaInput(el: HTMLTextAreaElement) {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 py-6">
          {!activeChat?.messages.length && !loading ? (
            <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
              <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${t.iconWrap}`}>
                🚀
              </div>
              <h2 className="mb-2 text-2xl font-semibold">How can I help you today?</h2>
              <p className={`mb-8 max-w-md text-sm ${t.muted}`}>
                Your AI career assistant. Ask about resumes, interviews, skills, and more.
              </p>
              <div className="grid w-full max-w-lg gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors ${t.suggestion}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {activeChat?.messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex gap-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "ai" && (
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${
                        isDark ? "bg-emerald-900/50 text-emerald-400" : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      AI
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                      msg.role === "user" ? t.userBubble : isDark ? "text-zinc-100" : "text-zinc-800"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                  {msg.role === "user" && (
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
                        isDark ? "bg-blue-900/50 text-blue-400" : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      You
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex gap-4">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${
                      isDark ? "bg-emerald-900/50 text-emerald-400" : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    AI
                  </div>
                  <div className="pt-2">
                    <LoadingDots isDark={isDark} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      <div className={`shrink-0 border-t px-4 py-4 ${t.border}`}>
        <div className="mx-auto w-full max-w-3xl">
          <div className={`flex items-end gap-2 rounded-2xl border px-4 py-3 shadow-sm transition-colors ${t.inputWrap}`}>
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                handleTextareaInput(e.target);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Message CareerPilot AI..."
              disabled={loading}
              className={`max-h-[200px] min-h-[24px] flex-1 resize-none bg-transparent text-[15px] outline-none ${
                isDark ? "placeholder:text-zinc-500" : "placeholder:text-zinc-400"
              }`}
            />
            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${t.sendBtn}`}
              aria-label="Send message"
            >
              <SendIcon />
            </button>
          </div>
          <p className={`mt-2 text-center text-xs ${t.muted}`}>
            CareerPilot AI can make mistakes. Verify important information.
          </p>
        </div>
      </div>
    </>
  );
}

export default function Home() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [activeTab, setActiveTab] = useState<TabId>("chat");
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const activeTabMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];
  const isDark = theme === "dark";
  const t = useThemeClasses(isDark);

  useEffect(() => {
    const storedChats = loadChats();
    setTheme(loadTheme());
    if (storedChats.length > 0) {
      setChats(storedChats);
      setActiveChatId(storedChats[0].id);
    } else {
      const chat = createChat();
      setChats([chat]);
      setActiveChatId(chat.id);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme, hydrated]);

  useEffect(() => {
    if (activeTab === "chat") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeChat?.messages, loading, activeTab]);

  const updateChat = useCallback((chatId: string, updater: (chat: Chat) => Chat) => {
    setChats((prev) => prev.map((chat) => (chat.id === chatId ? updater(chat) : chat)));
  }, []);

  function selectTab(id: TabId) {
    setActiveTab(id);
    setSidebarOpen(false);
  }

  function startNewChat() {
    const chat = createChat();
    setChats((prev) => [chat, ...prev]);
    setActiveChatId(chat.id);
    setActiveTab("chat");
    setInput("");
    setSidebarOpen(false);
  }

  function selectChat(id: string) {
    setActiveChatId(id);
    setActiveTab("chat");
    setSidebarOpen(false);
  }

  function deleteChat(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    setChats((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (next.length === 0) {
        const chat = createChat();
        setActiveChatId(chat.id);
        return [chat];
      }
      if (activeChatId === id) {
        setActiveChatId(next[0].id);
      }
      return next;
    });
  }

  async function sendMessage(text?: string) {
    const message = (text ?? input).trim();
    if (!message || loading || !activeChatId) return;

    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    updateChat(activeChatId, (chat) => ({
      ...chat,
      title: chat.messages.length === 0 ? deriveTitle(message) : chat.title,
      messages: [...chat.messages, { role: "user", text: message }],
      updatedAt: Date.now(),
    }));

    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Request failed");
      }

      updateChat(activeChatId, (chat) => ({
        ...chat,
        messages: [...chat.messages, { role: "ai", text: data.reply ?? "" }],
        updatedAt: Date.now(),
      }));
    } catch {
      updateChat(activeChatId, (chat) => ({
        ...chat,
        messages: [
          ...chat.messages,
          { role: "ai", text: "Sorry, something went wrong. Please try again." },
        ],
        updatedAt: Date.now(),
      }));
    } finally {
      setLoading(false);
    }
  }

  if (!hydrated) {
    return (
      <div className={`flex h-dvh items-center justify-center ${t.shell}`}>
        <LoadingDots isDark={isDark} />
      </div>
    );
  }

  return (
    <div className={`flex h-dvh overflow-hidden ${t.shell}`}>
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-72 shrink-0 flex-col border-r transition-transform duration-200 lg:static lg:translate-x-0 ${t.sidebar} ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className={`border-b px-4 py-4 ${t.border}`}>
          <div className="flex items-center gap-2">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${t.iconWrap}`}>
              🚀
            </div>
            <div>
              <p className="text-sm font-semibold">CareerPilot</p>
              <p className={`text-xs ${t.muted}`}>AI Career Suite</p>
            </div>
          </div>
        </div>

        <nav className="px-2 py-3">
          <p className={`mb-2 px-3 text-xs font-medium uppercase tracking-wider ${t.muted}`}>
            Tools
          </p>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={`mb-0.5 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                activeTab === tab.id ? t.navActive : t.sidebarBtn
              }`}
            >
              <span className="shrink-0 opacity-80">{tab.icon}</span>
              <span className="flex-1 truncate">{tab.label}</span>
              {tab.comingSoon && (
                <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${t.badge}`}>
                  Soon
                </span>
              )}
            </button>
          ))}
        </nav>

        {activeTab === "chat" && (
          <div className={`flex min-h-0 flex-1 flex-col border-t ${t.border}`}>
            <div className="p-3">
              <button
                type="button"
                onClick={startNewChat}
                className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${t.sidebarBtn} ${
                  isDark ? "border-zinc-700" : "border-zinc-300"
                }`}
              >
                <PlusIcon />
                New chat
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
              <p className={`mb-2 px-3 text-xs font-medium uppercase tracking-wider ${t.muted}`}>
                History
              </p>
              {chats.map((chat) => (
                <div key={chat.id} className="group relative mb-0.5">
                  <button
                    type="button"
                    onClick={() => selectChat(chat.id)}
                    className={`w-full rounded-lg px-3 py-2.5 pr-10 text-left text-sm transition-colors ${
                      chat.id === activeChatId ? t.navActive : t.sidebarBtn
                    }`}
                  >
                    <span className="line-clamp-1">{chat.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => deleteChat(chat.id, e)}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 opacity-0 transition-opacity group-hover:opacity-100 ${
                      isDark ? "hover:bg-zinc-700 text-zinc-400" : "hover:bg-zinc-300 text-zinc-500"
                    }`}
                    aria-label={`Delete ${chat.title}`}
                  >
                    <TrashIcon />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={`mt-auto border-t p-3 ${t.border}`}>
          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${t.sidebarBtn}`}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
            {isDark ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={`flex shrink-0 items-center justify-between border-b px-4 py-3 backdrop-blur ${t.header}`}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className={`rounded-lg p-2 lg:hidden ${t.sidebarBtn}`}
              aria-label="Open sidebar"
            >
              <MenuIcon />
            </button>
            <div className="flex items-center gap-2">
              <span className="opacity-80">{activeTabMeta.icon}</span>
              <h1 className="text-sm font-semibold">{activeTabMeta.label}</h1>
            </div>
          </div>
        </header>

        <main className="flex flex-1 flex-col overflow-hidden">
          {activeTab === "chat" ? (
            <ChatPanel
              isDark={isDark}
              activeChat={activeChat}
              input={input}
              loading={loading}
              setInput={setInput}
              sendMessage={sendMessage}
              messagesEndRef={messagesEndRef}
              textareaRef={textareaRef}
            />
          ) : (
            <PlaceholderPage tab={activeTabMeta} isDark={isDark} />
          )}
        </main>
      </div>
    </div>
  );
}
