import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createJiti } from 'jiti';

const jiti = createJiti(import.meta.url);
const {
  findLinkAtPosition,
  formatRemoveFirstCapital,
  getDisplayNameForRename,
  formatFreeRename
} = await jiti.import('../linkUtils.ts');

test('détecte un wikilink simple sous le curseur', () => {
  const line = 'Voir [[Ma Note]] ici.';
  const link = findLinkAtPosition(line, 7);
  assert.deepEqual(link, {
    kind: 'wiki',
    start: 5,
    end: 16,
    linkContent: 'Ma Note',
    url: ''
  });
});

test('détecte un wikilink avec alias et retourne null hors du lien', () => {
  const line = 'Avant [[Dossier/Note.md|Mon alias]] après';
  assert.equal(findLinkAtPosition(line, 2), null);
  assert.equal(findLinkAtPosition(line, 40), null);

  const link = findLinkAtPosition(line, 12);
  assert.equal(link?.kind, 'wiki');
  assert.equal(link?.linkContent, 'Dossier/Note.md|Mon alias');
});

test('détecte un lien Markdown et laisse le ! d’une image hors de la zone remplacée', () => {
  const line = 'Image ![Mon Image](https://exemple.fr/a.png)';
  const link = findLinkAtPosition(line, 10);
  assert.deepEqual(link, {
    kind: 'markdown',
    start: 7,
    end: 44,
    linkContent: 'Mon Image',
    url: 'https://exemple.fr/a.png'
  });
});

test('ôte la majuscule du premier mot sur un wikilink', () => {
  const simple = findLinkAtPosition('[[Pomme Rouge]]', 3);
  assert.equal(formatRemoveFirstCapital(simple), '[[pomme Rouge|pomme Rouge]]');

  const withAlias = findLinkAtPosition('[[Pomme Rouge|Fruit]]', 3);
  assert.equal(formatRemoveFirstCapital(withAlias), '[[pomme Rouge|pomme Rouge]]');

  const accented = findLinkAtPosition('[[École primaire]]', 3);
  assert.equal(formatRemoveFirstCapital(accented), '[[école primaire|école primaire]]');
});

test('ôte la majuscule du premier mot sur un lien Markdown sans toucher à l’URL', () => {
  const link = findLinkAtPosition('[Mon Site Web](https://Example.com/Page)', 2);
  assert.equal(formatRemoveFirstCapital(link), '[mon Site Web](https://Example.com/Page)');
});

test('récupère le texte affiché par défaut pour le renommage libre', () => {
  const wikiSimple = findLinkAtPosition('[[Ma Note]]', 3);
  assert.equal(getDisplayNameForRename(wikiSimple), 'Ma Note');

  const wikiAlias = findLinkAtPosition('[[Dossier/Note.md|Alias visible]]', 3);
  assert.equal(getDisplayNameForRename(wikiAlias), 'Alias visible');

  const md = findLinkAtPosition('[Texte affiché](https://example.com)', 2);
  assert.equal(getDisplayNameForRename(md), 'Texte affiché');
});

test('formate un renommage libre pour wikilink et lien Markdown', () => {
  const wiki = findLinkAtPosition('[[Dossier/Ma Note.md|Ancien]]', 3);
  assert.equal(formatFreeRename(wiki, 'Nouveau nom'), '[[Ma Note|Nouveau nom]]');

  const md = findLinkAtPosition('[Ancien](https://example.com)', 2);
  assert.equal(formatFreeRename(md, 'Nouveau'), '[Nouveau](https://example.com)');
});
