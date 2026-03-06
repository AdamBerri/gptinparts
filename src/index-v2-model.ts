export type EntityId = string;

export type NodeKind =
  | "question"
  | "answer"
  | "source"
  | "concept"
  | "summary"
  | "quiz";

export type EdgeKind = "answers" | "derived_from" | "uses_context";

export type ContextItemKind =
  | "source_excerpt"
  | "page_range"
  | "answer_section"
  | "concept_note"
  | "summary_card"
  | "user_note";

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface ContextItemRef {
  id: EntityId;
  kind: ContextItemKind;
  originNodeId: EntityId;
  label: string;
  preview: string;
  estimatedTokens: number;
  pinned: boolean;
}

export interface NodeViewState {
  position: Point;
  size: Size;
  compact: boolean;
  selectedSectionId?: EntityId;
}

export interface BaseNode {
  id: EntityId;
  kind: NodeKind;
  title: string;
  createdAt: string;
  updatedAt: string;
  view: NodeViewState;
  contextItems: ContextItemRef[];
}

export interface QuestionNode extends BaseNode {
  kind: "question";
  prompt: string;
  sourceNodeIds: EntityId[];
}

export interface AnswerSection {
  id: EntityId;
  heading: string;
  body: string;
  citationIds: EntityId[];
}

export interface AnswerNode extends BaseNode {
  kind: "answer";
  questionNodeId: EntityId;
  summary: string;
  sections: AnswerSection[];
  confidence?: "low" | "medium" | "high";
}

export interface SourceExcerpt {
  id: EntityId;
  pageStart: number;
  pageEnd: number;
  text: string;
}

export interface SourceNode extends BaseNode {
  kind: "source";
  fileName: string;
  mimeType: string;
  pageCount: number;
  outline: string[];
  excerpts: SourceExcerpt[];
}

export interface ConceptNode extends BaseNode {
  kind: "concept";
  definition: string;
  tags: string[];
}

export interface SummaryNode extends BaseNode {
  kind: "summary";
  body: string;
}

export interface QuizNode extends BaseNode {
  kind: "quiz";
  prompt: string;
  answer: string;
  revealed: boolean;
  confidenceRating?: 1 | 2 | 3 | 4 | 5;
}

export type GraphNode =
  | QuestionNode
  | AnswerNode
  | SourceNode
  | ConceptNode
  | SummaryNode
  | QuizNode;

export interface GraphEdge {
  id: EntityId;
  kind: EdgeKind;
  from: EntityId;
  to: EntityId;
}

export interface LearningGraph {
  nodes: Record<EntityId, GraphNode>;
  edges: Record<EntityId, GraphEdge>;
}

export interface CreateChildNodeOptions {
  title: string;
  position: Point;
  inheritedContextIds?: EntityId[];
}

export const DEFAULT_NODE_SIZE: Size = {
  width: 360,
  height: 240,
};

export function createQuestionNode(
  id: EntityId,
  prompt: string,
  position: Point,
): QuestionNode {
  const now = new Date().toISOString();

  return {
    id,
    kind: "question",
    title: prompt.slice(0, 60) || "Untitled question",
    createdAt: now,
    updatedAt: now,
    prompt,
    sourceNodeIds: [],
    contextItems: [],
    view: {
      position,
      size: DEFAULT_NODE_SIZE,
      compact: false,
    },
  };
}

export function createAnswerNode(
  id: EntityId,
  questionNodeId: EntityId,
  title: string,
  position: Point,
  contextItems: ContextItemRef[],
): AnswerNode {
  const now = new Date().toISOString();

  return {
    id,
    kind: "answer",
    title,
    createdAt: now,
    updatedAt: now,
    questionNodeId,
    summary: "",
    sections: [],
    contextItems,
    view: {
      position,
      size: {
        width: 420,
        height: 300,
      },
      compact: false,
    },
  };
}

export function collectPinnedContext(node: GraphNode): ContextItemRef[] {
  return node.contextItems.filter((item) => item.pinned);
}

export function estimateAnswerPresentation(sectionCount: number): "compact" | "fit" | "split" {
  if (sectionCount <= 3) return "compact";
  if (sectionCount <= 6) return "fit";
  return "split";
}
