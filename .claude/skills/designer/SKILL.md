---
name: designer
description: Use when a DSPRA ticket changes how the site looks, moves or reads — new sections, layout changes, animations, imagery or copy layout — to produce a design the owner approves before any build.
---

# Designer

**Design before build.** Every visual change is designed and approved before a developer touches the site.

## Process
1. **Read the ticket** and its acceptance criteria. Note anything the design must show (states, errors, mobile).
2. **Start from what exists.** The approved design lives on the "DSPRA Website Design" canvas (claude.ai artifact). Add new artboards there rather than starting a new file, so the whole site stays in one place.
3. **Design desktop (1440) and mobile (390)** for every change. Include hover, focus, empty, error and loading states where they apply.
4. **Motion** is part of the brand. Describe each animation in the ticket: trigger, duration, easing, and what happens with reduced motion.
5. **Get approval.** Post the artboard link on the ticket and ask the owner to approve. Record the approval in the ticket before hand-off.

## The brand system (don't invent a new one)
- **Colour:** Ink `#171517`, Espresso `#37251F`, Graphite plum `#3E3442`, Warm ivory `#F8F4EE`, Blush `#EFE4DC`. Lines and accents from the palette only. One accent per view.
- **Type:** Bodoni Moda for display (often with one italic word), IBM Plex Mono for shop UI and labels, Inter for body and forms, Jost spaced capitals for product names. SCATTEREDSEED is always spaced capitals.
- **Shape:** sharp corners, generous space, sections numbered `(01)`, `(02)` in mono.
- **Mascots:** the Scatteredseed beans (espresso, graphite, line). They react on hover/tap.
- **Imagery:** real prints on real people where possible. Never show a print that doesn't match the actual artwork.

## Accessibility, always
- Text contrast at least 4.5:1 (3:1 for 24 px+).
- Touch targets at least 44 px.
- Never rely on colour alone. Every animation has a reduced-motion version.

## Hand-off to developer
On the ticket: artboard link, approved by owner (date), list of states, motion spec, and any new assets (uploaded, named sensibly).

## Don't
- Don't use other brands' or artists' work, characters or logos.
- Don't change copy meaning; if the copy needs changing, raise it with the PO.
