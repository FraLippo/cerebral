import { useEffect, useRef, useState } from "react";
import { getLevelLayout, LEVELS } from "./levels";
import CompteRebours from '../commun/CompteRebours';
import Resultat from '../commun/Resultat';

import "./jeuMacon.css";

const cellKey = (row, col) => `${row},${col}`;
const ROUND_LEVELS = [0, 1, 1,2,3];

function getPieceBounds(cells) {
  return {
    rows: Math.max(...cells.map(([row]) => row)) + 1,
    cols: Math.max(...cells.map(([, col]) => col)) + 1,
  };
}

function getPointerCell(event, grid, gridSize) {
  if (!grid) return null;

  const bounds = grid.getBoundingClientRect();
  const cellSize = bounds.width / gridSize;

  return {
    row: Math.floor((event.clientY - bounds.top) / cellSize),
    col: Math.floor((event.clientX - bounds.left) / cellSize),
  };
}

function isValidPlacement(piece, anchor, holes, occupied, gridSize) {
  return piece.cells.every(([row, col]) => {
    const targetRow = anchor.row + row;
    const targetCol = anchor.col + col;
    const key = cellKey(targetRow, targetCol);

    return (
      targetRow >= 0 &&
      targetCol >= 0 &&
      targetRow < gridSize &&
      targetCol < gridSize &&
      holes.has(key) &&
      !occupied.has(key)
    );
  });
}

function makeOccupied(pieces, placed, excludedId) {
  const occupied = new Set();

  pieces.forEach((piece) => {
    const anchor = placed[piece.id];
    if (!anchor || piece.id === excludedId) return;

    piece.cells.forEach(([row, col]) => {
      occupied.add(cellKey(anchor.row + row, anchor.col + col));
    });
  });

  return occupied;
}

export default function JeuMacon() {
  const [roundIndex, setRoundIndex] = useState(0);
  const [placed, setPlaced] = useState({});
    const [endGame, setEndGame] = useState(false);
  const [drag, setDrag] = useState(null);
  const [layout, setLayout] = useState(() => getLevelLayout(LEVELS[0]));
  const gridRef = useRef(null);
    const [score, setScore] = useState(0);

 
  const level = LEVELS[ROUND_LEVELS[roundIndex]];
  const holes = layout.holes;
  const pieces = layout.pieces;
  const occupied = makeOccupied(pieces, placed, drag?.id);
  const placedCount = Object.values(placed).filter(Boolean).length;
  const isWon = placedCount === pieces.length;
  const isLastRound = roundIndex === ROUND_LEVELS.length - 1;
  const isFinished = isWon && isLastRound;

  useEffect(() => {
    if (isWon && isLastRound) 
    {
      setScore(score+60);
      setEndGame(true);
    }
    if (!isWon || isLastRound) return undefined;

    const timer = setTimeout(() => {
      const nextRoundIndex = roundIndex + 1;
      setScore(score+10);
      console.log(score)
      setRoundIndex(nextRoundIndex);
      setPlaced({});
      setDrag(null);
      setLayout(getLevelLayout(LEVELS[ROUND_LEVELS[nextRoundIndex]]));
    }, 2000);

    return () => clearTimeout(timer);
  }, [isWon, isLastRound, roundIndex]);

  function startDrag(event) {
    if (event.button !== 0 || isWon) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const pointerCell = getPointerCell(event, gridRef.current, level.gridSize);
    const grabRow = Number(event.currentTarget.dataset.cellRow);
    const grabCol = Number(event.currentTarget.dataset.cellCol);
    setDrag({
      id: event.currentTarget.dataset.pieceId,
      pointerId: event.pointerId,
      grabRow,
      grabCol,
      startX: event.clientX,
      startY: event.clientY,
      clientX: event.clientX,
      clientY: event.clientY,
      anchor: pointerCell
        ? { row: pointerCell.row - grabRow, col: pointerCell.col - grabCol }
        : null,
      moved: false,
    });
  }

  function moveDrag(event) {
    setDrag((current) => {
      if (!current || current.pointerId !== event.pointerId) return current;
      const moved =
        current.moved ||
        Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > 6;
      const pointerCell = getPointerCell(event, gridRef.current, level.gridSize);

      return {
        ...current,
        clientX: event.clientX,
        clientY: event.clientY,
        anchor: pointerCell
          ? {
              row: pointerCell.row - current.grabRow,
              col: pointerCell.col - current.grabCol,
            }
          : null,
        moved,
      };
    });
  }

  function finishDrag(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;

    const piece = pieces.find(({ id }) => id === drag.id);
    const wasPlaced = Boolean(placed[drag.id]);
    const pointerCell = getPointerCell(event, gridRef.current, level.gridSize);
    const moved =
      drag.moved ||
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 6;

    if (!moved) {
      if (wasPlaced) {
        setPlaced((current) => ({ ...current, [drag.id]: null }));
      }
    } else if (pointerCell) {
      const anchor = {
        row: pointerCell.row - drag.grabRow,
        col: pointerCell.col - drag.grabCol,
      };

      if (isValidPlacement(piece, anchor, holes, occupied, level.gridSize)) {
        setPlaced((current) => ({ ...current, [drag.id]: anchor }));
      } else {
        setPlaced((current) => ({ ...current, [drag.id]: null }));
      }
    } else if (wasPlaced) {
      setPlaced((current) => ({ ...current, [drag.id]: null }));
    }

    setDrag(null);
  }

  function cancelDrag(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    setPlaced((current) => ({ ...current, [drag.id]: null }));
    setDrag(null);
  }

  function endTimer()
  {
    setEndGame(true);
  }

  function resetLevel() {
    if (isFinished) {
      setRoundIndex(0);
      setLayout(getLevelLayout(LEVELS[ROUND_LEVELS[0]]));
      setPlaced({});
      setDrag(null);
      return;
    }

    setPlaced({});
    setDrag(null);
    setLayout(getLevelLayout(level));
  }

  const draggedPiece = drag
    ? pieces.find(({ id }) => id === drag.id)
    : null;
  const previewAnchor = drag?.anchor;
  const previewValid =
    Boolean(draggedPiece) &&
    Boolean(previewAnchor) &&
    isValidPlacement(
      draggedPiece,
      previewAnchor,
      holes,
      occupied,
      level.gridSize,
    );

  return (
    endGame ?
                    <Resultat score={score} typeExo='vitessemacon'></Resultat> :
    <main className="macon-game">
      <header className="macon-header">
        <div>
          <p className="macon-subtitle">Replace les pièces. Complète la grille.</p>
        </div>
       
      </header>

      <section className="macon-play-area" aria-label="Plateau de jeu">
        <div className="macon-board-wrap">
          <div
            ref={gridRef}
            className="macon-grid"
            style={{ "--grid-size": level.gridSize }}
            aria-label={`Grille ${level.gridSize} par ${level.gridSize}`}
          >
            {Array.from({ length: level.gridSize * level.gridSize }, (_, index) => {
              const row = Math.floor(index / level.gridSize);
              const col = index % level.gridSize;
              const key = cellKey(row, col);

              return (
                <div
                  key={key}
                  className={`macon-grid-cell${holes.has(key) ? " is-hole" : " is-solid"}`}
                  style={{ gridRow: row + 1, gridColumn: col + 1 }}
                />
              );
            })}

            {pieces.map((piece) =>
              piece.cells.map(([row, col]) => {
                const anchor = placed[piece.id];
                if (!anchor) return null;

                return (
                  <div
                    key={`placed-${piece.id}-${row}-${col}`}
                    className={`macon-piece-cell${drag?.id === piece.id ? " is-dragged" : ""}`}
                    style={{
                      "--piece-color": piece.color,
                      gridRow: anchor.row + row + 1,
                      gridColumn: anchor.col + col + 1,
                    }}
                    data-piece-id={piece.id}
                    data-cell-row={row}
                    data-cell-col={col}
                    onPointerDown={startDrag}
                    onPointerMove={moveDrag}
                    onPointerUp={finishDrag}
                    onPointerCancel={cancelDrag}
                    aria-label={`${piece.type}, case ${row + 1}, ${col + 1}`}
                  />
                );
              }),
            )}

            {draggedPiece &&
              previewAnchor &&
              draggedPiece.cells.map(([row, col]) => {
                const targetRow = previewAnchor.row + row;
                const targetCol = previewAnchor.col + col;
                if (
                  targetRow < 0 ||
                  targetCol < 0 ||
                  targetRow >= level.gridSize ||
                  targetCol >= level.gridSize
                ) {
                  return null;
                }

                return (
                  <div
                    key={`preview-${draggedPiece.id}-${row}-${col}`}
                    className={`macon-preview-cell${previewValid ? " is-valid" : " is-invalid"}`}
                    style={{
                      gridRow: targetRow + 1,
                      gridColumn: targetCol + 1,
                    }}
                  />
                );
              })}
          </div>
          {isWon && (
            <div className="macon-victory-message" role="status" aria-live="polite">
              {isFinished
                ? "Félicitations ! Tu as terminé tous les niveaux !"
                : "Bravo ! Niveau réussi."}
            </div>
          )}
        </div>

     
        <section className="macon-dock" aria-label="Pièces à placer">
          <div className="macon-dock-heading">
            <h2>PIÈCES</h2>
            <span>Glisse les blocs dans les alvéoles</span>
          </div>
          <div className="macon-pieces">
            {pieces.map((piece) => {
              if (placed[piece.id]) return null;
              const { rows, cols } = getPieceBounds(piece.cells);

              return (
                <div
                  key={piece.id}
                  className="macon-dock-piece"
                  style={{
                    "--piece-color": piece.color,
                    "--piece-rows": rows,
                    "--piece-cols": cols,
                  }}
                  aria-label={`Pièce ${piece.type}`}
                >
                  {piece.cells.map(([row, col]) => (
                    <div
                      key={`${row}-${col}`}
                      className={`macon-piece-cell${drag?.id === piece.id ? " is-dragged" : ""}`}
                      style={{
                        "--piece-color": piece.color,
                        gridRow: row + 1,
                        gridColumn: col + 1,
                      }}
                      data-piece-id={piece.id}
                      data-cell-row={row}
                      data-cell-col={col}
                      onPointerDown={startDrag}
                      onPointerMove={moveDrag}
                      onPointerUp={finishDrag}
                      onPointerCancel={cancelDrag}
                      aria-label={`${piece.type}, case ${row + 1}, ${col + 1}`}
                    />
                  ))}
              
                </div>
              );
            })}
          </div>
        </section>
           <div className="macon-status">
          <span>
            NIVEAU <strong>{roundIndex+1} / {ROUND_LEVELS.length}</strong>
          </span>
         <span>
               <CompteRebours temps={90} finTimer={endTimer}></CompteRebours>
         </span>
        </div>
        

      </section>
    </main>
  );
}