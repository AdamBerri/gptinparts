# Index v2

## Product Thesis

Index should stop behaving like a spatial chat client and become a spatial learning notebook.

The core unit is not a transcript. The core unit is a knowledge object:

- a question
- an answer
- a source
- a concept
- a summary
- a quiz or exercise

The product should help someone learn a topic from first principles by letting them:

1. ask one clear question
2. attach source material like PDFs
3. receive a structured answer
4. split that answer into concepts
5. go deeper on any concept without losing the main thread
6. carry selected context forward intentionally
7. compress, summarize, and review what they learned

## Core Decisions

### 1. Default to question/answer nodes, not chat bubbles

Each node should have one primary job. A node should not try to be a full conversation window.

- `Question`: one prompt or investigation
- `Answer`: a structured response to a question
- `Source`: a PDF, note, excerpt, or webpage
- `Concept`: a distilled idea extracted from an answer
- `Summary`: what the user now knows
- `Quiz`: a checkpoint for recall and understanding

Transcript history can still exist, but it should live in a side inspector or activity panel rather than inside the canvas object by default.

### 2. Make context transfer explicit

Context should not be hidden in a large inherited string.

Users should see a context backpack attached to each node. It contains:

- pinned excerpts from source documents
- selected answer blocks
- user notes
- prior summaries
- selected parent questions

When creating a child node, the user should choose which items move forward. The default can be smart, but the system must show what is being carried.

### 3. Treat PDFs as first-class sources

PDFs are not attachments to a message. They are source objects that can be cited, excerpted, and linked into multiple branches.

Each PDF should become:

- one `Source` node on the canvas
- one outline view in the inspector
- many selectable snippets or page references

### 4. Structured answers over scrolling chat

Long answers should render as article-like blocks with sections, not as a single overflowing message bubble.

Each answer node should support:

- section headings
- collapsible subsections
- citations to attached sources
- `Focus`, `Deepen`, `Summarize`, and `Quiz me` actions per section

### 5. Calm notebook visual language

The experience should feel closer to a quiet notebook than a multiplayer whiteboard.

- warm paper background
- low-contrast chrome
- one accent color for active focus
- one secondary accent for sources
- restrained motion
- deliberate typography

## Primary User Flow

### Entry

The user should land on a centered composer, not an empty infinite canvas.

The entry state should present:

- `Ask a question`
- `Add PDF`
- `Paste notes`

Below that, show 3 example prompts:

- `Explain transformers from first principles`
- `Help me understand this paper`
- `Teach me this topic and quiz me as we go`

### Flow A: Ask a question

1. User enters a question.
2. System creates a `Question` node at the center.
3. System generates a paired `Answer` node to the right or below.
4. Answer is structured into sections such as:
   - direct answer
   - core concepts
   - example
   - common confusion
   - next questions
5. User can turn any section into a new `Concept`, `Deep Dive`, or `Quiz` node.

### Flow B: Add a PDF

1. User drops a PDF into the entry composer or onto the canvas.
2. System creates a `Source` node with file title, page count, and outline.
3. System extracts:
   - document metadata
   - section headings
   - page thumbnails or page markers
   - selectable text snippets
4. User asks a question linked to the source.
5. The answer cites snippets and pages from that source.
6. The user can pin specific excerpts into the context backpack for future branches.

### Flow C: Go deeper

1. User selects a concept block inside an answer.
2. Floating actions appear:
   - `Explain from first principles`
   - `Give example`
   - `Compare`
   - `Challenge me`
   - `Turn into note`
3. The next node inherits only the selected context chips by default.
4. The original answer remains intact and uncluttered.

## Information Architecture

### Canvas

The canvas is a spatial overview, not the only place to read.

- Canvas is for arranging and connecting ideas.
- Inspector is for detailed reading and editing.
- Outline rail is for navigating the active cluster.

Recommended layout:

- center: canvas
- left rail: graph outline and search
- right inspector: selected node detail, citations, transcript, and context backpack

### Node Shapes

Use card families with consistent internal layouts:

- `Question`: compact header and one prompt block
- `Answer`: title, summary line, structured sections
- `Source`: thumbnail, metadata, outline, page refs
- `Concept`: distilled definition with tags
- `Summary`: short, editable notebook card
- `Quiz`: prompt, reveal answer, confidence rating

### Connections

Reduce the number of semantic edge types. Three is enough:

- `answers`: question -> answer
- `derived_from`: answer/source -> concept/summary/quiz
- `uses_context`: source/summary/concept -> question/answer

This is clearer than having checkpoint, continue, and branch all at once.

## Context System

### Context Backpack

Every node owns an explicit list of context items.

Context item types:

- source excerpt
- page range
- answer section
- concept note
- user note
- summary card

Each item shows:

- label
- origin node
- token or size estimate
- include/exclude toggle

### Context Transfer Rules

When a new node is created:

- inherit pinned items from the parent by default
- suggest relevant sibling items
- never silently include the full ancestor transcript
- show the resulting context before generation

### Why this is better

This solves the current v1 problem where branches look separate in the UI but still drag hidden conversational baggage through the parent chain.

## Long Answer Handling

### Node sizing

Nodes should auto-grow only within a bounded range:

- compact height: 220 px
- comfortable height: 360 px
- max inline height: 520 px

After the max inline height, the node should switch to a stable reading layout:

- show the first sections inline
- show a sticky `Open in inspector` affordance
- allow `Compact`, `Fit`, and `Split` actions

### Split action

`Split` should convert a long answer into:

- one summary block in the current answer node
- several derived `Concept` nodes for each major section

This prevents giant walls of text from dominating the graph.

## PDF Model

### Source Pipeline

For each uploaded PDF:

1. ingest file
2. extract text by page
3. detect headings or sections
4. create chunked excerpts
5. store page anchors for citation
6. generate a source summary

### PDF interactions

Users should be able to:

- ask about the whole document
- ask about selected pages
- highlight and pin excerpts
- compare two excerpts
- create question nodes from a highlighted passage

### Minimum PDF UI

Inside the inspector for a source node:

- title and metadata
- pages rail
- extracted outline
- snippet list
- `Ask about this` action on any excerpt

## Visual System

### Tone

The visual target is a zen notebook, not a loud diagram tool.

### Style rules

- Background: warm neutral, subtle paper texture or faint grid
- Cards: off-white with soft shadows, no heavy borders
- Accents:
  - ink: focus and primary actions
  - moss or sage: sources and citations
  - amber: warnings or low-confidence output
- Typography:
  - one serif or humanist face for reading
  - one clean sans for UI chrome
- Density:
  - fewer persistent controls
  - more hover and focus-revealed actions

### Motion

Keep only a few motions:

- node spawn fade and rise
- smooth camera focus
- subtle connector draw on creation
- inspector slide/fade

Avoid:

- scaling tooltips with zoom
- animating every hover target
- crossfades on large text blocks

## Technical Architecture

### Keep React, but narrow its job

There is no product reason to leave React yet. The current mess is mostly about architecture.

Recommended split:

- React: app shell, inspector, menus, data flow, keyboard handling
- Canvas engine: world transforms, hit testing, viewport logic
- Store: graph state, selection, undo/redo, derived selectors

### Rendering rules

- apply pan/zoom to one world layer
- do not scale text and controls inside cards
- virtualize or cull off-screen nodes
- cache graph indices instead of repeated `find()` and `filter()` calls
- keep edge rendering separate from node rendering

### Data model rule

Use graph entities plus explicit references. Do not rely on `parentId` alone to infer all context.

### Suggested stack

- React for shell
- Zustand or Redux Toolkit for state
- React Flow only if heavily customized, otherwise a custom scene layer
- tldraw-style patterns for camera and selection logic

## MVP Scope

### Must ship

- entry composer
- question and answer nodes
- source nodes for PDFs
- explicit context backpack
- inspector-based reading for long answers
- derived concept nodes
- search and outline

### Can wait

- multiplayer
- freeform whiteboard annotations
- advanced node styling
- timeline playback
- rich collaboration cursors

## Success Metrics

Track product outcomes, not just activity:

- time to first useful answer
- number of deep-dive nodes per session
- percent of new nodes created from explicit context chips
- reduction in abandoned long threads
- percentage of users who return to prior learning maps
- quiz performance after a deep-dive session

## First Build Plan

### Milestone 1: Single-thread notebook

- entry composer
- question -> answer pair
- inspector for long answers
- structured answer sections

### Milestone 2: Explicit context

- source nodes
- excerpt pinning
- context backpack
- child node creation from selected sections

### Milestone 3: Spatial learning graph

- movable nodes
- stable edge model
- minimap
- search and outline

### Milestone 4: Review and recall

- summary nodes
- quiz nodes
- session recap

## Product Principle

If a feature makes the graph more expressive but the learning path less clear, remove it.

The product should optimize for depth, continuity, and calm comprehension.
