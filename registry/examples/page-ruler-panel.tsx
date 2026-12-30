"use client"

import { useRef } from "react"

import { PageRuler, type PageRulerSection } from "@/registry/ui/page-ruler"

const steps: PageRulerSection[] = [
  { id: "panel-draft", label: "Draft" },
  { id: "panel-review", label: "Review" },
  { id: "panel-publish", label: "Publish" },
]

export default function StepsPanel() {
  const panel = useRef<HTMLDivElement>(null)

  return (
    <div className="relative w-full max-w-sm rounded-xl border">
      <PageRuler
        sections={steps}
        containerRef={panel}
        aria-label="Jump to a publishing step"
        variant="outline"
        size="sm"
        side="right"
        className="absolute right-4"
      />
      <div
        ref={panel}
        role="region"
        aria-label="Publishing steps"
        tabIndex={0}
        className="h-44 overflow-y-auto overscroll-contain pr-16 pl-6"
      >
        {steps.map(({ id, label }, i) => (
          <section
            key={id}
            id={id}
            className="flex h-full flex-col justify-center gap-1"
          >
            <p className="text-xs text-muted-foreground">
              Step {i + 1} of {steps.length}
            </p>
            <h3 className="text-xl font-semibold tracking-tight">{label}</h3>
          </section>
        ))}
      </div>
    </div>
  )
}
