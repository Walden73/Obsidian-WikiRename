import { Plugin, Menu, Editor, MarkdownView, MarkdownFileInfo, App, Modal, Setting } from 'obsidian';

interface WikiRenameSettings {
  removeFirstCapital: boolean;
}

const DEFAULT_SETTINGS: WikiRenameSettings = {
  removeFirstCapital: true
};

// Lien trouvé sous le curseur : wikilink [[cible|alias]] ou lien Markdown [texte](adresse)
interface FoundLink {
  kind: 'wiki' | 'markdown';
  start: number;
  end: number;
  linkContent: string; // wiki : contenu entre [[ ]] ; markdown : texte entre [ ]
  url: string; // markdown uniquement : contenu entre ( )
}

export default class WikiRenamePlugin extends Plugin {
  settings!: WikiRenameSettings;

  async onload() {
    await this.loadSettings();

    this.registerEvent(
      this.app.workspace.on('editor-menu', (menu, editor, view) => {
        this.addWikiRenameMenu(menu, editor);
      })
    );

    this.addCommand({
      id: 'remove-first-capital',
      name: 'Ôter la majuscule du premier mot dans le wikilink',
      editorCallback: (editor: Editor, ctx: MarkdownView | MarkdownFileInfo) => {
        this.removeFirstCapital(editor);
      },
      hotkeys: [
        {
          modifiers: ['Mod', 'Shift'],
          key: 'R'
        }
      ]
    });

    this.addCommand({
      id: 'free-rename',
      name: 'Renommage libre du wikilink',
      editorCallback: (editor: Editor, ctx: MarkdownView | MarkdownFileInfo) => {
        this.freeRename(editor);
      },
      hotkeys: [
        {
          modifiers: ['Mod', 'Shift'],
          key: 'T'
        }
      ]
    });
  }

  addWikiRenameMenu(menu: Menu, editor: Editor) {
    const link = this.getCurrentLink(editor);
    if (!link) return;

    menu.addItem((item: any) => {
      item
        .setTitle('WikiRename')
        .setIcon('edit');

      // setSubmenu() retourne un Menu sur lequel on enchaîne les addItem
      const subMenu = item.setSubmenu();

      subMenu.addItem((subItem: any) => {
        subItem
          .setTitle('Ôter la majuscule du premier mot')
          .onClick(() => {
            this.removeFirstCapital(editor, link);
          });
      });

      subMenu.addItem((subItem: any) => {
        subItem
          .setTitle('Renommage libre')
          .onClick(() => {
            this.freeRename(editor, link);
          });
      });
    });
  }

  removeFirstCapital(editor: Editor, link?: FoundLink | null) {
    link = link ?? this.getCurrentLink(editor);
    if (!link) return;

    let newContent: string;

    if (link.kind === 'markdown') {
      const text = link.linkContent;
      const lowercased = text.charAt(0).toLowerCase() + text.slice(1);
      newContent = `[${lowercased}](${link.url})`;
    } else {
      const parts = link.linkContent.split('|');
      const linkTarget = parts[0] ? parts[0].trim() : '';

      const lowercased = linkTarget.charAt(0).toLowerCase() + linkTarget.slice(1);

      newContent = `[[${lowercased}|${lowercased}]]`;
    }

    editor.replaceRange(
      newContent,
      { line: editor.getCursor().line, ch: link.start },
      { line: editor.getCursor().line, ch: link.end }
    );
  }

  async freeRename(editor: Editor, link?: FoundLink | null) {
    link = link ?? this.getCurrentLink(editor);
    if (!link) return;

    let newContent: string;

    if (link.kind === 'markdown') {
      const newName = await this.promptForNewName(link.linkContent);
      if (!newName) return;

      newContent = `[${newName}](${link.url})`;
    } else {
      const parts = link.linkContent.split('|');
      const currentName = parts.length > 1 && parts[1] ? parts[1].trim() : (parts[0] ? parts[0].trim() : '');

      const newName = await this.promptForNewName(currentName);
      if (!newName) return;

      const fileName = parts[0] ? parts[0].trim().split('/').pop()?.replace(/\.md$/, '') || parts[0].trim() : '';

      newContent = `[[${fileName}|${newName}]]`;
    }

    editor.replaceRange(
      newContent,
      { line: editor.getCursor().line, ch: link.start },
      { line: editor.getCursor().line, ch: link.end }
    );
  }

  getCurrentLink(editor: Editor): FoundLink | null {
    const cursor = editor.getCursor();
    const line = editor.getLine(cursor.line);

    const wikiLinkRegex = /\[\[(.+?)\]\]/g;
    let match;
    while ((match = wikiLinkRegex.exec(line)) !== null) {
      const start = match.index;
      const end = start + match[0].length;

      if (cursor.ch >= start && cursor.ch <= end) {
        return { kind: 'wiki', start, end, linkContent: match[1] || '', url: '' };
      }
    }

    // Le « ! » éventuel d'une image reste hors de la zone remplacée
    const markdownLinkRegex = /\[([^\[\]]*)\]\(([^()]*)\)/g;
    while ((match = markdownLinkRegex.exec(line)) !== null) {
      const start = match.index;
      const end = start + match[0].length;

      if (cursor.ch >= start && cursor.ch <= end) {
        return { kind: 'markdown', start, end, linkContent: match[1] || '', url: match[2] || '' };
      }
    }

    return null;
  }

  promptForNewName(currentName: string): Promise<string | null> {
    return new Promise((resolve) => {
      const modal = new RenameModal(this.app, currentName, (value) => {
        resolve(value);
      });
      modal.open();
    });
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}

class RenameModal extends Modal {
  result: string | null = null;
  onSubmit: (result: string) => void;
  currentValue: string;

  constructor(app: App, currentValue: string, onSubmit: (result: string) => void) {
    super(app);
    this.currentValue = currentValue;
    this.onSubmit = onSubmit;
  }

  onOpen() {
    const { contentEl } = this;

    contentEl.createEl('h2', { text: 'Renommage libre du wikilink' });

    const input = contentEl.createEl('input', {
      type: 'text',
      value: this.currentValue
    });

    input.style.width = '100%';
    input.style.marginBottom = '1em';
    input.focus();

    new Setting(contentEl)
      .addButton((btn) =>
        btn
          .setButtonText('OK')
          .setCta()
          .onClick(() => {
            this.result = input.value;
            this.close();
          })
      )
      .addButton((btn) =>
        btn.setButtonText('Annuler').onClick(() => {
          this.result = null;
          this.close();
        })
      );

    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.result = input.value;
        this.close();
      }
    });
  }

  onClose() {
    const { contentEl } = this;
    contentEl.empty();
    if (this.result !== null) {
      this.onSubmit(this.result);
    }
  }
}