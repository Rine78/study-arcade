import type { Question } from '../quiz/question'

type QuestionPanelProps = {
  question: Question
  onAnswer: (choiceIndex: number) => void // 選択肢が押されたら、その番号を親に伝える
}

// 問題文と選択肢のボタン
export function QuestionPanel({ question, onAnswer }: QuestionPanelProps) {
  return (
    <div className="question">
      <p className="question-text">{question.text}</p>
      <div className="choices">
        {question.choices.map((choice, k) => (
          <button key={k} className="choice" onClick={() => onAnswer(k)}>
            {choice}
          </button>
        ))}
      </div>
    </div>
  )
}
