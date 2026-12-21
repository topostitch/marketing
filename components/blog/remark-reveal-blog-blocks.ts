import type { Root } from "mdast";

const blockKinds: Record<string, string> = {
  blockquote: "card",
  code: "card",
  heading: "heading",
  list: "copy",
  paragraph: "copy",
  thematicBreak: "copy",
};

type FlowElement = {
  type: "mdxJsxFlowElement";
  name: string | null;
  attributes: unknown[];
};

/** Reveal top-level reading blocks, never inline text or nested list items. */
export default function remarkRevealBlogBlocks() {
  return (tree: Root) => {
    for (const node of tree.children) {
      if ((node.type as string) === "mdxJsxFlowElement") {
        const element = node as unknown as FlowElement;
        if (element.name === "figure") {
          element.attributes.push({
            type: "mdxJsxAttribute",
            name: "data-content-reveal",
            value: "image",
          });
        }
        continue;
      }
      const kind = blockKinds[node.type];
      if (!kind) continue;
      const data = node.data ?? (node.data = {});
      data.hProperties = { ...data.hProperties, "data-content-reveal": kind };
    }
  };
}
