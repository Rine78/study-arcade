import { type Cell, EMPTY } from '../othello/rules'

// Square が受け取る props の型
type SquareProps = {
  value: Cell // このマスの状態(空・黒・白)
}

// 盤面の1マス。石があれば石を表示する
export function Square({ value }: SquareProps) {
  return (
    <span className="cell">
      {value !== EMPTY && <div className={`stone ${value}`} />}
    </span>
  )
}
