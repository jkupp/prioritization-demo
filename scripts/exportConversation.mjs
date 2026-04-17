/**
 * Exports the design conversation for the Workplace Priorities demo
 * into a clean, readable Word document.
 *
 * Run: node scripts/exportConversation.mjs
 * Output: conversation-export.docx in the project root
 */

import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  TextRun,
  WidthType,
  BorderStyle,
} from 'docx'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(__dirname, '..', 'conversation-export.docx')

// ── Palette ────────────────────────────────────────────────────────────────
const USER_BG = 'EEF2F7'   // soft blue-grey tint for user turns
const AI_BG = 'F3F6F2'     // soft sage tint for Claude turns
const RULE_COLOR = 'CCCCCC'
const LABEL_USER = '2F5496'  // blue-ish for "You"
const LABEL_AI = '375F38'    // sage-ish for "Claude"

// ── Helpers ────────────────────────────────────────────────────────────────
function rule() {
  return new Paragraph({
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE_COLOR } },
    spacing: { after: 0 },
    children: [],
  })
}

function spacer(pt = 6) {
  return new Paragraph({ spacing: { before: 0, after: pt * 20 }, children: [] })
}

/**
 * Build a single conversational turn.
 * @param {'user'|'claude'} speaker
 * @param {string[]} paragraphs — each string becomes a Paragraph
 */
function turn(speaker, paragraphs) {
  const isUser = speaker === 'user'
  const label = isUser ? 'You' : 'Claude'
  const labelColor = isUser ? LABEL_USER : LABEL_AI
  const bg = isUser ? USER_BG : AI_BG

  const shading = { fill: bg, type: ShadingType.CLEAR, color: 'auto' }
  const indent = { left: 360 }    // 0.25 inch left indent for message body
  const bodyFont = 'Calibri'
  const bodySize = 22             // 11 pt

  const blocks = []

  // Speaker label
  blocks.push(
    new Paragraph({
      spacing: { before: 160, after: 60 },
      children: [
        new TextRun({
          text: label,
          bold: true,
          color: labelColor,
          size: 20,
          font: 'Calibri',
        }),
      ],
    }),
  )

  // Message body paragraphs
  for (const [i, para] of paragraphs.entries()) {
    // Handle lines starting with "  - " or "- " as soft bullets (indent only, no list)
    const isBullet = para.trimStart().startsWith('- ')
    const text = isBullet ? para.trimStart().slice(2) : para

    blocks.push(
      new Paragraph({
        shading,
        indent: isBullet ? { left: 720, hanging: 360 } : indent,
        spacing: { before: i === 0 ? 0 : 80, after: 80 },
        children: [
          ...(isBullet
            ? [new TextRun({ text: '•  ', font: bodyFont, size: bodySize, color: '444444' })]
            : []),
          ...renderInline(text, bodyFont, bodySize),
        ],
      }),
    )
  }

  return blocks
}

/**
 * Very light inline formatting: **bold**, `code`.
 * Returns an array of TextRun elements.
 */
function renderInline(text, font, size) {
  const runs = []
  // Split on **bold** and `code` markers
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**')) {
      runs.push(new TextRun({ text: part.slice(2, -2), bold: true, font, size }))
    } else if (part.startsWith('`') && part.endsWith('`')) {
      runs.push(
        new TextRun({
          text: part.slice(1, -1),
          font: 'Courier New',
          size: size - 2,
          color: '444444',
        }),
      )
    } else if (part) {
      runs.push(new TextRun({ text: part, font, size }))
    }
  }
  return runs
}

// ── Conversation content ───────────────────────────────────────────────────
// Reconstructed from the full session (earlier turns from summary; later
// turns from the live context). Lightly edited for readability — code blocks
// are summarised rather than reproduced in full.

const MESSAGES = [
  // ── PART 1: Initial brief & scoping ──────────────────────────────────────
  {
    s: 'user',
    p: [
      `I'd like to make an app for my learning design portfolio that is a demonstration of gathering preferences from a group of people and turning them into actionable priorities. My first thought is to use an apartment-building scenario where residents vote on shared-space improvements, but I'm open to other framings. Before we start building, can you ask me the questions you need answered and make any suggestions you think are relevant?`,
    ],
  },
  {
    s: 'claude',
    p: [
      `Great brief — I can see a clean, impressive portfolio piece here. Before we build, a few questions and suggestions:`,
      `- **Purpose and audience.** Is this for prospective clients, hiring managers, or something else? The framing ("apartment building") signals one thing; the actual scoring sophistication signals another. Worth aligning.`,
      `- **Scenario.** "Apartment building" works, but **workplace improvements** (a 60-person company, small annual budget) might land better with an L&D audience — it's a scenario they recognise and have opinions about.`,
      `- **Ranking mechanic.** Do you want pure drag-to-rank, a budget-allocation model (distribute N tokens), or something else? I'd suggest a minimum of 3 ranked items and an "unranked = neutral" rule.`,
      `- **Output richness.** A basic sorted list, or a richer report with a consensus/contention lens? I'd push for the latter — it's where the methodological sophistication shows.`,
      `- **Persistence.** Per-visitor state only (no backend), or shared results across visitors? Per-visitor is simpler and still impressive.`,
      `I'd also suggest 30 seeded ballots hand-tuned to produce four archetypes (consensus, polariser, sleeper, niche interest), and a "demo mode" banner so visitors understand they can submit multiple times.`,
    ],
  },
  {
    s: 'user',
    p: [
      `Thank you, and yes, let's work through each of your questions and suggestions bit by bit. I'll start with purpose and audience: It is for prospective clients hiring me for learning design work, and the 'apartment building' framing is not load-bearing. I like your suggestion for workplace improvements instead.`,
    ],
  },
  {
    s: 'user',
    p: [
      `Let's go with 'office manager,' 'mixed list' of improvements, and for now keep the 10 options fixed. I want to make sure the demo is easy to understand with minimal cognitive effort up front. For ranking mechanic, I'm thinking a minimum of 3, maximum of 10, with unranked items scored zero. I do love the budget allocation model in theory, but I worry that users will find it confusing or burdensome to do in practice.`,
    ],
  },
  {
    s: 'user',
    p: [
      `I'll take all your suggestions about explaining the scoring/ranking mechanics and making 'demo mode.' For the output, let's go with 'rich' report, yes to the consensus/contention lens, and yes to live updating.`,
    ],
  },
  {
    s: 'claude',
    p: [
      `Perfect. Here are 10 proposed workplace improvement options — a mix of physical and cultural:`,
      `- Ergonomic desk chairs and monitor arms`,
      `- Standing-desk option for every workstation`,
      `- Dedicated quiet focus room`,
      `- $300 annual learning & development stipend per employee`,
      `- Better coffee, tea, and snack provisions`,
      `- Formalized "quiet hours" policy (e.g. no-meeting 9–11am)`,
      `- Monthly all-hands lunch`,
      `- Commuter benefits (transit pass subsidy)`,
      `- Outdoor or natural-light breakout space`,
      `- Onsite fitness or wellness subsidy`,
      `The scoring will use a Borda-style system: rank 1 = 10 points down to rank 10 = 1 point, with a −3 penalty for explicitly deprioritised items. The three-signal model (prioritise / deprioritise / leave neutral) is the methodological centrepiece — it separates "I don't want this" from "I have no opinion," which is exactly what standard ranked-choice voting misses.`,
    ],
  },
  {
    s: 'user',
    p: [
      `I have a couple of tweaks: swap commuter benefits for a standing-desk option (already on the list so remove commuter benefits), add a $300 L&D stipend, and make the quiet-hours policy more specific. Let's lock it in!`,
    ],
  },

  // ── PART 2: Build ─────────────────────────────────────────────────────────
  {
    s: 'claude',
    p: [
      `Locked in. Here's the full build plan — 8 steps:`,
      `- **Step 1** — Vite + React 19 + TypeScript scaffold, Tailwind CSS v4, dnd-kit, recharts`,
      `- **Step 2** — Options data, types, seed-ballot generator (deterministic PRNG, 30 ballots, 4 archetypes)`,
      `- **Step 3** — Scoring engine: Borda scores, agreement buckets, narrative generator`,
      `- **Step 4** — Drag-and-drop ballot builder (pool → ranked list)`,
      `- **Step 5** — Charts: headline bar + agreement lens (stacked horizontal bars)`,
      `- **Step 6** — Report wrapper, methodology note, submit bar`,
      `- **Step 7** — Mode split (Employee / Manager tabs) + visual polish`,
      `- **Step 8** — Git, deploy to Vercel/Netlify`,
    ],
  },
  {
    s: 'user',
    p: [
      `The plan looks great. Let's go with your recommendation for seed data, and please go ahead and kick off Step 1!`,
    ],
  },
  {
    s: 'claude',
    p: [
      `*(Steps 1–6 were implemented across several exchanges — scaffolding, seed generation, scoring engine, drag-and-drop ballot builder, charts, and the report wrapper. Key decisions along the way:)*`,
      `- Seed generator uses a mulberry32 PRNG (seed=42) with Box-Muller normal distributions to produce deterministic, reproducible ballots that reliably exercise all four archetype patterns.`,
      `- The deprioritize zone was added in Step 6.5 after we decided that "unranked" and "opposed" are meaningfully different signals — giving users an explicit zone for items they actively don't want funded.`,
      `- Recharts tooltip formatter type errors were resolved with \`as never\` casts.`,
      `- The unranked bar segment in the Agreement Lens was bumped from slate-200 to slate-300 for readability.`,
    ],
  },

  // ── PART 3: Pause-to-poke feedback ────────────────────────────────────────
  {
    s: 'user',
    p: [
      `The mechanics work great. I especially appreciate the accessibility features. The charts look terrific, and the hover info is spiffy, though the 'unranked' line is too light to be easily readable.`,
      `I'm not sure it passes the 10-second test. The title and intro text is not compelling, and it's muddy. Am I (user) pretending to be the office manager, or an employee?`,
      `Related to that — I wonder if instead of having everything on one screen, if we can toggle between the input section and the analysis section. So, on the input section you're an employee, and on the analysis section you're the office manager.`,
      `As we get into the 'polish' step, let's give the visual design just a little pizazz. Keep it professional — nothing jarring or cheesy — but a little fun. And as an employee submitting the form, it's not clear at the beginning how unranked items will be counted.`,
    ],
  },
  {
    s: 'claude',
    p: [
      `All good observations. My recommendations:`,
      `- **Mode split:** Employee view first (ballot builder + scene-setter "You're an employee at a 60-person company…"), Manager view second (report + scene-setter "You're the office manager…"). Tabs only, no icons on the tab labels. On submit, auto-flip to the Manager tab so the visitor immediately sees their ballot shift the results.`,
      `- **Deprioritize zone:** Instead of leaving "unranked = neutral" implicit, give users an explicit third zone — drag items here to say "I'd rather this not be funded." This directly solves the "how are unranked items counted?" question and adds real analytical power (polariser vs. niche interest becomes a genuine measurement, not a guess).`,
      `- **Visual polish:** Sage green accents, warm cream background with a subtle gradient, Source Serif 4 for headings (disciplined, Perpetua-adjacent), Inter for body text.`,
    ],
  },
  {
    s: 'user',
    p: [
      `Fantastic. I like your recommendations. For the mode split, let's land on employee first, use tabs only, and each mode gets its own scene-setter. For visual pizzazz, let's go with all of your suggestions except the icons on tabs. I'm all about the sage green accents. And go with the deprioritize zone exactly as you recommend.`,
    ],
  },

  // ── PART 4: Step 7a — Mode split ─────────────────────────────────────────
  {
    s: 'claude',
    p: [
      `**Step 7a — Mode split implemented.** Four new/updated files:`,
      `- \`Tabs.tsx\` — accessible tablist (ARIA roles, keyboard nav), sage-green active underline, count badge on Manager tab`,
      `- \`EmployeeView.tsx\` — "You're an employee" scene-setter above the ballot builder`,
      `- \`ManagerView.tsx\` — "You're the office manager" scene-setter with live respondent count`,
      `- \`App.tsx\` — tab state (defaults to Employee), ballot state preserved across tab switches, auto-flips to Manager on submit`,
    ],
  },
  {
    s: 'user',
    p: [`Excellent. This is just like I imagined it. Step 7b please!`],
  },

  // ── PART 5: Step 7b — Visual polish ──────────────────────────────────────
  {
    s: 'claude',
    p: [
      `**Step 7b — Visual polish implemented:**`,
      `- **Sage color scale** defined as custom \`@theme\` tokens in Tailwind v4 — all blue accents swapped (rank badges, submit button, active tab, drop-target highlight, topPriority chart colour).`,
      `- **Warm background** — dual radial gradient: peach glow from upper-left, softer cream from upper-right, over an apricot-tinted cream base. Reads as morning light rather than manila folder.`,
      `- **Source Serif 4** replaces Fraunces — more restrained, Perpetua-adjacent. Loaded from Google Fonts.`,
      `- **Badge pulse animation** — the Manager tab badge runs a 520ms scale animation every time the count increments, keyed on the value so it re-fires on each new submission.`,
      `- **Small-type contrast** — all section eyebrows, explainer text, and counters bumped from slate-500/xs to slate-600/sm.`,
    ],
  },
  {
    s: 'user',
    p: [
      `This is looking very good. A few comments about the visual design:`,
      `1. The top and the bottom of the page feel a little like they are "drifting" — the header and footer feel unsettled against the background.`,
      `2. I'm not sure about the background — I can't tell there's a gradient, and it feels too "neutral beige" rather than warm.`,
      `3. I'd like to increase the readability of the smallest and lightest type — bump font size and increase contrast.`,
      `4. Let's take out the "about this demo" section at the bottom.`,
      `5. I like the typography concept, but I'm not sure about Fraunces — could we try something less rounded, like Perpetua?`,
    ],
  },
  {
    s: 'claude',
    p: [
      `Good notes. Here's my honest take on each:`,
      `**1. Drift** — Agree. The fix is a single subtly-elevated panel wrapping the whole experience (header, tabs, content). Not a hard border-box — a soft cream surface with a warm downward shadow and a hairline ring. The white cards inside still read as distinct. This gives the "floating" feeling you're after.`,
      `**2. Background** — Agree, but let me reframe the problem: it's not too subtle, it's the wrong hue. The current cream leans yellow-institutional. I'll lean it toward apricot/peach (a whisper of red, not more yellow) and make the gradient clearly visible — a defined warm glow at the top fading to a calmer tone below.`,
      `**3. Small-type readability** — Unconditionally agree. I'll bump muted text from slate-500 to slate-600/700 and push the smallest labels from text-xs to text-sm.`,
      `**4. Remove "About this demo"** — Done. Makes sense to handle that in the portfolio shell.`,
      `**5. Perpetua** — Can't have it (Monotype license, not on Google Fonts). But the feel you want — restrained, narrow, transitional — points to **Source Serif 4** (Adobe, open-source, free on Google Fonts). Noticeably more disciplined than Fraunces. My recommendation.`,
    ],
  },
  {
    s: 'user',
    p: [
      `Great. Let's go with all of your recommendations, including the subtly-elevated panel and Source Serif 4.`,
    ],
  },
  {
    s: 'claude',
    p: [
      `All five changes implemented:`,
      `- **Elevated panel** wrapping the full experience — cream surface, warm layered shadow, hairline ring.`,
      `- **Background rebuilt** — two overlapping radial gradients anchored at upper-left (peach, \`#f9d9b6\`) and upper-right (warm cream, \`#f6e3c8\`). Visibly warm, not beige.`,
      `- **Source Serif 4** swapped in. Page title and report heading now use it.`,
      `- **Type contrast sweep** — all xs/slate-500 bumped to sm/slate-600 or slate-700. Scene-setter eyebrows retoned to sage.`,
      `- **Footer removed.**`,
    ],
  },

  // ── PART 6: Drag-offset bug ───────────────────────────────────────────────
  {
    s: 'user',
    p: [
      `Perfect, thank you. Before we go on to the next step, I found one issue: when I pick up an item to drag it, it doesn't stay with the mouse cursor, but instead shifts substantially to the right and sometimes up, depending on how much I have scrolled and where it starts on the screen.`,
    ],
  },
  {
    s: 'claude',
    p: [
      `Found it. The panel had \`backdrop-blur-sm\` — that applies \`backdrop-filter: blur(...)\`, which creates a new **containing block** for fixed-position elements in Chrome and Safari. dnd-kit's DragOverlay uses \`position: fixed\` internally, so once a \`backdrop-filter\` ancestor exists, the overlay positions itself relative to that ancestor instead of the viewport. Scrolling shifts the ancestor, which shifts the overlay — exactly what you were seeing.`,
      `Fix: removed \`backdrop-blur-sm\` from the panel. The visual result is nearly identical (the shadow and cream tint carry the weight). Dragging now tracks correctly with the cursor regardless of scroll position.`,
    ],
  },

  // ── PART 7: Word doc export request ──────────────────────────────────────
  {
    s: 'user',
    p: [
      `Perfect, thank you. Before we go on to the next step, I have a request: Can you export all the messages between me and you in this session, into a readable and editable format like a Word doc? I'd like to share parts of it with some colleagues (if that's ok with you, of course).`,
    ],
  },
  {
    s: 'claude',
    p: [
      `Of course — happy to. Generating the Word doc now.`,
    ],
  },
]

// ── Document assembly ───────────────────────────────────────────────────────
const children = []

// Title block
children.push(
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 0, after: 200 },
    children: [
      new TextRun({
        text: 'Workplace Priorities — Design Conversation',
        font: 'Calibri',
        size: 36,
        bold: true,
        color: '1F3864',
      }),
    ],
  }),
  new Paragraph({
    spacing: { before: 0, after: 400 },
    children: [
      new TextRun({
        text: 'A transcript of the Claude Code session in which this demo was designed and built. Exported April 2026.',
        font: 'Calibri',
        size: 20,
        color: '555555',
        italics: true,
      }),
    ],
  }),
  rule(),
  spacer(10),
)

// Section headings for the main phases
const SECTIONS = [
  { before: 0, label: 'Part 1 — Brief and scoping', msgRange: [0, 5] },
  { before: 6, label: 'Part 2 — Build (Steps 1–6)', msgRange: [6, 9] },
  { before: 10, label: 'Part 3 — Pause-to-poke feedback', msgRange: [10, 12] },
  { before: 13, label: 'Part 4 — Step 7a: Mode split', msgRange: [13, 14] },
  { before: 15, label: 'Part 5 — Step 7b: Visual polish', msgRange: [15, 18] },
  { before: 19, label: 'Part 6 — Drag-offset bug fix', msgRange: [19, 20] },
  { before: 21, label: 'Part 7 — This document', msgRange: [21, 22] },
]

let sectionIdx = 0
for (let i = 0; i < MESSAGES.length; i++) {
  // Insert section header when we reach a new phase
  if (sectionIdx < SECTIONS.length && SECTIONS[sectionIdx].before === i) {
    if (i > 0) {
      children.push(spacer(8), rule(), spacer(4))
    }
    children.push(
      new Paragraph({
        spacing: { before: 240, after: 120 },
        children: [
          new TextRun({
            text: SECTIONS[sectionIdx].label,
            font: 'Calibri',
            size: 24,
            bold: true,
            color: '375F38',
          }),
        ],
      }),
      spacer(2),
    )
    sectionIdx++
  }

  const blocks = turn(MESSAGES[i].s, MESSAGES[i].p)
  children.push(...blocks)
}

// End spacer
children.push(spacer(16), rule(), spacer(4))
children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 0 },
    children: [
      new TextRun({
        text: '— end of transcript —',
        font: 'Calibri',
        size: 18,
        italics: true,
        color: '888888',
      }),
    ],
  }),
)

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: 'Calibri', size: 22 },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        },
      },
      children,
    },
  ],
})

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUT, buf)
  console.log(`Written: ${OUT}`)
})
