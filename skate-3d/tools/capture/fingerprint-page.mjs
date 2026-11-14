// Runs inside the game page: computed style, own text and user-facing attributes of every element.
export function collectFingerprint() {
  const ATTRIBUTES = [
    "hidden",
    "disabled",
    "aria-label",
    "aria-pressed",
    "aria-expanded",
    "aria-valuenow",
    "aria-valuetext",
    "title",
    "placeholder",
    "href",
    "data-mode",
    "data-deck",
    "data-action",
    "data-phase",
  ];
  const pathOf = (element) => {
    const parts = [];
    for (
      let node = element;
      node && node.nodeType === 1;
      node = node.parentElement
    ) {
      const index = node.parentElement
        ? [...node.parentElement.children].indexOf(node)
        : 0;
      parts.unshift(
        `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}:${index}`,
      );
    }
    return parts.join(">");
  };
  const styleOf = (element, pseudo) => {
    const style = getComputedStyle(element, pseudo);
    const values = {};
    for (let index = 0; index < style.length; index++)
      values[style[index]] = style.getPropertyValue(style[index]);
    return values;
  };
  const elements = [
    document.documentElement,
    ...document.documentElement.querySelectorAll("*"),
  ].filter(
    (element) =>
      !["SCRIPT", "STYLE", "LINK", "META", "TITLE", "HEAD"].includes(
        element.tagName,
      ) && !element.closest("head"),
  );
  return elements.map((element) => {
    const ownText = [...element.childNodes]
      .filter((node) => node.nodeType === 3)
      .map((node) => node.textContent)
      .join("|");
    const attributes = Object.fromEntries(
      ATTRIBUTES.filter((name) => element.hasAttribute(name)).map((name) => [
        name,
        element.getAttribute(name),
      ]),
    );
    const before = getComputedStyle(element, "::before").content;
    const after = getComputedStyle(element, "::after").content;
    return {
      path: pathOf(element),
      className: element.getAttribute("class") || "",
      text: ownText,
      attributes,
      style: styleOf(element),
      pseudo:
        before === "none" && after === "none"
          ? null
          : {
              before: styleOf(element, "::before"),
              after: styleOf(element, "::after"),
            },
      box: (({ x, y, width, height }) => ({ x, y, width, height }))(
        element.getBoundingClientRect(),
      ),
    };
  });
}
