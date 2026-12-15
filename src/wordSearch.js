const DIRECTIONS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

export function validateWordList(text) {
  const entries = text
    .split(/[\n,;]+/)
    .map((word) => word.trim())
    .filter(Boolean);
  const errors = [];

  if (entries.length < 6) {
    errors.push(`Add at least 6 words (you have ${entries.length}).`);
  } else if (entries.length > 20) {
    errors.push(`Use no more than 20 words (you have ${entries.length}).`);
  }

  entries.forEach((word, index) => {
    const label = `Word ${index + 1} (“${word}”)`;
    if (word.length < 3) {
      errors.push(`${label} is too short; words must be at least 3 letters.`);
    } else if (word.length > 10) {
      errors.push(`${label} is too long; words may be no more than 10 letters.`);
    } else if (!/^[a-z]+$/i.test(word)) {
      errors.push(`${label} must contain letters only.`);
    }
  });

  return {
    words: entries.map((word) => word.toUpperCase()),
    errors,
    isValid: errors.length === 0,
  };
}

function randomIndex(max) {
  return Math.floor(Math.random() * max);
}

function findPlacements(grid, word) {
  const size = grid.length;
  const placements = [];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      for (const [dx, dy] of DIRECTIONS) {
        const endX = x + (word.length - 1) * dx;
        const endY = y + (word.length - 1) * dy;
        if (endX < 0 || endX >= size || endY < 0 || endY >= size) {
          continue;
        }

        let overlaps = 0;
        let fits = true;
        for (let index = 0; index < word.length; index += 1) {
          const letter = grid[y + index * dy][x + index * dx];
          if (letter && letter !== word[index]) {
            fits = false;
            break;
          }
          if (letter === word[index]) {
            overlaps += 1;
          }
        }

        if (fits) {
          placements.push({ x, y, dx, dy, overlaps });
        }
      }
    }
  }

  return placements;
}

function placeWord(grid, word) {
  const placements = findPlacements(grid, word);
  if (placements.length === 0) {
    return false;
  }

  const maxOverlaps = Math.max(...placements.map((placement) => placement.overlaps));
  const preferred = placements.filter(
    (placement) => placement.overlaps >= maxOverlaps - 1,
  );
  const { x, y, dx, dy } = preferred[randomIndex(preferred.length)];

  for (let index = 0; index < word.length; index += 1) {
    grid[y + index * dy][x + index * dx] = word[index];
  }
  return true;
}

function createAttempt(words, size) {
  const grid = Array.from({ length: size }, () => Array(size).fill(""));
  const orderedWords = [...words].sort((a, b) => b.length - a.length);

  for (const word of orderedWords) {
    if (!placeWord(grid, word)) {
      return null;
    }
  }

  return grid.map((row) =>
    row.map((letter) =>
      letter || String.fromCharCode(65 + randomIndex(26)),
    ),
  );
}

export function generateWordSearch(words) {
  const totalLetters = words.reduce((total, word) => total + word.length, 0);
  const startingSize = Math.min(
    20,
    Math.max(6, ...words.map((word) => word.length), Math.ceil(Math.sqrt(totalLetters * 1.7))),
  );

  for (let size = startingSize; size <= 20; size += 1) {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const grid = createAttempt(words, size);
      if (grid) {
        return grid;
      }
    }
  }

  throw new Error("Could not fit these words in a 20 × 20 grid. Please try again.");
}

export function getWordSelection(grid, start, end, words, foundWordIndices = []) {
  if (!start || !end || (start.x === end.x && start.y === end.y)) {
    return null;
  }

  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  if (deltaX !== 0 && deltaY !== 0 && Math.abs(deltaX) !== Math.abs(deltaY)) {
    return null;
  }

  const stepX = Math.sign(deltaX);
  const stepY = Math.sign(deltaY);
  const distance = Math.max(Math.abs(deltaX), Math.abs(deltaY));
  const path = Array.from({ length: distance + 1 }, (_, index) => ({
    x: start.x + index * stepX,
    y: start.y + index * stepY,
  }));
  const selectedWord = path.map(({ x, y }) => grid[y][x]).join("");
  const reversedWord = [...selectedWord].reverse().join("");
  const foundIndices = new Set(foundWordIndices);
  const wordIndex = words.findIndex(
    (word, index) =>
      !foundIndices.has(index) &&
      (word === selectedWord || word === reversedWord),
  );

  return wordIndex === -1 ? null : { path, wordIndex };
}
