import { type Question, isCorrect, sourceLabel } from '../quiz/question'

type QuestionPanelProps = {
  question: Question
  label?: string // 問題文の上に出す見出し(? は「渡さなくてもよい」という意味)
  disabled?: boolean // true ならボタンを押せない
  pickedIndex?: number // 選ばれた選択肢。渡すと、その選択肢に正解・不正解の色を付ける
  onAnswer?: (choiceIndex: number) => void // 選択肢が押されたら、その番号を親に伝える
}

// 問題文と選択肢のボタン。解答用と、直前の解答結果の表示用の両方に使う
export function QuestionPanel({
  question,
  label,
  disabled = false,
  pickedIndex,
  onAnswer,
}: QuestionPanelProps) {
  const source = sourceLabel(question)
  return (
    <div className="question">
      {label !== undefined && <p className="question-label">{label}</p>}
      <p className="question-text">{question.text}</p>
      <div className="choices">
        {question.choices.map((choice, k) => {
          let className = 'choice'
          if (k === pickedIndex) {
            className += isCorrect(question, k) ? ' correct' : ' wrong'
          }
          return (
            <button
              key={k}
              className={className}
              disabled={disabled}
              onClick={() => {
                if (onAnswer !== undefined) onAnswer(k)
              }}
            >
              {choice}
            </button>
          )
        })}
      </div>
      {/* 出典がある問題(過去問など)は、選択肢の下に出典を表示する */}
      {source !== null && <p className="question-source">{source}</p>}
    </div>
  )
}
