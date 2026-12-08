import React, { useMemo } from 'react';

interface Props {
  text: string;
  className?: string;
}

const UNICODE_SUPERSCRIPT_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁺': '+',
  '⁻': '−',
  'ⁿ': 'n',
  'ˣ': 'x',
};

const UNICODE_SUBSCRIPT_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

function findMatchingParen(str: string, openIdx: number, openChar: string, closeChar: string): number {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === openChar) depth++;
    else if (str[i] === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Normalizes mixed LaTeX (`$...$`, `\sqrt{...}`, `\log`, `\circ`, `{,}`, `\vec{a}`, etc.)
 * and Unicode superscripts/subscripts into clean inline tokens understood by renderMathSegment.
 */
function normalizeMathInput(input: string): string {
  let out = input;

  // 1. Normalize LaTeX fraction aliases before touching braces
  out = out.replace(/\\(?:d|t|c)?frac\{/g, '\\frac{');

  // 2. Strip LaTeX math mode delimiters ($...$, $$...$$, \(...\), \[...\])
  out = out.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
  out = out.replace(/\$([^$]+?)\$/g, '$1');
  out = out.replace(/\\\(([\s\S]*?)\\\)/g, '$1');
  out = out.replace(/\\\[([\s\S]*?)\\\]/g, '$1');

  // 3. Russian decimal comma in braces {,} and thin spaces
  out = out.replace(/\{,\}/g, ',');
  out = out.replace(/\\[,;:!]\s*/g, ' ');
  out = out.replace(/\\quad\b/g, '  ');

  // 4. Sizing delimiters \left / \right
  out = out.replace(/\\left\s*([(\[|])/g, '$1');
  out = out.replace(/\\right\s*([)\]|])/g, '$1');
  out = out.replace(/\\(?:left|right)\./g, '');

  // 5. \sqrt[n]{expr} and \sqrt{expr} -> ⁿ√(expr) / √(expr)
  let guard = 0;
  while (out.includes('\\sqrt') && guard++ < 32) {
    const idx = out.indexOf('\\sqrt');
    let pos = idx + 5;
    let degreePrefix = '';
    if (out[pos] === '[') {
      const closeBr = findMatchingParen(out, pos, '[', ']');
      if (closeBr !== -1) {
        const deg = out.slice(pos + 1, closeBr).trim();
        degreePrefix = deg === '3' ? '³' : deg === '4' ? '⁴' : `^{${deg}}`;
        pos = closeBr + 1;
      }
    }
    while (out[pos] === ' ') pos++;
    if (out[pos] === '{') {
      const closeCurly = findMatchingParen(out, pos, '{', '}');
      if (closeCurly !== -1) {
        const inner = out.slice(pos + 1, closeCurly);
        out = `${out.slice(0, idx)}${degreePrefix}√(${inner})${out.slice(closeCurly + 1)}`;
        continue;
      }
    }
    out = `${out.slice(0, idx)}${degreePrefix}√${out.slice(pos)}`;
  }

  // 6. Named math functions & operators
  out = out.replace(/\\(arcsin|arccos|arctg|arcctg|log|lg|ln|sin|cos|tg|ctg|lim|max|min)\b/g, '$1');
  out = out.replace(/\^\s*\{\s*\\circ\s*\}/g, '°');
  out = out.replace(/\^\s*\\circ\b/g, '°');
  out = out.replace(/\\circ\b/g, '°');
  out = out.replace(/\\degree\b/g, '°');
  out = out.replace(/\\cdot\b/g, '·');
  out = out.replace(/\\times\b/g, '×');
  out = out.replace(/\\div\b/g, ':');
  out = out.replace(/\\pm\b/g, '±');
  out = out.replace(/\\leq?\b/g, '≤');
  out = out.replace(/\\geq?\b/g, '≥');
  out = out.replace(/\\neq?\b/g, '≠');
  out = out.replace(/\\approx\b/g, '≈');
  out = out.replace(/\\infty\b/g, '∞');
  out = out.replace(/\\pi\b/g, 'π');
  out = out.replace(/\\alpha\b/g, 'α');
  out = out.replace(/\\beta\b/g, 'β');
  out = out.replace(/\\gamma\b/g, 'γ');
  out = out.replace(/\\Delta\b/g, 'Δ');
  out = out.replace(/\\Sigma\b/g, '∑');
  out = out.replace(/\\Phi\b/g, 'Φ');
  out = out.replace(/\\phi\b/g, 'φ');
  out = out.replace(/\\Rightarrow\b/g, '⇒');
  out = out.replace(/\\rightarrow\b/g, '→');
  out = out.replace(/\\to\b/g, '→');

  // 7. Tidy spacing around binary · when chained without spaces (e.g. \vec{a}·\vec{b})
  out = out.replace(/([a-zA-Z0-9)])·([\\a-zA-Z0-9(])/g, '$1 · $2');
  // Tidy sin^2 25° -> add clean space if needed, keep sin^2 intact

  // 8. Replace runs of Unicode superscripts with ^{run}
  out = out.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣ]+/g, (m) => {
    const mapped = m
      .split('')
      .map((c) => UNICODE_SUPERSCRIPT_MAP[c] ?? c)
      .join('');
    return `^{${mapped}}`;
  });

  // 9. Replace runs of Unicode subscripts with _{run}
  out = out.replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (m) => {
    const mapped = m
      .split('')
      .map((c) => UNICODE_SUBSCRIPT_MAP[c] ?? c)
      .join('');
    return `_{${mapped}}`;
  });

  return out;
}

function isMathTerm(term: string): boolean {
  const t = term.trim();
  if (!t) return false;
  // Never turn Russian words/units like "км/ч", "м/с", "деталей/ч" into stacked fractions
  if (/[а-яёА-ЯЁ]{2,}/.test(t)) return false;
  return /[0-9a-zA-Zππαβγ()√]/.test(t);
}

// Parse a single operand boundary to the left of '/'
function extractLeftOperand(str: string, slashIdx: number): { start: number; text: string } | null {
  let i = slashIdx - 1;
  while (i >= 0 && str[i] === ' ') i--;
  if (i < 0) return null;

  const end = i + 1;

  // Parenthesized numerator e.g. (a + b) or (5^12 · 5^-5)
  if (str[i] === ')') {
    let depth = 0;
    while (i >= 0) {
      if (str[i] === ')') depth++;
      else if (str[i] === '(') {
        depth--;
        if (depth === 0) {
          // Include preceding function name like sin, cos, tg, log_{...}
          let fnStart = i;
          while (fnStart > 0 && /[a-zA-Z0-9_{}^·*]/.test(str[fnStart - 1])) {
            fnStart--;
          }
          const candidate = str.slice(fnStart, end);
          return isMathTerm(candidate) ? { start: fnStart, text: candidate } : null;
        }
      }
      i--;
    }
    return null;
  }

  // Otherwise scan continuous math token (numbers, vars, exponents, subscripts, ·)
  while (
    i >= 0 &&
    /[0-9a-zA-Z.,ππαβγ°^_{}−\-√]/.test(str[i])
  ) {
    if ((str[i] === '-' || str[i] === '−') && i > 0 && str[i - 1] === ' ') {
      i++;
      break;
    }
    i--;
  }
  const start = i + 1;
  const candidate = str.slice(start, end);
  if (!candidate || !isMathTerm(candidate)) return null;
  return { start, text: candidate };
}

// Parse a single operand boundary to the right of '/'
function extractRightOperand(str: string, slashIdx: number): { end: number; text: string } | null {
  let i = slashIdx + 1;
  while (i < str.length && str[i] === ' ') i++;
  if (i >= str.length) return null;

  const start = i;

  if (str[i] === '(') {
    const closeIdx = findMatchingParen(str, i, '(', ')');
    if (closeIdx !== -1) {
      let end = closeIdx + 1;
      if (str[end] === '^') {
        if (str[end + 1] === '{') {
          const c = findMatchingParen(str, end + 1, '{', '}');
          if (c !== -1) end = c + 1;
        } else if (str[end + 1] === '(') {
          const c = findMatchingParen(str, end + 1, '(', ')');
          if (c !== -1) end = c + 1;
        } else {
          let k = end + 1;
          while (k < str.length && /[0-9a-zA-Z−\-]/.test(str[k])) k++;
          end = k;
        }
      }
      const candidate = str.slice(start, end);
      return isMathTerm(candidate) ? { end, text: candidate } : null;
    }
  }

  if (/^(?:sin|cos|tg|ctg|lg|ln|log|√)/.test(str.slice(i))) {
    let k = i;
    while (k < str.length && /[a-zA-Z0-9_{}^√]/.test(str[k])) k++;
    if (str[k] === '(') {
      const closeIdx = findMatchingParen(str, k, '(', ')');
      if (closeIdx !== -1) {
        const candidate = str.slice(start, closeIdx + 1);
        return isMathTerm(candidate) ? { end: closeIdx + 1, text: candidate } : null;
      }
    }
  }

  let k = i;
  if (str[k] === '-' || str[k] === '−') k++;
  while (k < str.length && /[0-9a-zA-Z.,ππαβγ°^_{}]/.test(str[k])) {
    k++;
  }
  const candidate = str.slice(start, k);
  if (!candidate || !isMathTerm(candidate)) return null;
  return { end: k, text: candidate };
}

function stripOuterParens(s: string): string {
  const t = s.trim();
  if (t.startsWith('(') && t.endsWith(')')) {
    const closeIdx = findMatchingParen(t, 0, '(', ')');
    if (closeIdx === t.length - 1) {
      return t.slice(1, -1);
    }
  }
  return t;
}

function renderInlineMath(expr: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let textBuf = '';
  let keyCounter = 0;

  const flushText = () => {
    if (textBuf) {
      nodes.push(<React.Fragment key={`${keyPrefix}-t-${keyCounter++}`}>{textBuf}</React.Fragment>);
      textBuf = '';
    }
  };

  while (i < expr.length) {
    const ch = expr[i];

    // 1. \frac{num}{den}
    if (expr.startsWith('\\frac{', i)) {
      const numClose = findMatchingParen(expr, i + 5, '{', '}');
      if (numClose !== -1 && expr[numClose + 1] === '{') {
        const denClose = findMatchingParen(expr, numClose + 1, '{', '}');
        if (denClose !== -1) {
          flushText();
          const num = expr.slice(i + 6, numClose);
          const den = expr.slice(numClose + 2, denClose);
          nodes.push(
            <span
              key={`${keyPrefix}-frac-${keyCounter++}`}
              className="inline-flex flex-col items-center justify-center align-middle mx-1 leading-[1.08] text-[0.86em] font-semibold"
            >
              <span className="px-1 border-b border-current pb-[1px]">
                {renderMathSegment(num, `${keyPrefix}-fn-${keyCounter}`)}
              </span>
              <span className="px-1 pt-[1px]">
                {renderMathSegment(den, `${keyPrefix}-fd-${keyCounter}`)}
              </span>
            </span>
          );
          i = denClose + 1;
          continue;
        }
      }
    }

    // 2. \vec{a} vector arrow
    if (expr.startsWith('\\vec{', i)) {
      const vecClose = findMatchingParen(expr, i + 4, '{', '}');
      if (vecClose !== -1) {
        flushText();
        const inner = expr.slice(i + 5, vecClose);
        nodes.push(
          <span
            key={`${keyPrefix}-vec-${keyCounter++}`}
            className="relative inline-block mx-[1px] font-semibold"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[0.42em] left-1/2 -translate-x-1/2 text-[0.65em] leading-none"
            >
              →
            </span>
            <span>{inner}</span>
          </span>
        );
        i = vecClose + 1;
        continue;
      }
    }

    // 3. Square root with overline: √(...) or √number
    if (ch === '√') {
      if (expr[i + 1] === '(') {
        const closeIdx = findMatchingParen(expr, i + 1, '(', ')');
        if (closeIdx !== -1) {
          flushText();
          const inner = expr.slice(i + 2, closeIdx);
          nodes.push(
            <span
              key={`${keyPrefix}-sqrt-${keyCounter++}`}
              className="inline-flex items-baseline whitespace-nowrap"
            >
              <span className="mr-[1px]">√</span>
              <span className="border-t border-current px-0.5 leading-[1.15] pt-[1px]">
                {renderMathSegment(inner, `${keyPrefix}-sq-${keyCounter}`)}
              </span>
            </span>
          );
          i = closeIdx + 1;
          continue;
        }
      } else {
        const rest = expr.slice(i + 1);
        const m = rest.match(/^([0-9]+(?:[.,][0-9]+)?|[a-zA-Z])/);
        if (m) {
          flushText();
          nodes.push(
            <span
              key={`${keyPrefix}-sqrt-${keyCounter++}`}
              className="inline-flex items-baseline whitespace-nowrap"
            >
              <span className="mr-[1px]">√</span>
              <span className="border-t border-current px-0.5 leading-[1.15] pt-[1px]">
                {m[1]}
              </span>
            </span>
          );
          i += 1 + m[1].length;
          continue;
        }
      }
    }

    // 4. Superscript: ^{...}, ^(...), or ^token
    if (ch === '^') {
      if (expr[i + 1] === '{') {
        const closeIdx = findMatchingParen(expr, i + 1, '{', '}');
        if (closeIdx !== -1) {
          flushText();
          const sup = expr.slice(i + 2, closeIdx);
          nodes.push(
            <sup
              key={`${keyPrefix}-sup-${keyCounter++}`}
              className="text-[0.72em] font-semibold leading-none ml-[0.5px]"
            >
              {renderMathSegment(sup, `${keyPrefix}-sp-${keyCounter}`)}
            </sup>
          );
          i = closeIdx + 1;
          continue;
        }
      } else if (expr[i + 1] === '(') {
        const closeIdx = findMatchingParen(expr, i + 1, '(', ')');
        if (closeIdx !== -1) {
          flushText();
          const sup = expr.slice(i + 2, closeIdx);
          nodes.push(
            <sup
              key={`${keyPrefix}-sup-${keyCounter++}`}
              className="text-[0.72em] font-semibold leading-none ml-[0.5px]"
            >
              {renderMathSegment(sup, `${keyPrefix}-sp-${keyCounter}`)}
            </sup>
          );
          i = closeIdx + 1;
          continue;
        }
      } else {
        const rest = expr.slice(i + 1);
        const m = rest.match(/^([−\-]?[0-9]+|[a-zA-Z])/);
        if (m) {
          flushText();
          nodes.push(
            <sup
              key={`${keyPrefix}-sup-${keyCounter++}`}
              className="text-[0.72em] font-semibold leading-none ml-[0.5px]"
            >
              {m[1]}
            </sup>
          );
          i += 1 + m[1].length;
          continue;
        }
      }
    }

    // 5. Subscript: _{...} or _token
    if (ch === '_') {
      if (expr[i + 1] === '{') {
        const closeIdx = findMatchingParen(expr, i + 1, '{', '}');
        if (closeIdx !== -1) {
          flushText();
          const sub = expr.slice(i + 2, closeIdx);
          nodes.push(
            <sub
              key={`${keyPrefix}-sub-${keyCounter++}`}
              className="text-[0.72em] font-semibold leading-none"
            >
              {renderMathSegment(sub, `${keyPrefix}-sb-${keyCounter}`)}
            </sub>
          );
          i = closeIdx + 1;
          continue;
        }
      } else {
        const rest = expr.slice(i + 1);
        const m = rest.match(/^([0-9]+(?:[.,][0-9]+)?|[a-zA-Z])/);
        if (m) {
          flushText();
          nodes.push(
            <sub
              key={`${keyPrefix}-sub-${keyCounter++}`}
              className="text-[0.72em] font-semibold leading-none"
            >
              {m[1]}
            </sub>
          );
          i += 1 + m[1].length;
          continue;
        }
      }
    }

    textBuf += ch;
    i++;
  }

  flushText();
  return nodes;
}

function renderMathSegment(segment: string, keyPrefix: string): React.ReactNode[] {
  const results: React.ReactNode[] = [];
  let cursor = 0;
  let chunkIdx = 0;

  while (cursor < segment.length) {
    const slashIdx = segment.indexOf('/', cursor);
    if (slashIdx === -1) {
      results.push(...renderInlineMath(segment.slice(cursor), `${keyPrefix}-c${chunkIdx++}`));
      break;
    }

    // Avoid splitting inside ^(...) or ^{...}
    let insideExponent = false;
    let depth = 0;
    for (let k = slashIdx - 1; k >= cursor; k--) {
      const c = segment[k];
      if (c === ')' || c === '}') depth++;
      else if (c === '(' || c === '{') {
        if (depth === 0) {
          if (k > 0 && segment[k - 1] === '^') {
            insideExponent = true;
          }
          break;
        }
        depth--;
      }
    }

    if (!insideExponent) {
      const left = extractLeftOperand(segment, slashIdx);
      const right = extractRightOperand(segment, slashIdx);

      if (left && right && left.start >= cursor) {
        if (left.start > cursor) {
          results.push(
            ...renderInlineMath(segment.slice(cursor, left.start), `${keyPrefix}-pre${chunkIdx++}`)
          );
        }

        const numText = stripOuterParens(left.text);
        const denText = stripOuterParens(right.text);

        results.push(
          <span
            key={`${keyPrefix}-sf-${chunkIdx++}`}
            className="inline-flex flex-col items-center justify-center align-middle mx-1 leading-[1.08] text-[0.86em] font-semibold"
          >
            <span className="px-1 border-b border-current pb-[1px]">
              {renderInlineMath(numText, `${keyPrefix}-sn-${chunkIdx}`)}
            </span>
            <span className="px-1 pt-[1px]">
              {renderInlineMath(denText, `${keyPrefix}-sd-${chunkIdx}`)}
            </span>
          </span>
        );

        cursor = right.end;
        continue;
      }
    }

    results.push(...renderInlineMath(segment.slice(cursor, slashIdx + 1), `${keyPrefix}-lit${chunkIdx++}`));
    cursor = slashIdx + 1;
  }

  return results;
}

export const MathText: React.FC<Props> = React.memo(({ text, className = '' }) => {
  const rendered = useMemo(() => {
    const normalized = normalizeMathInput(text);
    return renderMathSegment(normalized, 'mt');
  }, [text]);

  return <span className={className}>{rendered}</span>;
});
