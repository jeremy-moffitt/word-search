import React, { useMemo, useState } from "react";
import { generateWordSearch, validateWordList } from "./wordSearch.js";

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

function App() {
  const [wordInput, setWordInput] = useState(STARTER_WORDS);
  const [puzzle, setPuzzle] = useState(null);
  const [showGridLines, setShowGridLines] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const validation = useMemo(() => validateWordList(wordInput), [wordInput]);

  function makePuzzle(words) {
    try {
      setPuzzle({ words, grid: generateWordSearch(words) });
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
    setGenerationError("");
  }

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
                <table
                  className={`letter-grid${showGridLines ? " show-grid-lines" : ""}`}
                  aria-label="Word search letter grid"
                >
                  <tbody>
                    {puzzle.grid.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((letter, columnIndex) => (
                          <td key={columnIndex}>{letter}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="grid-caption">Words may be horizontal, vertical, or diagonal.</p>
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
                    <li key={`${word}-${index}`}>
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
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => makePuzzle(puzzle.words)}
                >
                  <span aria-hidden="true">↻</span> Regenerate puzzle
                </button>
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
