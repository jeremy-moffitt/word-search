import assert from "node:assert/strict";
import test from "node:test";
import {
  generateWordSearch,
  getWordSelection,
  validateWordList,
} from "./wordSearch.js";

function gridContainsWord(grid, word) {
  const directions = [
    [-1, -1],
    [0, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
  ];

  return directions.some(([dx, dy]) =>
    grid.some((row, y) =>
      row.some((letter, x) => {
        if (letter !== word[0]) {
          return false;
        }
        return word.split("").every((character, index) => {
          const nextX = x + index * dx;
          const nextY = y + index * dy;
          return (
            nextY >= 0 &&
            nextY < grid.length &&
            nextX >= 0 &&
            nextX < grid.length &&
            grid[nextY][nextX] === character
          );
        });
      }),
    ),
  );
}

test("validates word counts, word lengths, and letters-only entries", () => {
  const valid = validateWordList("maple, river; forest\ncloud\nstone\nbird");
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.words, ["MAPLE", "RIVER", "FOREST", "CLOUD", "STONE", "BIRD"]);

  const invalid = validateWordList("an\nextraordinarilylongword\nsixth\nseventh\neighth\nninth");
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.some((error) => error.includes("too short")));
  assert.ok(invalid.errors.some((error) => error.includes("too long")));
});

test("rejects lists outside the 6–20 word range", () => {
  assert.ok(validateWordList("one\ntwo\nthree\nfour\nfive").errors.some((error) => error.includes("at least 6")));
  const tooMany = Array.from({ length: 21 }, () => "word").join("\n");
  assert.ok(validateWordList(tooMany).errors.some((error) => error.includes("no more than 20")));
});

test("generates a 6–20 square grid containing every submitted word", () => {
  const words = ["GARDEN", "SUNSHINE", "FLOWER", "BUTTERFLY", "MEADOW", "PETALS"];
  const grid = generateWordSearch(words);

  assert.ok(grid.length >= 6 && grid.length <= 20);
  assert.ok(grid.every((row) => row.length === grid.length));
  for (const word of words) {
    assert.ok(gridContainsWord(grid, word), `${word} should be hidden in the grid`);
  }
});

test("generates a puzzle for the maximum twenty-word list", () => {
  const words = [
    "BACKGROUND",
    "FRIENDSHIP",
    "BASKETBALL",
    "LANDSCAPES",
    "PINEAPPLES",
    "WATERMELON",
    "PLAYGROUND",
    "STRAWBERRY",
    "TABLECLOTH",
    "NIGHTSHADE",
    "CLASSROOM",
    "FIREFLIES",
    "CHOCOLATE",
    "GREENFIELD",
    "RAINSTORMS",
    "STARFLOWER",
    "MOUNTAINS",
    "ADVENTURE",
    "NOTEBOOKS",
    "EVERGREEN",
  ];
  const grid = generateWordSearch(words);

  assert.ok(grid.length >= 6 && grid.length <= 20);
  for (const word of words) {
    assert.ok(gridContainsWord(grid, word), `${word} should be hidden in the grid`);
  }
});

test("recognizes forward and backward straight-line word selections", () => {
  const grid = [
    ["C", "A", "T"],
    ["X", "Y", "Z"],
    ["T", "A", "C"],
  ];
  const words = ["CAT", "XYZ"];

  assert.deepEqual(
    getWordSelection(grid, { x: 0, y: 0 }, { x: 2, y: 0 }, words),
    {
      path: [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 2, y: 0 },
      ],
      wordIndex: 0,
    },
  );
  assert.equal(
    getWordSelection(grid, { x: 2, y: 2 }, { x: 0, y: 2 }, words)?.wordIndex,
    0,
  );
  assert.equal(
    getWordSelection(grid, { x: 0, y: 1 }, { x: 2, y: 1 }, words)?.wordIndex,
    1,
  );
});

test("rejects bent selections and already-found words", () => {
  const grid = [
    ["C", "A", "T"],
    ["X", "Y", "Z"],
  ];
  const words = ["CAT", "XYZ"];

  assert.equal(
    getWordSelection(grid, { x: 0, y: 0 }, { x: 1, y: 1 }, words),
    null,
  );
  assert.equal(
    getWordSelection(grid, { x: 0, y: 0 }, { x: 2, y: 0 }, words, [0]),
    null,
  );
});
