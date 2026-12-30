<img src="https://raw.githubusercontent.com/Walden73/Obsidian-WikiRename/HEAD/.github/readme/icon.png" width="112" alt="WikiRename">

# WikiRename (plugin Obsidian)

Plugin gratuit et open source pour **Obsidian** permettant de renommer rapidement les wikilinks (`[[cible|alias]]`) et les liens Markdown (`[texte](adresse)`) directement depuis l'éditeur.

Compatible ordinateur et mobile.

![WikiRename – démo](https://raw.githubusercontent.com/Walden73/Obsidian-WikiRename/HEAD/.github/readme/demo.gif)

## Fonctionnalités

Placez le curseur sur un wikilink ou un lien Markdown, puis faites un **clic droit → WikiRename** ou utilisez les raccourcis clavier :

- **Ôter la majuscule du premier mot** (`Mod + Shift + R`)
  - Sur un wikilink `[[Pomme Rouge]]` ou `[[Pomme Rouge|Fruit]]` → `[[pomme Rouge|pomme Rouge]]`
  - Sur un lien Markdown `[Mon Site](https://exemple.fr)` → `[mon Site](https://exemple.fr)`
- **Renommage libre** (`Mod + Shift + T`)
  - Ouvre une fenêtre de saisie pré-remplie avec le texte affiché actuel et met à jour l'alias (wikilink) ou le texte du lien (Markdown).
  - Pour une image Markdown `![Texte](url)`, le `!` reste intact.

## Installation manuelle

1. Créez un dossier `wiki-rename` dans `<votre-coffre>/.obsidian/plugins/`.
2. Copiez-y les fichiers `main.js`, `manifest.json` et `styles.css`.
3. Dans Obsidian, ouvrez **Paramètres → Modules complémentaires**, rechargez la liste et activez **WikiRename**.

## Développement

```bash
npm install
npm run dev      # compilation continue pendant le développement
npm test         # lance les tests automatiques
npm run build    # vérifie TypeScript et génère main.js pour publication
```

## Licence

Distribué gratuitement sous licence [MIT](LICENSE) — © 2026 Walden73.
