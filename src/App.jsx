import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  generateWordSearch,
  getWordSelection,
  validateWordList,
} from "./wordSearch.js";

const STARTER_WORDS = `GARDEN
SUNSHINE
FLOWER
BUTTERFLY
MEADOW
PETALS`;

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

function WordCircles({ tableRef, foundPaths, previewPath }) {
  const canvasRef = useRef(null);

  useLayoutEffect(() => {
    const table = tableRef.current;
    const canvas = canvasRef.current;
    if (!table || !canvas) {
      return undefined;
    }

    function drawCircles() {
      const tableRect = table.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      canvas.width = Math.round(tableRect.width * scale);
      canvas.height = Math.round(tableRect.height * scale);
      canvas.style.width = `${tableRect.width}px`;
      canvas.style.height = `${tableRect.height}px`;

      const context = canvas.getContext("2d");
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, tableRect.width, tableRect.height);
      context.lineWidth = 2;

      function drawPath(path, isPreview) {
        if (path.length < 2) {
          return;
        }

        const startRect = table.rows[path[0].y].cells[path[0].x].getBoundingClientRect();
        const endRect =
          table.rows[path[path.length - 1].y].cells[path[path.length - 1].x]
            .getBoundingClientRect();
        const startX = startRect.left + startRect.width / 2 - tableRect.left;
        const startY = startRect.top + startRect.height / 2 - tableRect.top;
        const endX = endRect.left + endRect.width / 2 - tableRect.left;
        const endY = endRect.top + endRect.height / 2 - tableRect.top;
        const deltaX = endX - startX;
        const deltaY = endY - startY;
        const distance = Math.hypot(deltaX, deltaY);
        const cellSize = Math.min(startRect.width, startRect.height);

        context.save();
        context.beginPath();
        context.translate((startX + endX) / 2, (startY + endY) / 2);
        context.rotate(Math.atan2(deltaY, deltaX));
        context.setLineDash(isPreview ? [4, 4] : []);
        context.strokeStyle = isPreview ? "#75a68a" : "#2e6552";
        context.ellipse(
          0,
          0,
          distance / 2 + cellSize * 0.5,
          cellSize * 0.5,
          0,
          0,
          Math.PI * 2,
        );
        context.stroke();
        context.restore();
      }

      foundPaths.forEach((path) => drawPath(path, false));
      drawPath(previewPath, true);
    }

    drawCircles();
    const resizeObserver = new ResizeObserver(drawCircles);
    resizeObserver.observe(table);
    return () => resizeObserver.disconnect();
  }, [foundPaths, previewPath, tableRef]);

  return <canvas ref={canvasRef} className="word-circles" aria-hidden="true" />;
}

function App() {
  const [wordInput, setWordInput] = useState(STARTER_WORDS);
  const [puzzle, setPuzzle] = useState(null);
  const [showGridLines, setShowGridLines] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedStart, setSelectedStart] = useState(null);
  const [hoveredEnd, setHoveredEnd] = useState(null);
  const [foundPaths, setFoundPaths] = useState([]);
  const [foundWordIndices, setFoundWordIndices] = useState([]);
  const [generationError, setGenerationError] = useState("");
  const tableRef = useRef(null);
  const validation = useMemo(() => validateWordList(wordInput), [wordInput]);

  const previewPath = useMemo(() => {
    if (!puzzle || !isPlaying || !selectedStart || !hoveredEnd) {
      return [];
    }

    return (
      getWordSelection(
        puzzle.grid,
        selectedStart,
        hoveredEnd,
        puzzle.words,
        foundWordIndices,
      )?.path ?? []
    );
  }, [foundWordIndices, hoveredEnd, isPlaying, puzzle, selectedStart]);

  const previewCellKeys = useMemo(
    () => new Set(previewPath.map(({ x, y }) => `${x}-${y}`)),
    [previewPath],
  );

  function resetSearch() {
    setSelectedStart(null);
    setHoveredEnd(null);
    setFoundPaths([]);
    setFoundWordIndices([]);
  }

  function makePuzzle(words) {
    try {
      setPuzzle({ words, grid: generateWordSearch(words) });
      setIsPlaying(false);
      resetSearch();
      setGenerationError("");
    } catch (error) {
      setGenerationError(
        error instanceof Error ? error.message : "The puzzle could not be generated.",
      );
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (validation.isValid) {
      makePuzzle(validation.words);
    }
  }

  function editWordList() {
    setPuzzle(null);
    setIsPlaying(false);
    resetSearch();
    setGenerationError("");
  }

  function handleCellClick(x, y) {
    if (!isPlaying || !puzzle) {
      return;
    }

    if (!selectedStart) {
      setSelectedStart({ x, y });
      return;
    }

    const selection = getWordSelection(
      puzzle.grid,
      selectedStart,
      { x, y },
      puzzle.words,
      foundWordIndices,
    );

    if (selection) {
      setFoundPaths((paths) => [...paths, selection.path]);
      setFoundWordIndices((indices) => [...indices, selection.wordIndex]);
    }

    setSelectedStart(null);
    setHoveredEnd(null);
  }

  function startPlaying() {
    resetSearch();
    setIsPlaying(true);
  }

  const hasCompleted =
    puzzle && foundWordIndices.length === puzzle.words.length;

  return (
    <div className="app-shell">
      <header className="site-header">
        <a
          className="brand"
          href="/"
          aria-label="Word Search home"
          onClick={(event) => {
            event.preventDefault();
            editWordList();
          }}
        >
          <BrandMark />
          <span>word<span className="brand-accent">search</span></span>
        </a>
        <span className="header-note">A little brain break, made by you.</span>
      </header>

      <main>
        {puzzle ? (
          <section className="puzzle-view" aria-labelledby="puzzle-title">
            <div className="puzzle-heading">
              <div>
                <p className="eyebrow">YOUR CUSTOM PUZZLE</p>
                <h1 id="puzzle-title">Ready, set, search.</h1>
                <p className="subtitle">
                  Find all {puzzle.words.length} hidden words. They can run in any direction.
                </p>
              </div>
              <span className="size-badge">
                {puzzle.grid.length} × {puzzle.grid.length}
              </span>
            </div>

            <div className="puzzle-layout">
              <div className="grid-card">
                <label className="grid-lines-toggle no-print">
                  <input
                    type="checkbox"
                    checked={showGridLines}
                    onChange={(event) => setShowGridLines(event.target.checked)}
                  />
                  <span>Show grid lines</span>
                </label>
                <div className="letter-grid-wrap">
                  <table
                    ref={tableRef}
                    className={[
                      "letter-grid",
                      showGridLines ? "show-grid-lines" : "",
                      isPlaying ? "is-playing" : "",
                    ].filter(Boolean).join(" ")}
                    aria-label="Word search letter grid"
                    onMouseLeave={() => setHoveredEnd(null)}
                  >
                    <tbody>
                      {puzzle.grid.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {row.map((letter, columnIndex) => (
                            <td
                              key={columnIndex}
                              className={[
                                selectedStart?.x === columnIndex &&
                                selectedStart?.y === rowIndex
                                  ? "is-selected"
                                  : "",
                                previewCellKeys.has(`${columnIndex}-${rowIndex}`)
                                  ? "is-preview"
                                  : "",
                              ].filter(Boolean).join(" ")}
                              onClick={() => handleCellClick(columnIndex, rowIndex)}
                              onMouseEnter={() => {
                                if (selectedStart) {
                                  setHoveredEnd({ x: columnIndex, y: rowIndex });
                                }
                              }}
                              aria-label={
                                isPlaying
                                  ? `${letter}, row ${rowIndex + 1}, column ${columnIndex + 1}`
                                  : undefined
                              }
                            >
                              {letter}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {isPlaying && (
                    <WordCircles
                      tableRef={tableRef}
                      foundPaths={foundPaths}
                      previewPath={previewPath}
                    />
                  )}
                </div>
                <p className="grid-caption">
                  {isPlaying
                    ? "Select the first and last letter of a word."
                    : "Words may be horizontal, vertical, or diagonal."}
                </p>
                {hasCompleted && (
                  <p className="completion-message" role="status">
                    Congratulations, you completed the word search!
                  </p>
                )}
              </div>

              <aside className="word-list-card" aria-labelledby="word-list-title">
                <div className="word-list-heading">
                  <div>
                    <p className="eyebrow">THE CHALLENGE</p>
                    <h2 id="word-list-title">Your word list</h2>
                  </div>
                </div>
                <ul className="word-list">
                  {puzzle.words.map((word, index) => (
                    <li
                      key={`${word}-${index}`}
                      className={foundWordIndices.includes(index) ? "is-found" : ""}
                    >
                      <span className="word-dot" aria-hidden="true" />
                      {word}
                    </li>
                  ))}
                </ul>
                <p className="word-list-hint">Circle each word as you find it.</p>
              </aside>
            </div>

            <div className="puzzle-actions no-print">
              <button className="button button-secondary" type="button" onClick={editWordList}>
                <span aria-hidden="true">←</span> Edit word list
              </button>
              <div className="action-group">
                {!isPlaying && (
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={startPlaying}
                  >
                    <span aria-hidden="true">▶</span> Play puzzle
                  </button>
                )}
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => makePuzzle(puzzle.words)}
                >
                  <span aria-hidden="true">↻</span> Regenerate puzzle
                </button>
                {isPlaying && (
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={resetSearch}
                  >
                    <span aria-hidden="true">↺</span> Start over
                  </button>
                )}
                <button className="button button-primary" type="button" onClick={() => window.print()}>
                  <span aria-hidden="true">▤</span> Print puzzle
                </button>
              </div>
            </div>
            {generationError && (
              <p className="generation-error" role="alert">{generationError}</p>
            )}
          </section>
        ) : (
          <section className="builder-view" aria-labelledby="builder-title">
            <div className="intro">
              <div className="intro-icon" aria-hidden="true">
                <BrandMark />
              </div>
              <p className="eyebrow">MAKE IT YOURS</p>
              <h1 id="builder-title">A puzzle with a personal touch.</h1>
              <p className="subtitle">
                Gather your favorite words. We’ll tuck them into a printable
                word search, hidden in every direction.
              </p>
            </div>

            <form className="builder-card" onSubmit={handleSubmit} noValidate>
              <div className="form-heading">
                <div>
                  <label htmlFor="word-list-input">Your words</label>
                  <p>One word per line, or separate with commas.</p>
                </div>
                <span className="word-count">
                  <strong>{validation.words.length}</strong> / 20
                </span>
              </div>
              <textarea
                id="word-list-input"
                value={wordInput}
                onChange={(event) => {
                  setWordInput(event.target.value);
                  setGenerationError("");
                }}
                placeholder={"MOUNTAIN\nCAMPFIRE\nSTARLIGHT"}
                rows={9}
                aria-describedby="word-rules validation-message"
                aria-invalid={!validation.isValid}
              />
              <p id="word-rules" className="field-hint">
                6–20 words · 3–10 letters each · letters only
              </p>
              <div
                id="validation-message"
                className={`validation-box ${validation.isValid ? "is-valid" : "has-errors"}`}
                aria-live="polite"
              >
                {validation.isValid ? (
                  <span><span aria-hidden="true">✓</span> Looks good — ready to make your puzzle.</span>
                ) : (
                  <ul>
                    {validation.errors.map((error) => <li key={error}>{error}</li>)}
                  </ul>
                )}
              </div>
              {generationError && (
                <p className="generation-error" role="alert">{generationError}</p>
              )}
              <button
                className="button button-primary create-button"
                type="submit"
                disabled={!validation.isValid}
              >
                Create my word search <span aria-hidden="true">→</span>
              </button>
            </form>

            <div className="feature-notes" aria-label="Puzzle features">
              <span><i aria-hidden="true">↗</i> All directions</span>
              <span><i aria-hidden="true">▦</i> 6 × 6 to 20 × 20</span>
              <span><i aria-hidden="true">⌑</i> Print-ready</span>
            </div>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <span>Made for curious minds.</span>
        <span>Take your time. Find your words.</span>
      </footer>
    </div>
  );
}

export default App;
