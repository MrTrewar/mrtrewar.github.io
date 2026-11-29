// Tiny element builder for the view templates: el("p", { id: "x", class: "y" }, child, …).
// Text comes in through data-i18n attributes (ui/i18n.mjs fills them after the build), so the
// templates hold structure only. `true` sets an empty attribute, false/null leaves it out.
const SVG = "http://www.w3.org/2000/svg";

function assign(node, props) {
  for (const [name, value] of Object.entries(props)) {
    if (value === false || value === null || value === undefined) continue;
    if (name === "class") node.setAttribute("class", value);
    else node.setAttribute(name, value === true ? "" : String(value));
  }
  return node;
}

export function el(tag, props = {}, ...children) {
  const node = assign(document.createElement(tag), props);
  node.append(
    ...children.flat().filter((child) => child !== null && child !== false),
  );
  return node;
}

export function svg(tag, props = {}, ...children) {
  const node = assign(document.createElementNS(SVG, tag), props);
  node.append(...children);
  return node;
}

// Text that only exists in the markup (symbols such as arrows), never words.
export const symbol = (text) => document.createTextNode(text);
