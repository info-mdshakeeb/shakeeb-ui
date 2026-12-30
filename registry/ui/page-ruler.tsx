"use client"

import * as React from "react"
import { cn } from "cn"

export type PageRulerSection = {
  id: string
  label: string
}

const pageRulerSizes = {
  sm: "w-9 [--ruler-step:2rem]",
  default: "w-11 [--ruler-step:2.5rem]",
  lg: "w-13 [--ruler-step:3rem]",
}

export type PageRulerProps = Omit<
  React.ComponentProps<"nav">,
  "children" | "dangerouslySetInnerHTML"
> & {
  variant?: "default" | "outline"
  size?: keyof typeof pageRulerSizes
  side?: "left" | "right"
  sections: readonly PageRulerSection[]
  /** Omit to track document scrolling. */
  containerRef?: React.RefObject<HTMLElement | null>
}

function pageRulerVariants({
  variant = "default",
  size = "default",
  side = "left",
  className,
}: Pick<PageRulerProps, "variant" | "size" | "className" | "side"> = {}) {
  return cn(
    "fixed top-1/2 z-10 -translate-y-1/2",
    side === "right" ? "right-0" : "left-0",
    pageRulerSizes[size],
    variant === "outline" &&
      "rounded-xl bg-background shadow-sm ring-1 ring-border",
    className
  )
}

const subdivisions = 5

function scrollOrigin(root?: HTMLElement | null) {
  return root
    ? root.getBoundingClientRect().top + root.clientTop - root.scrollTop
    : -window.scrollY
}

function usePageRuler(
  sections: readonly PageRulerSection[],
  containerRef: PageRulerProps["containerRef"]
) {
  const [position, setPosition] = React.useState(0)
  const endSelection = React.useRef<string | null>(null)

  React.useEffect(() => {
    const root = containerRef?.current
    const target = root ?? window
    const viewport = root ?? document.documentElement
    const elements = sections.map(({ id }) => document.getElementById(id))
    let previousY = viewport.scrollTop
    function measure() {
      const range = viewport.scrollHeight - viewport.clientHeight
      const y = viewport.scrollTop
      if (y < previousY) endSelection.current = null
      previousY = y

      // Track the same destinations as the links, including a short last section.
      const origin = scrollOrigin(root)
      const tops = elements.map((element) => {
        if (!element) return undefined
        return Math.min(range, element.getBoundingClientRect().top - origin)
      })

      // Several short sections can share the same destination at the bottom.
      if (endSelection.current) {
        const selected = sections.findIndex(
          ({ id }) => id === endSelection.current
        )
        const top = tops[selected]
        if (top === undefined || top < range - 1) endSelection.current = null
        else if (y >= range - 1) {
          setPosition(selected)
          return
        }
      }
      if (range <= 0) {
        setPosition(0)
        return
      }

      // Scroll offsets can round to a different pixel than the section bounds.
      const index = tops.findLastIndex(
        (top) => top !== undefined && top <= y + 1
      )
      const start = tops[index]
      const end = tops[index + 1]
      if (start === undefined || end === undefined || y <= start + 1) {
        setPosition(Math.max(0, index))
        return
      }
      setPosition(index + (y - start) / (end - start))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root ?? document.body)
    elements.forEach((element) => {
      if (element) observer.observe(element)
    })
    target.addEventListener("scroll", measure, { passive: true })
    window.addEventListener("resize", measure)
    return () => {
      observer.disconnect()
      target.removeEventListener("scroll", measure)
      window.removeEventListener("resize", measure)
    }
  }, [sections, containerRef])

  function navigate(event: React.MouseEvent<HTMLAnchorElement>, index: number) {
    const { id } = sections[index]
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const root = containerRef?.current
    const element = document.getElementById(id)
    if (!element) return
    const viewport = root ?? document.documentElement
    const range = viewport.scrollHeight - viewport.clientHeight
    const top = element.getBoundingClientRect().top - scrollOrigin(root)
    endSelection.current = top >= range - 1 ? id : null
    // Clicking another visible section may not fire a scroll event.
    if (endSelection.current && viewport.scrollTop >= range - 1) {
      setPosition(index)
    }
    if (!root) return
    event.preventDefault()
    root.scrollTo({
      top,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    })
  }

  return { position, navigate }
}

function PageRuler({
  sections,
  containerRef,
  className,
  variant = "default",
  size = "default",
  side = "left",
  onPointerMove,
  onPointerLeave,
  ...props
}: PageRulerProps) {
  const { position, navigate } = usePageRuler(sections, containerRef)
  const [pointer, setPointer] = React.useState<number | null>(null)
  if (!sections.length) return null
  const count = (sections.length - 1) * subdivisions
  const current = Math.min(position, sections.length - 1)
  const center = (pointer ?? current) * subdivisions
  return (
    <nav
      data-slot="page-ruler"
      data-variant={variant}
      data-size={size}
      data-side={side}
      aria-label="Page sections"
      className={pageRulerVariants({ variant, size, side, className })}
      {...props}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (event.defaultPrevented || event.pointerType === "touch") return
        const box = event.currentTarget.getBoundingClientRect()
        setPointer(
          ((event.clientY - box.top) / box.height) * sections.length - 0.5
        )
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        setPointer(null)
      }}
    >
      <div
        aria-hidden="true"
        data-slot="page-ruler-track"
        className={cn(
          "pointer-events-none absolute inset-x-0 inset-y-[calc(var(--ruler-step)/2)]",
          side === "right" && "-scale-x-100"
        )}
      >
        {Array.from({ length: count + 1 }, (_, i) => {
          const major = i % subdivisions === 0
          const lift =
            Math.cos((Math.min(1, Math.abs(i - center) / 6) * Math.PI) / 2) ** 2
          const base = major ? 0.52 : 0.25
          return (
            <span
              key={i}
              className={cn(
                "absolute left-0 h-px w-[calc(100%-1rem)] origin-left transition-transform motion-reduce:transition-none",
                major ? "bg-foreground" : "bg-muted-foreground/60"
              )}
              style={{
                top: `${(i / (count || 1)) * 100}%`,
                transform: `scaleX(${(base + (1 - base) * lift).toFixed(4)})`,
              }}
            />
          )
        })}
        <span
          data-slot="page-ruler-indicator"
          className="absolute left-0 h-[3px] w-[calc(100%-0.5rem)] -translate-y-1/2 rounded-r-full bg-primary"
          style={{
            top: `${(current / (sections.length - 1 || 1)) * 100}%`,
          }}
        />
      </div>
      {sections.map(({ id, label }, index) => (
        <a
          key={id}
          data-slot="page-ruler-link"
          className="group/section flex h-(--ruler-step) w-full items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          href={`#${id}`}
          aria-current={Math.floor(current) === index ? "location" : undefined}
          onClick={(event) => navigate(event, index)}
        >
          <span
            data-slot="page-ruler-label"
            className={cn(
              "pointer-events-none absolute rounded-lg border bg-popover px-3 py-1.5 text-xs whitespace-nowrap text-popover-foreground opacity-0 shadow-sm transition-opacity group-hover/section:opacity-100 group-focus-visible/section:opacity-100",
              side === "right" ? "right-full" : "left-full"
            )}
          >
            {label}
          </span>
        </a>
      ))}
    </nav>
  )
}

export { PageRuler, pageRulerVariants }
