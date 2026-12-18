let ctx: CanvasRenderingContext2D | null = null;

/**
 * Vertical ink metrics of `text` as rendered in `el` (same font, size and line-height), in px.
 * - `inkBelowBox`: how far the glyphs reach below the bottom of the line box (negative = they stop above it).
 * - `extraDescent`: how much deeper the text reaches below the baseline than a flat-bottomed capital ("H"),
 *   i.e. the size of real descenders such as a cedilla, a Q tail or the legs of Cyrillic Д.
 * Returns null when the browser can't report font metrics.
 */
export function inkMetrics(el: HTMLElement, text: string) {
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return null;
  const cs = getComputedStyle(el);
  const fontSize = parseFloat(cs.fontSize);
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
  const upper = cs.textTransform === "uppercase" ? text.toLocaleUpperCase(el.closest("[lang]")?.getAttribute("lang") || undefined) : text;
  const m = ctx.measureText(upper);
  if (!m.fontBoundingBoxAscent && !m.fontBoundingBoxDescent) return null;
  const lineHeight = cs.lineHeight === "normal" ? fontSize * 1.2 : parseFloat(cs.lineHeight);
  // The line box is centred on the font's content area, so its bottom sits this far below the baseline.
  const boxBelowBaseline = (lineHeight - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxDescent;
  return {
    fontSize,
    inkBelowBox: m.actualBoundingBoxDescent - boxBelowBaseline,
    extraDescent: m.actualBoundingBoxDescent - ctx.measureText("H").actualBoundingBoxDescent,
  };
}
