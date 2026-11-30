"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { cn } from "@/lib/utils"
import { ManikkaChat } from "./manikka-chat"

type ChatContext = {
  open: boolean
  openChat: () => void
  closeChat: () => void
  toggleChat: () => void
}

const Ctx = createContext<ChatContext | null>(null)

/** Open or close the Manikka chat from anywhere inside the app shell. */
export function useChat() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useChat must be used inside <ChatProvider>")
  return ctx
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [everOpened, setEverOpened] = useState(false)
  const returnFocusTo = useRef<HTMLElement | null>(null)

  const openChat = useCallback(() => {
    const active = document.activeElement
    if (active instanceof HTMLElement && active !== document.body) returnFocusTo.current = active
    setEverOpened(true)
    setOpen(true)
  }, [])

  const closeChat = useCallback(() => {
    setOpen(false)
    const target = returnFocusTo.current
    returnFocusTo.current = null
    // Wait a frame so the panel is inert before focus moves back out of it.
    if (target?.isConnected) requestAnimationFrame(() => target.focus({ preventScroll: true }))
  }, [])

  const toggleChat = useCallback(() => (open ? closeChat() : openChat()), [open, openChat, closeChat])

  const value = useMemo(() => ({ open, openChat, closeChat, toggleChat }), [open, openChat, closeChat, toggleChat])

  // Lock page scroll behind the full-screen panel on phones.
  useEffect(() => {
    if (!open) return
    if (!window.matchMedia("(max-width: 639px)").matches) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <Ctx.Provider value={value}>
      {children}
      <div
        id="manikka-chat-panel"
        role="dialog"
        aria-label="Chat with Manikka"
        aria-modal="false"
        inert={!open}
        className={cn(
          "fixed z-[60] flex flex-col overflow-hidden border border-white/12 bg-background shadow-[0_40px_80px_-30px_oklch(0.05_0.03_258/0.95)]",
          // Phones: full screen. Larger screens: floating card in the bottom-right corner.
          "inset-0 rounded-none sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[min(34rem,calc(100dvh-2.5rem))] sm:w-[22rem] sm:rounded-2xl",
          "origin-bottom-right transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible translate-y-4 scale-95 opacity-0"
        )}
      >
        {everOpened ? <ManikkaChat active={open} onClose={closeChat} /> : null}
      </div>
    </Ctx.Provider>
  )
}

/** Any button that opens the chat. Pass `aria-controls` semantics through props. */
export function OpenChatButton({
  className,
  children,
  id,
}: {
  className?: string
  children: ReactNode
  id?: string
}) {
  const { open, toggleChat } = useChat()
  return (
    <button
      type="button"
      id={id}
      onClick={toggleChat}
      aria-expanded={open}
      aria-controls="manikka-chat-panel"
      className={className}
    >
      {children}
    </button>
  )
}
