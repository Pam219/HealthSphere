'use client'

import { useEffect, useRef, useState } from 'react'
import { Send, Plus, MessageCircle, Sparkles } from 'lucide-react'
import { CTA } from '@/components/hs/ui'
import { conversations, presetPrompts } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

type Msg = { role: 'user' | 'assistant'; content: string }

const initialMessages: Msg[] = [
  {
    role: 'assistant',
    content:
      "Hi Sarah — I'm your HealthSphere assistant. I can help explain your recent symptoms, review your vitals, or answer general health questions. How are you feeling today?",
  },
]

const cannedReply = `Based on your recent log, here's a gentle summary:

**Your seasonal influenza prediction (82% confidence)** was driven mostly by your fever and fatigue. Here are a few supportive steps:

| Focus | Suggestion |
| --- | --- |
| Rest | Aim for 8+ hours of sleep |
| Hydration | 2–3 L of water daily |
| Monitoring | Log your temperature twice a day |

If your fever rises above 39°C or lasts more than 3 days, please consult a physician.

*This is informational guidance, not a diagnosis.*`

function FormattedMarkdown({ content }: { content: string }) {
  const lines = content.split('\n')
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        if (!line.trim()) return <div key={idx} className="h-1" />

        if (line.trim().startsWith('|')) {
          if (line.includes('---')) return null
          const cells = line.split('|').filter((c) => c.trim() !== '').map((c) => c.trim())
          return (
            <div key={idx} className="grid grid-cols-2 gap-2 rounded-xl bg-card/80 p-2 border border-border text-xs">
              {cells.map((cell, cIdx) => (
                <span key={cIdx} className={cIdx === 0 ? "font-semibold text-foreground" : "text-text-muted"}>
                  {cell.replace(/\*\*/g, '')}
                </span>
              ))}
            </div>
          )
        }

        const formatted = line
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')

        return (
          <p key={idx} dangerouslySetInnerHTML={{ __html: formatted }} />
        )
      })}
    </div>
  )
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>(initialMessages)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const send = (text: string) => {
    const content = text.trim()
    if (!content) return
    setMessages((m) => [...m, { role: 'user', content }])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMessages((m) => [...m, { role: 'assistant', content: cannedReply }])
    }, 1200)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      e.preventDefault()
      send(input)
    }
  }

  return (
    <div className="grid h-[calc(100vh-8rem)] gap-4 lg:grid-cols-[260px_1fr]">
      {/* Conversation sidebar */}
      <aside className="hidden flex-col rounded-3xl border border-border bg-card p-3 lg:flex">
        <CTA size="sm" className="w-full">
          <Plus className="size-4" />
          New conversation
        </CTA>
        <p className="mt-4 px-2 text-xs font-medium uppercase tracking-wider text-text-light">Recent</p>
        <div className="mt-2 flex flex-col gap-1">
          {conversations.map((c) => (
            <button
              key={c.id}
              className={cn(
                'flex items-start gap-2.5 rounded-2xl px-3 py-2.5 text-left transition-colors',
                c.active ? 'bg-sage-tint' : 'hover:bg-subtle',
              )}
            >
              <MessageCircle className="mt-0.5 size-4 shrink-0 text-sage" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{c.title}</p>
                <p className="truncate text-xs text-text-muted">{c.preview}</p>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Chat */}
      <div className="flex min-h-0 flex-col rounded-3xl border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border px-5 py-4">
          <span className="flex size-9 items-center justify-center rounded-full bg-sage-tint text-sage">
            <Sparkles className="size-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">HealthSphere Assistant</p>
            <p className="text-xs text-status-normal">Online · context-aware</p>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-6">
          {messages.map((m, i) => (
            <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div
                className={cn(
                  'max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-relaxed',
                  m.role === 'user'
                    ? 'bg-sage text-primary-foreground'
                    : 'bg-subtle text-foreground',
                )}
              >
                {m.role === 'assistant' ? (
                  <div className="prose-chat">
                    <FormattedMarkdown content={m.content} />
                  </div>
                ) : (
                  m.content
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-3xl bg-subtle px-4 py-3.5">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="size-2 animate-bounce rounded-full bg-text-light"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Preset chips */}
        <div className="flex flex-wrap gap-2 border-t border-border px-4 pt-3 sm:px-6">
          {presetPrompts.map((p) => (
            <button
              key={p}
              onClick={() => send(p)}
              className="rounded-full border border-border bg-subtle px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-sage/40 hover:text-foreground"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Composer */}
        <div className="flex items-end gap-2 p-4 sm:px-6">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            placeholder="Ask about your health..."
            className="max-h-32 flex-1 resize-none rounded-2xl border border-border bg-subtle px-4 py-3 text-sm outline-none placeholder:text-text-light focus:border-sage focus:ring-2 focus:ring-sage/20"
          />
          <button
            onClick={() => send(input)}
            aria-label="Send message"
            disabled={!input.trim()}
            className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sage text-primary-foreground transition-opacity disabled:opacity-40"
          >
            <Send className="size-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
