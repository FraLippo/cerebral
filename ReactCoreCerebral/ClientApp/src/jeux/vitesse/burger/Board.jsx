import { BoardSquare } from "./BoardSquare";

const boardStyle = {
  width: '100%',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2px 20px'
}
const squareStyle = { width: '100px', height: '44px' }

export const Board = ({ game }) => {
  function renderSquare(i) {
    const x = i % 3
    const y = Math.floor(i / 3)
    const caseRetiree = x === 1 && y >= game.ordreCommande.length

    return (
      <div key={i} style={squareStyle} aria-hidden={caseRetiree || undefined}>
        {!caseRetiree && <BoardSquare x={x} y={y} game={game} i={i} />}
      </div>
    )
  }

  const squares = game.elementPositions.map((_, index) => renderSquare(index))

  return <div style={boardStyle}>{squares}</div>
}
