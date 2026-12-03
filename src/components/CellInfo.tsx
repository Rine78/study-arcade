import { type Cell, BLACK, WHITE } from '../othello/rules'
import { type Question, cellPreview } from '../quiz/question'

type CellInfoProps = {
  row: number
  col: number
  question: Question | null
  placeable: boolean // 今の手番のプレイヤーが置けるマスか
  blackMistakes: number // このマスでの黒の誤答回数
  whiteMistakes: number // このマスでの白の誤答回数
  name: (player: Cell) => string // プレイヤーの表示名を返す関数
  onAnswer: () => void // 「このマスで解答する」が押されたとき
}

// クリックしたマスの情報カード
export function CellInfo({
  row,
  col,
  question,
  placeable,
  blackMistakes,
  whiteMistakes,
  name,
  onAnswer,
}: CellInfoProps) {
  return (
    <div className="cell-info">
      {/* 画面上は 1 始まりで表示する */}
      <p className="question-label">
        ({row + 1}, {col + 1}) のマス
      </p>
      <p className="cell-info-question">
        {/* 答えるマスを決めるまでは、問題文の先頭だけ見せる(文字数は問題ごと) */}
        {question !== null ? cellPreview(question) : '問題なし'}
      </p>
      <p className={placeable ? 'cell-info-ok' : 'cell-info-ng'}>
        {placeable ? '置けます' : '今は置けません'}
      </p>
      <p className="cell-info-mistakes">
        誤答:{name(BLACK)} {blackMistakes}回 / {name(WHITE)} {whiteMistakes}回
      </p>
      {placeable && (
        <button className="primary-button" onClick={onAnswer}>
          このマスで解答する
        </button>
      )}
    </div>
  )
}
