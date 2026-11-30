"use client"

import { useEffect, useReducer, useRef, useState } from "react"
import { RotateCcw, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  ManikkaSendError,
  canSend,
  chatReducer,
  initialChatState,
  newMessageId,
  sendMessageToManikka,
  type ChatMessage,
} from "@/lib/manikka-chat"
import { ChatInput } from "./chat-input"
import { ManikkaAvatar } from "./manikka-avatar"
import { MessageBubble } from "./message-bubble"
import { ChatEmptyState } from "./suggested-prompts"
import { TypingIndicator } from "./typing-indicator"

type ManikkaChatProps = {
  /** Called when the person closes the chat. */
  onClose: () => void
  /** True while the panel is visible. Focus moves to the input when it opens. */
  active: boolean
}

export function ManikkaChat({ onClose, active }: ManikkaChatProps) {
  const [state, dispatch] = useReducer(chatReducer, initialChatState)
  const [draft, setDraft] = useState("")
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const mounted = useRef(true)

  const waiting = state.status === "waiting"

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    if (active) inputRef.current?.focus({ preventScroll: true })
  }, [active])

  useEffect(() => {
    if (!state.messages.length && !waiting) return
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    endRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "end" })
  }, [state.messages.length, waiting, state.status])

  const requestReply = async (history: ChatMessage[]) => {
    try {
      const reply = await sendMessageToManikka(history)
      if (mounted.current) dispatch({ type: "reply", message: reply })
    } catch (error) {
      if (!mounted.current) return
      dispatch({
        type: "fail",
        error:
          error instanceof ManikkaSendError
            ? error.message
            : "Manikka couldn’t reply. Check your connection and try again.",
      })
    }
  }

  const send = (content: string) => {
    if (!canSend(content, state.status)) return
    const message: ChatMessage = {
      id: newMessageId(),
      role: "user",
      content: content.trim(),
      createdAt: new Date().toISOString(),
    }
    dispatch({ type: "send", message })
    setDraft("")
    inputRef.current?.focus()
    void requestReply([...state.messages, message])
  }

  const retry = () => {
    dispatch({ type: "retry" })
    void requestReply(state.messages)
  }

  return (
    <div
      className="flex h-full flex-col bg-background"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !draft) onClose()
      }}
    >
      <header className="z-10 shrink-0 border-b border-border/80 bg-background/95 backdrop-blur-md">
        <div className="flex h-14 w-full items-center gap-4 px-4">
          <ManikkaAvatar />
          <div className="min-w-0 flex-1">
            <h2 className="font-heading text-base leading-tight">Manikka</h2>
            <p className="mono-label flex items-center gap-1.5 text-[0.62rem] text-muted-foreground">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-400" />
              {waiting ? "Typing…" : "Your money assistant"}
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" className="size-10 rounded-full" onClick={onClose} aria-label="Close chat">
            <X aria-hidden="true" />
          </Button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="w-full px-4 py-6">
          {state.messages.length ? null : <ChatEmptyState onPick={send} disabled={waiting} />}
          <ol role="log" aria-live="polite" aria-label="Conversation with Manikka" className="space-y-6">
            {state.messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {waiting ? <TypingIndicator /> : null}
          </ol>
          {state.status === "error" ? (
            <div
              role="alert"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-destructive/10 px-4 py-4 text-sm text-destructive"
            >
              <span>{state.error}</span>
              <Button type="button" size="sm" variant="outline" onClick={retry}>
                <RotateCcw aria-hidden="true" />
                Retry
              </Button>
            </div>
          ) : null}
          <div ref={endRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-border/80 bg-background/95 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
        <div className="w-full px-4 pt-4">
          <ChatInput
            inputRef={inputRef}
            value={draft}
            onChange={setDraft}
            onSend={() => send(draft)}
            canSend={canSend(draft, state.status)}
            waiting={waiting}
          />
        </div>
      </div>
    </div>
  )
}
