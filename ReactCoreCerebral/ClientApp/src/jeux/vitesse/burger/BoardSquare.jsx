
import { ImageBurger } from './ImageBurger';
import '../../../style/vitesse.css';
import { useDrop } from 'react-dnd'
import { ItemTypes } from './ItemType';
import { useEffect, useState } from 'react'

export const BoardSquare = ({ x, y, game, i }) => {
    const [[elementX, elementY, type], setElementPos] = useState(game.elementPositions[i]);
    useEffect(() => game.observe(setElementPos, i), [game, i]);

    const [, drop] = useDrop(
        () => ({
          accept: ItemTypes.BOX,
          canDrop: (item) => game.canMoveElement(x, y, Number(item.type), item.fromIndex),
          drop: (item) => game.moveElement(x, y, Number(item.type), item.fromIndex),
        }),
        [game],
      )
  return (
    <div
    ref={drop}
      role="Space"
      data-testid={`(${x},${y})) `}
     className={x === 1 ? 'caseVideBurger caseBordureBurger' : 'caseVideBurger'}
    >
    { elementX === x && elementY === y && <ImageBurger type={type} fromIndex={i}></ImageBurger>}
    </div>
  )
}
