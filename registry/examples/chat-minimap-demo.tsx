"use client"

import * as React from "react"

import { ChatMinimap } from "@/registry/ui/chat-minimap"

const turns = [
  [
    "Where do we start?",
    "Start with the longest conversation you can find. Look for places where you lose your bearings.",
  ],
  [
    "How do I find an earlier message?",
    "Give each question a mark in the margin. Together, the marks form a map of the conversation.",
  ],
  [
    "What about really long chats?",
    "Keep the map within the viewport and reduce the gap between marks as the conversation grows.",
  ],
  [
    "Can we make it quieter?",
    "Keep the marks short and use a single accent color for the current message.",
  ],
  [
    "What should happen on hover?",
    "Expand the nearest marks and show a short preview. Keep the conversation in place until someone makes a selection.",
  ],
  [
    "How should the preview look?",
    "Show the question on one line and a couple of lines from the answer below it.",
  ],
  [
    "How does a chat minimap work?",
    "Each line represents a turn in the conversation. Hover to preview a message, or click to jump straight to it.",
  ],
  [
    "Can I use the keyboard too?",
    "Yes. Focus the minimap and use the arrow keys to explore. Press Enter to jump to the selected message.",
  ],
  [
    "How about on mobile?",
    "Drag along the map to preview messages, then lift your finger to jump to one.",
  ],
  [
    "Can I change the accent color?",
    "The active line uses the primary color from your theme. Adjust that token to match your interface.",
  ],
  [
    "What if a reply is still streaming?",
    "Keep a stable ID for each turn and update the preview text as new words arrive.",
  ],
  [
    "Does it support dark mode?",
    "The lines and previews use the same theme tokens as the rest of your app.",
  ],
  [
    "How do I get back to the start?",
    "Press Home while the map is focused, then press Enter.",
  ],
  [
    "And the latest message?",
    "Press End, then Enter. The highlight follows your position as you read.",
  ],
  [
    "Where can I find the source?",
    "Select Code below to copy this demo. For the component itself, choose Manual under Installation.",
  ],
  [
    "How do I add it to my app?",
    "Under Installation, copy the command for your package manager. Run it from your project root.",
  ],
].map(([userText, assistantText], i) => ({
  id: String(i),
  userText,
  assistantText,
}))

export default function ChatPreview() {
  const list = React.useRef<HTMLDivElement>(null)
  const map = React.useRef<HTMLElement>(null)
  const [view, setView] = React.useState({
    current: 6,
    first: 6,
    last: 6,
    atEnd: false,
  })

  function jump(index?: number) {
    const node = list.current
    if (!node) return
    node.scrollTo({
      top:
        index === undefined
          ? node.scrollHeight
          : (node.children[index] as HTMLElement).offsetTop -
            node.clientHeight * 0.3,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    })
  }

  React.useLayoutEffect(() => {
    const node = list.current
    const minimap = map.current
    if (!node || !minimap) return
    const rows = Array.from(node.children) as HTMLElement[]
    node.scrollTop = rows[6].offsetTop - node.clientHeight * 0.3
    const measure = () => {
      const top = node.scrollTop
      const bottom = top + node.clientHeight
      const line = top + node.clientHeight * 0.3 + 1
      const current = rows.findLastIndex((row) => row.offsetTop <= line)
      const first = rows.findIndex(
        (row) => row.offsetTop + row.offsetHeight > top
      )
      const last = rows.findLastIndex((row) => row.offsetTop < bottom)
      const atEnd = bottom >= node.scrollHeight - 1
      setView((prev) =>
        prev.current === current &&
        prev.first === first &&
        prev.last === last &&
        prev.atEnd === atEnd
          ? prev
          : { current, first, last, atEnd }
      )
    }
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return
      event.preventDefault()
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? node.clientHeight
            : 1
      node.scrollTop += event.deltaY * unit
    }
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    rows.forEach((row) => observer.observe(row))
    node.addEventListener("scroll", measure)
    minimap.addEventListener("wheel", wheel, { passive: false })
    return () => {
      observer.disconnect()
      node.removeEventListener("scroll", measure)
      minimap.removeEventListener("wheel", wheel)
    }
  }, [])
  return (
    <div className="relative flex h-[300px] w-full max-w-[560px] items-center gap-2 sm:h-[316px] sm:gap-9">
      <ChatMinimap
        ref={map}
        items={turns}
        currentIndex={view.current}
        visibleRange={[view.first, view.last]}
        onSelect={jump}
        onScrollToEnd={view.atEnd ? undefined : () => jump()}
      />
      <div
        ref={list}
        tabIndex={0}
        aria-label="Sample conversation"
        role="region"
        className="relative h-full min-w-0 flex-1 [scrollbar-width:none] overflow-y-auto overscroll-contain [mask-image:linear-gradient(transparent,black_10%,black_85%,transparent)] pr-1 text-sm leading-[1.6] focus-visible:outline-ring sm:pr-2 sm:text-[15px]"
      >
        {turns.map((turn) => (
          <div key={turn.id} className="pt-6 pb-1 last:min-h-full">
            <p className="ml-auto w-fit max-w-[95%] rounded-2xl bg-muted px-4 py-2.5">
              {turn.userText}
            </p>
            <div className="mt-5 flex items-start gap-2.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="mt-0.5 size-5 shrink-0 stroke-primary"
                strokeWidth="3.4"
              >
                {Array.from({ length: 6 }, (_, i) => (
                  <path
                    key={i}
                    d="M12 0v24"
                    transform={`rotate(${i * 30} 12 12)`}
                  />
                ))}
              </svg>
              <p>{turn.assistantText}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
