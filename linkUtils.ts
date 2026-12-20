// Lien trouvé sous le curseur : wikilink [[cible|alias]] ou lien Markdown [texte](adresse)
export interface FoundLink {
  kind: 'wiki' | 'markdown';
  start: number;
  end: number;
  linkContent: string; // wiki : contenu entre [[ ]] ; markdown : texte entre [ ]
  url: string; // markdown uniquement : contenu entre ( )
}

export function findLinkAtPosition(line: string, cursorCh: number): FoundLink | null {
  const wikiLinkRegex = /\[\[(.+?)\]\]/g;
  let match;
  while ((match = wikiLinkRegex.exec(line)) !== null) {
    const start = match.index;
    const end = start + match[0].length;

    if (cursorCh >= start && cursorCh <= end) {
      return { kind: 'wiki', start, end, linkContent: match[1] || '', url: '' };
    }
  }

  // Le « ! » éventuel d'une image reste hors de la zone remplacée
  const markdownLinkRegex = /\[([^\[\]]*)\]\(([^()]*)\)/g;
  while ((match = markdownLinkRegex.exec(line)) !== null) {
    const start = match.index;
    const end = start + match[0].length;

    if (cursorCh >= start && cursorCh <= end) {
      return { kind: 'markdown', start, end, linkContent: match[1] || '', url: match[2] || '' };
    }
  }

  return null;
}

export function formatRemoveFirstCapital(link: FoundLink): string {
  if (link.kind === 'markdown') {
    const text = link.linkContent;
    const lowercased = text.charAt(0).toLowerCase() + text.slice(1);
    return `[${lowercased}](${link.url})`;
  }

  const parts = link.linkContent.split('|');
  const linkTarget = parts[0] ? parts[0].trim() : '';
  const lowercased = linkTarget.charAt(0).toLowerCase() + linkTarget.slice(1);
  return `[[${lowercased}|${lowercased}]]`;
}

export function getDisplayNameForRename(link: FoundLink): string {
  if (link.kind === 'markdown') {
    return link.linkContent;
  }

  const parts = link.linkContent.split('|');
  return parts.length > 1 && parts[1]
    ? parts[1].trim()
    : (parts[0] ? parts[0].trim() : '');
}

export function formatFreeRename(link: FoundLink, newName: string): string {
  if (link.kind === 'markdown') {
    return `[${newName}](${link.url})`;
  }

  const parts = link.linkContent.split('|');
  const fileName = parts[0]
    ? parts[0].trim().split('/').pop()?.replace(/\.md$/, '') || parts[0].trim()
    : '';
  return `[[${fileName}|${newName}]]`;
}
