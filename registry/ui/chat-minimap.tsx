"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDown, ChevronUp } from "lucide-react"

export type ChatTurn = {
  id: string
  userText: string
  assistantText?: string
}

const chatMinimapSizes = {
  sm: "w-8 [--tick-gap:6px]",
  default: "w-9 [--tick-gap:8px]",
  lg: "w-11 [--tick-gap:10px]",
}

export type ChatMinimapProps = Omit<
  React.ComponentProps<"nav">,
  "children" | "dangerouslySetInnerHTML" | "onSelect"
> & {
  variant?: "default" | "outline"
  size?: keyof typeof chatMinimapSizes
  side?: "left" | "right"
  items: readonly ChatTurn[]
  /** The turn at the reading position in the chat viewport, zero-based. */
  currentIndex: number
  /** Inclusive indices of the visible turns. Defaults to the current turn. */
  visibleRange?: readonly [number, number]
  onSelect: (index: number) => void
  /** Supply while there is still content below the last turn. */
  onScrollToEnd?: () => void
}

function chatMinimapVariants({
  variant = "default",
  size = "default",
  side = "left",
  className,
}: Pick<ChatMinimapProps, "variant" | "size" | "className" | "side"> = {}) {
  return cn(
    "group/minimap relative z-10 flex shrink-0 flex-col gap-1.5 text-foreground",
    side === "right" ? "items-end" : "items-start",
    chatMinimapSizes[size],
    variant === "outline" &&
      "rounded-xl bg-background shadow-sm ring-1 ring-border",
    className
  )
}

function MinimapStep({
  direction,
  label,
  disabled,
  onClick,
}: {
  direction: "previous" | "next"
  label: string
  disabled: boolean
  onClick: () => void
}) {
  const previous = direction === "previous"
  const Icon = previous ? ChevronUp : ChevronDown

  return (
    <button
      type="button"
      data-slot="chat-minimap-step"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="group/step relative flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-foreground/90 opacity-0 transition-opacity duration-150 outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring enabled:hover:bg-muted disabled:cursor-default disabled:text-muted-foreground/60 motion-reduce:transition-none"
    >
      <Icon className="size-4" />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background group-data-[side=left]/minimap:left-0 group-data-[side=right]/minimap:right-0",
          previous ? "bottom-full mb-1" : "top-full mt-1"
        )}
      >
        {label}
      </span>
    </button>
  )
}

function ChatMinimap({
  items,
  currentIndex,
  visibleRange,
  onSelect,
  onScrollToEnd,
  className,
  variant = "default",
  size = "default",
  side = "left",
  ...props
}: ChatMinimapProps) {
  const [preview, setPreview] = React.useState<number | null>(null)
  const last = items.length - 1
  if (last < 1) return null

  const clamp = (index: number) => Math.min(last, Math.max(0, index))
  const current = clamp(currentIndex)
  const active = preview === null ? current : clamp(preview)
  const turn = items[active]
  const [firstVisible, lastVisible] = visibleRange ?? [current, current]
  const indexAt = (event: React.PointerEvent<HTMLElement>) => {
    const { top, height } = event.currentTarget.getBoundingClientRect()
    return clamp(Math.round(((event.clientY - top) / height) * last))
  }
  function select(index: number) {
    setPreview(null)
    onSelect(clamp(index))
  }

  return (
    <nav
      data-slot="chat-minimap"
      data-variant={variant}
      data-size={size}
      data-side={side}
      aria-label="Conversation turns"
      className={chatMinimapVariants({ variant, size, side, className })}
      {...props}
    >
      <MinimapStep
        direction="previous"
        label="Previous turn"
        disabled={current === 0}
        onClick={() => select(current - 1)}
      />
      <div
        role="slider"
        tabIndex={0}
        data-slot="chat-minimap-track"
        aria-label="Preview a conversation turn"
        aria-orientation="vertical"
        aria-valuemin={1}
        aria-valuemax={items.length}
        aria-valuenow={active + 1}
        aria-valuetext={`Turn ${active + 1} of ${items.length}, ${turn.userText}`}
        aria-keyshortcuts="ArrowUp ArrowDown Home End Enter Space Escape"
        className="relative w-full cursor-pointer touch-none rounded-sm outline-none select-none before:absolute before:inset-x-0 before:-inset-y-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        style={{
          height: `clamp(2rem, calc(${last} * var(--tick-gap)), 14rem)`,
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setPreview(current)
        }}
        onBlur={() => setPreview(null)}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          setPreview(indexAt(event))
        }}
        onPointerMove={(event) => {
          if (
            event.buttons === 0 ||
            event.currentTarget.hasPointerCapture(event.pointerId)
          )
            setPreview(indexAt(event))
        }}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId))
            setPreview(null)
        }}
        onPointerCancel={() => setPreview(null)}
        onPointerUp={(event) => {
          if (
            event.isPrimary &&
            event.button === 0 &&
            event.currentTarget.hasPointerCapture(event.pointerId)
          )
            select(indexAt(event))
        }}
        onClick={(event) => {
          if (event.detail === 0) select(active)
        }}
        onKeyDown={(event) => {
          const next: Record<string, number> = {
            ArrowDown: active + 1,
            ArrowRight: active + 1,
            ArrowLeft: active - 1,
            ArrowUp: active - 1,
            Home: 0,
            End: last,
          }
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            select(active)
            return
          }
          if (event.key === "Escape") setPreview(null)
          if (Object.hasOwn(next, event.key)) {
            event.preventDefault()
            setPreview(clamp(next[event.key]))
          }
        }}
      >
        {items.map((item, index) => {
          const distance = Math.abs(index - active)
          // The 8px resting mark starts 6px in, centered under the 20px arrow.
          const width = preview === null ? 8 : ([24, 16, 10][distance] ?? 8)
          return (
            <span
              key={item.id}
              data-slot="chat-minimap-tick"
              data-current={index === current || undefined}
              data-in-view={index >= firstVisible && index <= lastVisible}
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute h-0.5 w-6 -translate-y-1/2 rounded-full transition-transform duration-150 after:absolute after:inset-0 after:rounded-full after:bg-foreground/55 after:opacity-0 after:transition-opacity data-[in-view=true]:after:opacity-100 motion-reduce:transition-none motion-reduce:after:transition-none",
                side === "right"
                  ? "right-1.5 origin-right"
                  : "left-1.5 origin-left",
                preview !== null && index === active
                  ? "bg-muted-foreground/60"
                  : "bg-muted-foreground/25"
              )}
              style={{
                top: `${(index / last) * 100}%`,
                transform: `scaleX(${width / 24})`,
              }}
            />
          )
        })}
        {preview !== null && (
          <span
            aria-hidden="true"
            data-slot="chat-minimap-preview"
            className={cn(
              "pointer-events-none absolute block w-80 max-w-[70vw] -translate-y-1/2 rounded-xl border border-border/60 bg-popover/95 p-3 text-left text-sm leading-5 text-popover-foreground shadow-xl shadow-black/25 backdrop-blur-xl",
              side === "right" ? "right-9.5" : "left-9.5"
            )}
            style={{ top: `${(active / last) * 100}%` }}
          >
            <span className="block truncate font-medium">{turn.userText}</span>
            {turn.assistantText && (
              <span className="mt-1 line-clamp-3 text-muted-foreground">
                {turn.assistantText}
              </span>
            )}
          </span>
        )}
      </div>
      <MinimapStep
        direction="next"
        label={
          current === last && onScrollToEnd ? "Scroll to end" : "Next turn"
        }
        disabled={current === last && !onScrollToEnd}
        onClick={() =>
          current === last ? onScrollToEnd?.() : select(current + 1)
        }
      />
    </nav>
  )
}

export { ChatMinimap, chatMinimapVariants }
