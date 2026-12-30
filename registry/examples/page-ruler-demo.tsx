"use client"

import * as React from "react"

import { PageRuler } from "@/registry/ui/page-ruler"

const chapters = [
  [
    "Introduction",
    "Scroll inside this panel to watch the ruler move. Select a long mark on the left to jump to a section.",
  ],
  [
    "Typography",
    "Set a comfortable line length. Shorter lines make it easier to pick up the next sentence on a narrow screen.",
  ],
  [
    "Spacing",
    "Use the distance between paragraphs to group related ideas. Give a new section a little more room.",
  ],
  [
    "Color",
    "Choose a single accent to mark the current section. Keep the rest of the page quiet enough to read.",
  ],
  [
    "Motion",
    "A small shift in the ruler helps the eye follow each jump. Respect the reader’s motion preferences.",
  ],
  [
    "Navigation",
    "Try selecting an earlier chapter with the ruler. Each long tick links to a section of this document.",
  ],
].map(([label, body], i) => ({ id: `chapter-${i}`, label, body }))

export default function PagePreview() {
  const container = React.useRef<HTMLDivElement>(null)
  return (
    <div className="relative h-[300px] w-full max-w-[510px] overflow-hidden rounded-2xl border border-foreground/10 bg-background shadow-sm">
      <PageRuler
        sections={chapters}
        containerRef={container}
        className="absolute"
      />
      <div
        ref={container}
        className="h-full [scrollbar-width:none] overflow-y-auto overscroll-contain [mask-image:linear-gradient(transparent,black_12%,black_83%,transparent)] pr-6 pl-14 sm:pr-10 sm:pl-16"
        tabIndex={0}
        role="region"
        aria-label="Reading sample"
      >
        {chapters.map((chapter) => (
          <section
            id={chapter.id}
            key={chapter.id}
            className="pt-8 last:min-h-full"
          >
            <h3 className="text-lg font-semibold tracking-tight">
              {chapter.label}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {chapter.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  )
}
