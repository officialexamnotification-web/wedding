import type { CardTemplate } from '../types/editor';

function cleanTemplateText(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line
      .replace(/[\t\u00a0 ]+/g, ' ')
      .replace(/\s+([,.;!?])/g, '$1')
      .replace(/\s*\|\s*/g, ' · ')
      .trim())
    .join('\n')
    .trim();
}

/** Cleans bundled and saved homepage template copy without changing its meaning. */
export function applyTemplatePresentation(template: CardTemplate): CardTemplate {
  return {
    ...template,
    pages: template.pages.map((page) => ({
      ...page,
      elements: page.elements.map((element) => {
        if (element.type !== 'text') return element;
        return {
          ...element,
          text: cleanTemplateText(element.text),
        };
      }),
    })),
  };
}

type TextMeasure = (text: string, font: string) => number;

export interface FittedTextLayout {
  fontSize: number;
  lines: string[];
}

/** Wraps and gently shrinks text to stay inside its designed card text box. */
export function fitTextToBox(
  text: string,
  fontFamily: string,
  fontWeight: string,
  fontStyle: string,
  fontSize: number,
  width: number,
  height: number,
  lineHeight: number,
  letterSpacing: number,
  measureText: TextMeasure,
): FittedTextLayout {
  const startingSize = Math.max(6, fontSize || 16);
  const maxWidth = Math.max(1, width);
  const maxHeight = Math.max(1, height);
  const sourceLines = (text || '').split('\n');

  for (let size = startingSize; size >= 6; size -= 0.5) {
    const font = `${fontStyle === 'italic' ? 'italic ' : ''}${fontWeight || '500'} ${size}px ${fontFamily || 'serif'}`;
    const lines: string[] = [];
    let widest = 0;

    for (const sourceLine of sourceLines) {
      const words = sourceLine.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        lines.push('');
        continue;
      }

      let line = '';
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        const candidateWidth = measureText(candidate, font) + Math.max(0, candidate.length - 1) * letterSpacing;
        if (!line || candidateWidth <= maxWidth) {
          line = candidate;
        } else {
          const lineWidth = measureText(line, font) + Math.max(0, line.length - 1) * letterSpacing;
          widest = Math.max(widest, lineWidth);
          lines.push(line);
          line = word;
        }
      }
      if (line) {
        const lineWidth = measureText(line, font) + Math.max(0, line.length - 1) * letterSpacing;
        widest = Math.max(widest, lineWidth);
        lines.push(line);
      }
    }

    const renderedLineCount = Math.max(1, lines.length);
    const renderedHeight = renderedLineCount * size * (lineHeight || 1.2);
    if (widest <= maxWidth && renderedHeight <= maxHeight) return { fontSize: size, lines };
  }

  return { fontSize: 6, lines: sourceLines };
}
