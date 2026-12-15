# Word Search

A printable word-search puzzle maker. Enter 6–20 words (3–10 letters each) to
build a puzzle with words hidden horizontally, vertically, and diagonally, in
either direction.

## Requirements

- Node.js 18 or newer
- npm

## Start the app

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Add one word per line, or separate words
with commas or semicolons. Words must contain letters only and be 3–10
characters long. The list must contain 6–20 words.

## Use a puzzle

- **Edit word list** returns to the editor with your entries preserved.
- **Regenerate puzzle** makes a new arrangement using the same words.
- **Play puzzle** lets you select a word's first and last letters. Found words
  are circled and crossed off, and **Start over** clears the current search.
- **Show grid lines** toggles the cell borders, which are off by default. The
  setting is reflected in the printed puzzle; the outer grid border remains.
- **Print puzzle** opens the browser's print dialog. The print layout includes
  the letter grid and the word list.

## Other commands

```sh
npm run build
npm test
npm run preview
```

The project is licensed under the MIT License; see [LICENSE](./LICENSE).
