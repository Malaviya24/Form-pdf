export type PageRuleInfo = {
  orientation: 'portrait' | 'landscape';
  margin: string;
};

export type ParsedPageConfig = {
  defaultRule: PageRuleInfo;
  namedRules: Record<string, PageRuleInfo>;
  classToPageName: Record<string, string>;
  breakClasses: Set<string>;
  breakAfterClasses: Set<string>;
};

export function parseTemplatePageRules(templateHtml: string): ParsedPageConfig {
  const defaultRule: PageRuleInfo = { orientation: 'portrait', margin: '16mm 18mm' };
  const namedRules: Record<string, PageRuleInfo> = {};
  const classToPageName: Record<string, string> = {};
  const breakClasses = new Set<string>(['new-page']);
  const breakAfterClasses = new Set<string>();

  const styleMatches = [...String(templateHtml || '').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)];
  const cssText = styleMatches.map((m) => m[1]).join('\n');

  // Parse @page blocks
  const atPageRegex = /@page(?:\s+([a-zA-Z0-9_-]+))?\s*\{([^}]*)\}/gi;
  let m: RegExpExecArray | null;
  while ((m = atPageRegex.exec(cssText)) !== null) {
    const pageName = (m[1] || '').trim();
    const body = m[2] || '';
    const isLand = /\blandscape\b/i.test(body);
    const marginMatch = body.match(/margin\s*:\s*([^;]+)/i);
    const margin = marginMatch ? marginMatch[1].trim() : defaultRule.margin;
    const rule: PageRuleInfo = {
      orientation: isLand ? 'landscape' : 'portrait',
      margin,
    };
    if (!pageName) {
      defaultRule.orientation = rule.orientation;
      defaultRule.margin = rule.margin;
    } else {
      namedRules[pageName] = rule;
    }
  }

  // Parse class blocks for `page: <name>` and `break-before: page` / `page-break-before: always`
  const classRegex = /\.([a-zA-Z0-9_-]+)\s*\{([^}]*)\}/gi;
  while ((m = classRegex.exec(cssText)) !== null) {
    const cls = m[1].trim();
    const body = m[2] || '';
    const pageMatch = body.match(/\bpage\s*:\s*([a-zA-Z0-9_-]+)/i);
    if (pageMatch) {
      classToPageName[cls] = pageMatch[1].trim();
    }
    if (/break-before\s*:\s*(page|always)|page-break-before\s*:\s*always/i.test(body)) {
      breakClasses.add(cls);
    }
    if (/break-after\s*:\s*(page|always)|page-break-after\s*:\s*always/i.test(body)) {
      breakAfterClasses.add(cls);
    }
  }

  return { defaultRule, namedRules, classToPageName, breakClasses, breakAfterClasses };
}

export type SheetDescriptor = {
  pageNumber: number;
  orientation: 'portrait' | 'landscape';
  margin: string;
  nodes: Node[];
  wrapperClasses: string[];
};

function getElementPageName(el: Element, cfg: ParsedPageConfig): string | null {
  for (const cls of Array.from(el.classList)) {
    if (cfg.classToPageName[cls]) return cfg.classToPageName[cls];
  }
  return null;
}

function isBreakElement(el: Element, cfg: ParsedPageConfig): boolean {
  for (const cls of Array.from(el.classList)) {
    if (cfg.breakClasses.has(cls)) return true;
  }
  const styleAttr = el.getAttribute('style') || '';
  return /break-before\s*:\s*(page|always)|page-break-before\s*:\s*always/i.test(styleAttr);
}

function isBreakAfterElement(el: Element, cfg: ParsedPageConfig): boolean {
  for (const cls of Array.from(el.classList)) {
    if (cfg.breakAfterClasses.has(cls)) return true;
  }
  const styleAttr = el.getAttribute('style') || '';
  return /break-after\s*:\s*(page|always)|page-break-after\s*:\s*always/i.test(styleAttr);
}

function hasDescendantBreak(el: Element, cfg: ParsedPageConfig): boolean {
  for (const child of Array.from(el.children)) {
    if (isBreakElement(child, cfg) || isBreakAfterElement(child, cfg) || hasDescendantBreak(child, cfg)) {
      return true;
    }
  }
  return false;
}

function hasVisibleContent(nodes: Node[]): boolean {
  return nodes.some((n) => {
    if (n.nodeType === 3) return Boolean(n.textContent?.trim());
    if (n.nodeType === 1) {
      const el = n as Element;
      return Boolean(el.tagName !== 'STYLE' && (el.innerHTML.trim() || el.textContent?.trim()));
    }
    return false;
  });
}

export function buildPaginatedSheetsInDocument(doc: Document, templateHtml: string): {
  styleHtml: string;
  sheets: {
    pageNumber: number;
    orientation: 'portrait' | 'landscape';
    margin: string;
    html: string;
  }[];
} {
  const cfg = parseTemplatePageRules(templateHtml);
  const scratch = doc.createElement('div');
  scratch.innerHTML = templateHtml;

  const styles = Array.from(scratch.querySelectorAll('style'));
  const styleHtml = styles
    .map((s) => {
      // Strip @page rules from preview stylesheet so sheet containers handle dimensions cleanly
      const cleaned = (s.textContent || '').replace(/@page(?:\s+[a-zA-Z0-9_-]+)?\s*\{[^}]*\}/gi, '');
      return `<style>${cleaned}</style>`;
    })
    .join('\n');
  styles.forEach((s) => s.remove());

  const sheets: SheetDescriptor[] = [];
  let currentNodes: Node[] = [];
  let currentPageName: string | null = null;
  let currentWrappers: string[] = [];

  const resolveRule = (pageName: string | null): PageRuleInfo => {
    if (pageName && cfg.namedRules[pageName]) return cfg.namedRules[pageName];
    const firstNamed = Object.values(cfg.namedRules)[0];
    if (!pageName && firstNamed && firstNamed.orientation === 'portrait' && Object.keys(cfg.namedRules).length === 1) {
      return firstNamed;
    }
    return cfg.defaultRule;
  };

  const flushSheet = () => {
    if (!hasVisibleContent(currentNodes)) {
      currentNodes = [];
      return;
    }
    const rule = resolveRule(currentPageName);
    sheets.push({
      pageNumber: sheets.length + 1,
      orientation: rule.orientation,
      margin: rule.margin,
      nodes: currentNodes,
      wrapperClasses: [...currentWrappers],
    });
    currentNodes = [];
  };

  const walk = (parent: Node, inheritedWrappers: string[], inheritedPageName: string | null) => {
    for (const child of Array.from(parent.childNodes)) {
      if (child.nodeType === 3) {
        if (child.textContent?.trim()) {
          if (currentNodes.length === 0) {
            currentWrappers = [...inheritedWrappers];
            currentPageName = inheritedPageName;
          }
          currentNodes.push(child);
        }
        continue;
      }
      if (child.nodeType !== 1) continue;

      const el = child as Element;
      const elPageName = getElementPageName(el, cfg) ?? inheritedPageName;
      const isBreak = isBreakElement(el, cfg);
      const switchesPage = Boolean(
        currentNodes.length > 0 &&
          elPageName &&
          currentPageName &&
          elPageName !== currentPageName,
      );

      if (isBreak || switchesPage) {
        flushSheet();
      }

      const descendantHasBreak = hasDescendantBreak(el, cfg);
      if (!isBreak && descendantHasBreak) {
        const nextWrappers = el.className ? [...inheritedWrappers, el.className] : [...inheritedWrappers];
        walk(el, nextWrappers, elPageName);
        continue;
      }

      if (isBreak && el.children.length === 0 && !el.textContent?.trim()) {
        // Pure spacer break div (<div class="new-page"></div>)
        currentPageName = elPageName;
        currentWrappers = [...inheritedWrappers];
        continue;
      }

      const clone = el.cloneNode(true) as Element;
      if (isBreak) {
        for (const cls of cfg.breakClasses) {
          clone.classList.remove(cls);
        }
      }
      if (currentNodes.length === 0) {
        currentPageName = elPageName;
        currentWrappers = [...inheritedWrappers];
      }
      currentNodes.push(clone);
      if (isBreakAfterElement(el, cfg)) {
        flushSheet();
      }
    }
  };

  walk(scratch, [], null);
  flushSheet();

  const serialized = sheets.map((s) => {
    const tmp = doc.createElement('div');
    let target: Element = tmp;
    for (const cls of s.wrapperClasses) {
      const wrap = doc.createElement('div');
      wrap.className = cls;
      target.appendChild(wrap);
      target = wrap;
    }
    for (const node of s.nodes) {
      target.appendChild(node.cloneNode(true));
    }
    return {
      pageNumber: s.pageNumber,
      orientation: s.orientation,
      margin: s.margin,
      html: tmp.innerHTML,
    };
  });

  return { styleHtml, sheets: serialized };
}
