'use client'

import { useEffect, useRef, useState } from 'react'
import { Send, Plus, MessageCircle, Sparkles, Utensils, Dumbbell, Pill, Stethoscope, RefreshCw } from 'lucide-react'
import { CTA } from '@/components/hs/ui'
import { conversations } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { sendChatMessage, ChatMessagePayload } from '@/lib/chat-api'

const defaultPresetPrompts = [
  { icon: Utensils, text: "🥗 Create a balanced 7-day meal plan for me" },
  { icon: Dumbbell, text: "🏋️ Suggest 15-min low-impact cardio exercises" },
  { icon: Pill, text: "💊 Explain common medication side effects & precautions" },
  { icon: Stethoscope, text: "🩺 Describe the causes and symptoms of hypertension" },
]

const initialMessages: ChatMessagePayload[] = [
  {
    role: 'assistant',
    content:
      "Hello! I'm your **HealthSphere AI Companion**. I can help you plan personalized diets 🥗, recommend safe exercise routines 🏋️, explain medical conditions 🩺, or answer questions about medications 💊.\n\nHow can I help you today?",
  },
]

function FormattedMarkdown({ content }: { content: string }) {
  const lines = content.split('\n')
  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        if (!line.trim()) return <div key={idx} className="h-1" />

        // Table headers or rows
        if (line.trim().startsWith('|')) {
          if (line.includes('---')) return null
          const cells = line.split('|').filter((c) => c.trim() !== '').map((c) => c.trim())
          const isHeader = idx > 0 && lines[idx + 1]?.includes('---')
          return (
            <div
              key={idx}
              className={cn(
                "grid grid-cols-3 gap-2 rounded-xl p-2.5 text-xs border border-border",
                isHeader ? "bg-sage-tint/40 font-semibold text-foreground" : "bg-card/80 text-foreground"
              )}
            >
              {cells.map((cell, cIdx) => (
                <span key={cIdx} className={cIdx === 0 ? "font-medium text-foreground" : "text-text-muted"}>
                  {cell.replace(/\*\*/g, '')}
                </span>
              ))}
            </div>
          )
        }

        // Section headers
        if (line.trim().startsWith('###')) {
          return (
            <h3 key={idx} className="text-base font-semibold text-foreground pt-1 pb-0.5">
              {line.replace(/^###\s*/, '')}
            </h3>
          )
        }

        // List items
        if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
          const formattedList = line.trim().substring(2)
            .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>')
            .replace(/\*(.*?)\*/g, '<em class="italic text-text-muted">$1</em>')
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-sage" />
              <p dangerouslySetInnerHTML={{ __html: formattedList }} />
            </div>
          )
        }

        // Standard bold and italic formatting
        const formatted = line
          .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>')
          .replace(/\*(.*?)\*/g, '<em class="italic text-text-muted">$1</em>')

        return (
          <p key={idx} dangerouslySetInnerHTML={{ __html: formatted }} />
        )
      })}
    </div>
  )
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessagePayload[]>(initialMessages)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [suggestedFollowups, setSuggestedFollowups] = useState<string[]>([])
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const send = async (text: string) => {
    const content = text.trim()
    if (!content || typing) return

    const userMessage: ChatMessagePayload = { role: 'user', content, timestamp: new Date().toISOString() }
    const updatedHistory = [...messages, userMessage]
    
    setMessages(updatedHistory)
    setInput('')
    setTyping(true)
    setSuggestedFollowups([])

    try {
      const response = await sendChatMessage(updatedHistory)
      setMessages((m) => [...m, response.reply])
      if (response.suggested_followups && response.suggested_followups.length > 0) {
        setSuggestedFollowups(response.suggested_followups)
      }
    } catch (err) {
      console.error('Error sending chat message:', err)
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an issue generating a response. Please try asking again.',
        },
      ])
    } finally {
      setTyping(false)
    }
  }

  const handleNewConversation = () => {
    setMessages(initialMessages)
    setSuggestedFollowups([])
    setInput('')
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      e.preventDefault()
      send(input)
    }
  }

  return (
    <div className="grid h-[calc(100vh-8rem)] gap-4 lg:grid-cols-[270px_1fr]">
      {/* Sidebar */}
      <aside className="hidden flex-col rounded-3xl border border-border bg-card p-3.5 lg:flex">
        <CTA size="sm" className="w-full gap-2 shadow-sm" onClick={handleNewConversation}>
          <Plus className="size-4" />
          New Chat
        </CTA>
        <p className="mt-4 px-2 text-[11px] font-semibold uppercase tracking-wider text-text-light">Suggested Topics</p>
        <div className="mt-2 flex flex-col gap-1.5">
          {defaultPresetPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => send(prompt.text.replace(/^[^\w\s]+\s*/, ''))}
              className="flex items-start gap-2.5 rounded-2xl p-2.5 text-left text-xs transition-colors hover:bg-sage-tint/50 text-foreground"
            >
              <prompt.icon className="mt-0.5 size-4 shrink-0 text-sage" />
              <span className="line-clamp-2 leading-snug">{prompt.text}</span>
            </button>
          ))}
        </div>

        <p className="mt-6 px-2 text-[11px] font-semibold uppercase tracking-wider text-text-light">Recent Topics</p>
        <div className="mt-2 flex flex-col gap-1 overflow-y-auto flex-1">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => send(c.title)}
              className={cn(
                'flex items-start gap-2.5 rounded-2xl px-3 py-2 text-left transition-colors',
                c.active ? 'bg-sage-tint text-foreground font-medium' : 'hover:bg-subtle text-text-muted',
              )}
            >
              <MessageCircle className="mt-0.5 size-4 shrink-0 text-sage" />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{c.title}</p>
                <p className="truncate text-[11px] text-text-light">{c.preview}</p>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className="flex min-h-0 flex-col rounded-3xl border border-border bg-card shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-2xl bg-sage-tint text-sage shadow-xs">
              <Sparkles className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">HealthSphere AI Companion</p>
              <p className="text-xs text-sage font-medium">Online · Personal Health Coach</p>
            </div>
          </div>

          <button
            onClick={handleNewConversation}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-subtle px-3 py-1.5 text-xs text-text-muted transition-colors hover:text-foreground"
          >
            <RefreshCw className="size-3.5" />
            Reset Chat
          </button>
        </div>

        {/* Message Stream */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-6">
          {messages.map((m, i) => (
            <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div
                className={cn(
                  'max-w-[88%] rounded-3xl px-4 py-3.5 text-sm leading-relaxed shadow-xs',
                  m.role === 'user'
                    ? 'bg-sage text-primary-foreground font-medium'
                    : 'bg-subtle text-foreground border border-border/40',
                )}
              >
                {m.role === 'assistant' ? (
                  <FormattedMarkdown content={m.content} />
                ) : (
                  m.content
                )}
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-3xl bg-subtle border border-border/40 px-4 py-3.5">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="size-2 animate-bounce rounded-full bg-sage"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Dynamic Suggested Follow-ups */}
        {suggestedFollowups.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-border/60 bg-subtle/40 px-4 py-2.5 sm:px-6">
            <span className="text-[11px] font-semibold text-text-light self-center mr-1">Suggested:</span>
            {suggestedFollowups.map((f, idx) => (
              <button
                key={idx}
                onClick={() => send(f)}
                className="rounded-full border border-sage/30 bg-sage-tint/40 px-3 py-1 text-xs text-foreground font-medium transition-all hover:bg-sage hover:text-primary-foreground"
              >
                {f}
              </button>
            ))}
          </div>
        )}

        {/* Quick Action Prompt Chips */}
        {suggestedFollowups.length === 0 && (
          <div className="flex flex-wrap gap-2 border-t border-border/60 px-4 pt-3 sm:px-6">
            {defaultPresetPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => send(p.text)}
                className="rounded-full border border-border bg-subtle px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-sage/40 hover:text-foreground"
              >
                {p.text}
              </button>
            ))}
          </div>
        )}

        {/* Text Area Composer */}
        <div className="flex items-end gap-2 p-4 sm:px-6">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            placeholder="Ask about diet plans, workouts, diseases, or medications..."
            className="max-h-32 flex-1 resize-none rounded-2xl border border-border bg-subtle px-4 py-3 text-sm outline-none placeholder:text-text-light focus:border-sage focus:ring-2 focus:ring-sage/20"
          />
          <button
            onClick={() => send(input)}
            aria-label="Send message"
            disabled={!input.trim() || typing}
            className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sage text-primary-foreground transition-opacity disabled:opacity-40 shadow-xs"
          >
            <Send className="size-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
