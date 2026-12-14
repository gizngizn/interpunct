/**
 * Syntax highlighting: greys, with green for strings and amber for other literals.
 *
 * Highlighting happens at build time. The two themes tell Shiki which role each
 * token plays; `tokenClasses` then replaces its inline colours with one of five
 * classes (.t-ink, .t-body, .t-muted, .t-string, .t-literal), coloured in
 * src/styles/tokens.css. Change colours there; the values here only need to be
 * different from each other.
 */
type Theme = {
  name: string;
  type: "light" | "dark";
  colors: Record<string, string>;
  tokenColors: { scope: string[]; settings: { foreground?: string; fontStyle?: string } }[];
};

function theme(
  name: string,
  type: "light" | "dark",
  c: { bg: string; ink: string; body: string; muted: string; string: string; literal: string },
): Theme {
  return {
    name,
    type,
    colors: { "editor.background": c.bg, "editor.foreground": c.body },
    tokenColors: [
      {
        scope: ["comment", "punctuation.definition.comment"],
        settings: { foreground: c.muted, fontStyle: "italic" },
      },
      {
        scope: [
          "keyword",
          "storage",
          "storage.type",
          "storage.modifier",
          "keyword.control",
          "keyword.operator.new",
        ],
        settings: { foreground: c.ink },
      },
      {
        scope: [
          "entity.name.function",
          "support.function",
          "entity.name.tag",
          "entity.name.type",
          "support.type",
        ],
        settings: { foreground: c.ink },
      },
      {
        scope: ["string", "string.quoted", "string.template", "markup.inline.raw"],
        settings: { foreground: c.string },
      },
      {
        scope: [
          "constant.numeric",
          "constant.language",
          "constant.character",
          "constant.other",
          "support.constant",
          "variable.language",
        ],
        settings: { foreground: c.literal },
      },
      {
        scope: ["punctuation", "meta.brace", "keyword.operator"],
        settings: { foreground: c.muted },
      },
      {
        scope: [
          "entity.other.attribute-name",
          "support.type.property-name",
          "meta.object-literal.key",
        ],
        settings: { foreground: c.body },
      },
      { scope: ["markup.heading"], settings: { foreground: c.ink, fontStyle: "bold" } },
      { scope: ["markup.inserted"], settings: { foreground: c.string } },
      { scope: ["markup.deleted"], settings: { foreground: c.literal } },
    ],
  };
}

const lightColours = {
  bg: "#f4f4f4",
  ink: "#171717",
  body: "#383838",
  muted: "#666666",
  string: "#147a3a",
  literal: "#9c4808",
};

export const codeLight = theme("interpunct-light", "light", lightColours);

export const codeDark = theme("interpunct-dark", "dark", {
  bg: "#131313",
  ink: "#ededed",
  body: "#c4c4c4",
  muted: "#8f8f8f",
  string: "#4ade80",
  literal: "#fabf24",
});

const roles: Record<string, string> = Object.fromEntries(
  (["ink", "body", "muted", "string", "literal"] as const).map((role) => [
    lightColours[role].toLowerCase(),
    `t-${role}`,
  ]),
);

type HastElement = { properties: Record<string, unknown> };

/** Shiki transformer: inline token styles → role classes (see above). */
export const tokenClasses = {
  name: "token-classes",
  pre(node: HastElement) {
    delete node.properties.style;
  },
  span(node: HastElement) {
    const style = String(node.properties.style ?? "");
    const light = /--shiki-light:(#[0-9a-f]{6})/i.exec(style)?.[1]?.toLowerCase();
    const role = light && roles[light];
    if (!role) return;
    node.properties.class = /font-style:italic/.test(style) ? `${role} t-italic` : role;
    delete node.properties.style;
  },
};
