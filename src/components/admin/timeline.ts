import { Node, mergeAttributes } from "@tiptap/core";

/** Linha do tempo: <div data-timeline> com marcos <div data-timeline-item> (título + texto). */
export const Timeline = Node.create({
  name: "timeline",
  group: "block",
  content: "timelineItem+",
  defining: true,
  parseHTML: () => [{ tag: "div[data-timeline]" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-timeline": "1" }), 0],
});

export const TimelineItem = Node.create({
  name: "timelineItem",
  content: "heading block*",
  defining: true,
  parseHTML: () => [{ tag: "div[data-timeline-item]" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-timeline-item": "1" }), 0],
});

const newItem = (year: string, title: string) => ({
  type: "timelineItem",
  content: [
    { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: `${year} | ${title}` }] },
    { type: "paragraph", content: [{ type: "text", text: "Escreva aqui o que aconteceu." }] },
  ],
});

/** Insere um marco: dentro de uma linha do tempo, logo depois do marco atual; fora dela, cria uma nova. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function insertMilestone(editor: any, year: string, title: string) {
  const { $from } = editor.state.selection;
  for (let d = $from.depth; d > 0; d--) {
    if ($from.node(d).type.name === "timelineItem") {
      return editor.chain().focus().insertContentAt($from.after(d), newItem(year, title)).run();
    }
  }
  return editor.chain().focus().insertContent({ type: "timeline", content: [newItem(year, title)] }).run();
}
