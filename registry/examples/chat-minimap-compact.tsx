"use client"

import { useState } from "react"

import { ChatMinimap, type ChatTurn } from "@/registry/ui/chat-minimap"

const turns: ChatTurn[] = [
  {
    id: "brief",
    userText: "What are we building?",
    assistantText: "A reading list for a small team.",
  },
  {
    id: "scope",
    userText: "What should we ship first?",
    assistantText: "Start with saving a link and marking it as read.",
  },
  {
    id: "next",
    userText: "How do we share it?",
    assistantText: "Invite teammates with a link to the list.",
  },
]

export default function CompactConversation() {
  const [index, setIndex] = useState(0)
  const turn = turns[index]

  return (
    <div className="flex w-full max-w-sm items-center gap-5">
      <ChatMinimap
        items={turns}
        currentIndex={index}
        onSelect={setIndex}
        size="sm"
      />
      <div aria-live="polite" className="min-w-0 flex-1 text-sm">
        <p className="mb-2 text-xs text-muted-foreground">
          Turn {index + 1} of {turns.length}
        </p>
        <p className="font-medium">{turn.userText}</p>
        <p className="mt-1 text-muted-foreground">{turn.assistantText}</p>
      </div>
    </div>
  )
}
