const COLORS = {
  I: "#24d7e8",
  O: "#ffd43b",
  T: "#b56cff",
  S: "#55d878",
  Z: "#ff5d68",
  J: "#5684ff",
  L: "#ff9c42",
};

const tetrominoes = {
  I: [[0, 0], [0, 1], [0, 2], [0, 3]],
  O: [[0, 0], [0, 1], [1, 0], [1, 1]],
  T: [[0, 0], [0, 1], [0, 2], [1, 1]],
  S: [[0, 1], [0, 2], [1, 0], [1, 1]],
  Z: [[0, 0], [0, 1], [1, 1], [1, 2]],
  J: [[0, 1], [1, 1], [2, 0], [2, 1]],
  L: [[0, 0], [1, 0], [2, 0], [2, 1]],
};

const makePiece = (id, type) => ({
  id,
  type,
  cells: tetrominoes[type],
  color: COLORS[type],
});

export const LEVELS = [
  {
    name: "Niveau 1",
    gridSize: 8,
    pieces: [
      makePiece("i-1", "I"),
      makePiece("o-1", "O"),
      makePiece("t-1", "T"),
      makePiece("l-1", "L"),
    ],
  },
  {
    name: "Niveau 2",
    gridSize: 8,
    pieces: [
      makePiece("i-2", "I"),
      makePiece("o-2", "O"),
      makePiece("s-2", "S"),
      makePiece("j-2", "J"),
      makePiece("l-2", "L"),
    ],
  },
  {
    name: "Niveau 3",
    gridSize: 8,
    pieces: [
      makePiece("i-3", "I"),
      makePiece("o-3", "O"),
      makePiece("t-3", "T"),
      makePiece("z-3", "Z"),
      makePiece("j-3", "J"),
      makePiece("l-3", "L"),
    ],
  },
  {
    name: "Niveau 4",
    gridSize: 8,
    pieces: [
      makePiece("i-4", "I"),
      makePiece("o-4", "O"),
      makePiece("t-4", "T"),
      makePiece("s-4", "S"),
      makePiece("z-4", "Z"),
      makePiece("j-4", "J"),
      makePiece("l-4", "L"),
    ],
  },
];

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function normalizeCells(cells) {
  const minRow = Math.min(...cells.map(([row]) => row));
  const minCol = Math.min(...cells.map(([, col]) => col));

  return cells
    .map(([row, col]) => [row - minRow, col - minCol])
    .sort(([rowA, colA], [rowB, colB]) => rowA - rowB || colA - colB);
}

function getRandomOrientation(cells) {
  const orientations = [];
  const seen = new Set();
  let rotated = normalizeCells(cells);

  for (let turn = 0; turn < 4; turn += 1) {
    const signature = JSON.stringify(rotated);
    if (!seen.has(signature)) {
      seen.add(signature);
      orientations.push(rotated);
    }

    rotated = normalizeCells(rotated.map(([row, col]) => [col, -row]));
  }

  return shuffle(orientations)[0];
}

function isInsideGrid(piece, row, col, gridSize) {
  return piece.cells.every(
    ([cellRow, cellCol]) =>
      row + cellRow >= 0 &&
      col + cellCol >= 0 &&
      row + cellRow < gridSize &&
      col + cellCol < gridSize,
  );
}

function findConnectedTargets(level) {
  const targets = {};
  const occupied = new Set();

  function placeNext(remaining) {
    if (remaining.length === 0) return true;

    for (const piece of shuffle(remaining)) {
      const candidates = [];
      for (let row = 0; row < level.gridSize; row += 1) {
        for (let col = 0; col < level.gridSize; col += 1) {
          if (!isInsideGrid(piece, row, col, level.gridSize)) continue;

          const cells = piece.cells.map(
            ([cellRow, cellCol]) => [row + cellRow, col + cellCol],
          );
          if (cells.some(([cellRow, cellCol]) => occupied.has(`${cellRow},${cellCol}`))) {
            continue;
          }

          const touches = occupied.size === 0 || cells.some(([cellRow, cellCol]) =>
            [
              [cellRow - 1, cellCol],
              [cellRow + 1, cellCol],
              [cellRow, cellCol - 1],
              [cellRow, cellCol + 1],
            ].some(([nearRow, nearCol]) => occupied.has(`${nearRow},${nearCol}`)),
          );
          if (touches) candidates.push({ row, col, cells });
        }
      }

      for (const candidate of shuffle(candidates)) {
        targets[piece.id] = [candidate.row, candidate.col];
        candidate.cells.forEach(([row, col]) => occupied.add(`${row},${col}`));

        if (placeNext(remaining.filter((other) => other.id !== piece.id))) {
          return true;
        }

        candidate.cells.forEach(([row, col]) => occupied.delete(`${row},${col}`));
        delete targets[piece.id];
      }
    }

    return false;
  }

  if (!placeNext(level.pieces)) {
    throw new Error(`Impossible de générer une disposition pour ${level.name}.`);
  }

  return targets;
}

export function getLevelLayout(level) {
  const pieces = shuffle(
    level.pieces.map((piece) => ({
      ...piece,
      cells: getRandomOrientation(piece.cells),
    })),
  );
  const targets = findConnectedTargets({ ...level, pieces });
  const holes = new Set();
  const ids = new Set();

  pieces.forEach((piece) => {
    if (ids.has(piece.id)) {
      throw new Error(`Identifiant de pièce en double : ${piece.id}`);
    }
    ids.add(piece.id);

    piece.cells.forEach(([row, col]) => {
      const targetRow = targets[piece.id][0] + row;
      const targetCol = targets[piece.id][1] + col;
      const key = `${targetRow},${targetCol}`;

      if (
        targetRow < 0 ||
        targetCol < 0 ||
        targetRow >= level.gridSize ||
        targetCol >= level.gridSize
      ) {
        throw new Error(`La solution de la pièce ${piece.id} dépasse la grille.`);
      }
      if (holes.has(key)) {
        throw new Error(`Les solutions des pièces se chevauchent en ${key}.`);
      }
      holes.add(key);
    });
  });

  return { holes, targets, pieces };
}
