import { type Cell, EMPTY } from '../othello/rules'

// Square が受け取る props の型
type SquareProps = {
  value: Cell // このマスの状態(空・黒・白)
  selected: boolean // 問題に答えている最中のマスか
  inspected: boolean // 情報を表示しているマスか
  clickable: boolean // 今クリックできるマスか
  marked: boolean // 置けるマスの「しるし」を付けるか
  mistakeCount: number // 今の手番のプレイヤーが、このマスで誤答した回数
  onClick: () => void // クリックされたときに呼ぶ関数(親から渡される)
}

// 盤面の1マス
export function Square({
  value,
  selected,
  inspected,
  clickable,
  marked,
  mistakeCount,
  onClick,
}: SquareProps) {
  // 状態に応じて class を足していく
  let className = 'cell'
  if (selected) className += ' selected'
  if (inspected) className += ' inspected'
  if (clickable) className += ' clickable'

  return (
    <span className={className} onClick={clickable ? onClick : undefined}>
      {mistakeCount > 0 && (
        <span className="mistake-mark">{'×'.repeat(mistakeCount)}</span>
      )}
      {value !== EMPTY && <div className={`stone ${value}`} />}
      {marked && <span className="place-mark" />}
    </span>
  )
}
