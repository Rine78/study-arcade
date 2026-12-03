import { type Cell, EMPTY } from '../othello/rules'

// Square が受け取る props の型
type SquareProps = {
  value: Cell // このマスの状態(空・黒・白)
  selected: boolean // 問題に答えている最中のマスか
  clickable: boolean // 今クリックして選べるマスか
  preview: string | null // 問題文の最初の部分(表示しないときは null)
  mistakeCount: number // 今の手番のプレイヤーが、このマスで誤答した回数
  onClick: () => void // クリックされたときに呼ぶ関数(親から渡される)
}

// 盤面の1マス
export function Square({
  value,
  selected,
  clickable,
  preview,
  mistakeCount,
  onClick,
}: SquareProps) {
  // 状態に応じて class を足していく(main.ts の classList.add と同じ考え方)
  let className = 'cell'
  if (selected) className += ' selected'
  if (clickable) className += ' placeable'

  return (
    <span className={className} onClick={onClick}>
      {mistakeCount > 0 && (
        <span className="mistake-mark">{'×'.repeat(mistakeCount)}</span>
      )}
      {value !== EMPTY && <div className={`stone ${value}`} />}
      {preview !== null && <div className="preview">{preview}</div>}
    </span>
  )
}
