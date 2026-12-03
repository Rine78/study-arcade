import { type FormEvent, useState } from 'react'
import {
  type Question,
  DEFAULT_PREVIEW_LENGTH,
  SHUFFLED_NOTE,
  previewText,
  sourceLabel,
} from '../quiz/question'
import { CHOICE_COUNT, validateQuestion } from '../quiz/validate'

type QuestionFormProps = {
  editing: Question | null // 編集する問題(新しく追加するときは null)
  onSubmit: (question: Question) => void
  onCancel: () => void // 編集をやめるとき
}

// 新しい問題の id を作る(時刻と乱数から、重なりにくい文字列を作る)
export function newQuestionId(): string {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

// 問題を1問入力するフォーム
// (親が key を変えると作り直され、入力欄が空に戻る)
export function QuestionForm({ editing, onSubmit, onCancel }: QuestionFormProps) {
  // 入力欄の中身。編集のときは、その問題の内容を最初に入れておく
  const [text, setText] = useState(editing?.text ?? '')
  const [choices, setChoices] = useState<string[]>(
    editing !== null ? [...editing.choices] : Array(CHOICE_COUNT).fill(''),
  )
  const [answerIndex, setAnswerIndex] = useState(editing?.answerIndex ?? -1)
  const [previewLength, setPreviewLength] = useState(
    editing?.previewLength?.toString() ?? '',
  )
  const [explanation, setExplanation] = useState(editing?.explanation ?? '')
  // 出典と改変(開発用の欄。公開版では入力欄を出さないが、編集する問題の値はそのまま引き継ぐ)
  const [source, setSource] = useState(editing?.source ?? '')
  const [modified, setModified] = useState(
    editing?.modified === true || (editing?.modification ?? '') !== '',
  )
  const [modification, setModification] = useState(editing?.modification ?? '')
  const [errors, setErrors] = useState<string[]>([])

  // 入力欄の中身から、問題を組み立てる
  function buildQuestion(): Question {
    const question: Question = {
      id: editing?.id ?? newQuestionId(),
      text: text.trim(),
      choices: choices.map((c) => c.trim()),
      answerIndex,
    }
    // 空欄なら項目を付けない(既定の文字数になる)。数でなければ確認でエラーになる
    if (previewLength.trim() !== '') question.previewLength = Number(previewLength)
    if (explanation.trim() !== '') question.explanation = explanation.trim()
    if (source.trim() !== '') question.source = source.trim()
    // 改変の内容は省略できる。チェックを外したら内容も保存しない
    if (modified) {
      question.modified = true
      if (modification.trim() !== '') question.modification = modification.trim()
    }
    return question
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault() // フォームの送信でページが再読み込みされないようにする
    const question = buildQuestion()
    const found = validateQuestion(question)
    if (found.length > 0) {
      setErrors(found)
      return
    }
    onSubmit(question)
  }

  // マスの情報カードで、どう見えるか(文字数が正しく入っているときだけ表示)
  const lengthNumber =
    previewLength.trim() === '' ? DEFAULT_PREVIEW_LENGTH : Number(previewLength)
  const previewSample =
    text.trim() !== '' && Number.isInteger(lengthNumber) && lengthNumber >= 1
      ? previewText({ id: '', text: text.trim(), choices: [], answerIndex: 0 }, lengthNumber)
      : null

  return (
    <form className="question-form" onSubmit={handleSubmit}>
      <label className="form-field">
        <span className="form-label">問題文</span>
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="例:2の10乗はいくつ？"
        />
      </label>

      <div className="form-field">
        <span className="form-label">選択肢(正解に印を付ける)</span>
        {choices.map((choice, i) => (
          <div key={i} className="choice-row">
            <label className="choice-radio">
              <input
                type="radio"
                name="answer"
                checked={answerIndex === i}
                onChange={() => setAnswerIndex(i)}
              />
              正解
            </label>
            <input
              type="text"
              value={choice}
              placeholder={`選択肢${i + 1}`}
              onChange={(e) => {
                // 配列の state なので、コピーを作ってから1つだけ書き換える
                const next = [...choices]
                next[i] = e.target.value
                setChoices(next)
              }}
            />
          </div>
        ))}
      </div>

      <label className="form-field">
        <span className="form-label">
          マスの情報で見せる文字数(空欄なら{DEFAULT_PREVIEW_LENGTH}文字)
        </span>
        <input
          type="number"
          min={1}
          value={previewLength}
          onChange={(e) => setPreviewLength(e.target.value)}
        />
        {previewSample !== null && (
          <span className="form-hint">見え方:{previewSample}</span>
        )}
      </label>

      <label className="form-field">
        <span className="form-label">解説(任意。今はゲーム中には表示されません)</span>
        <textarea
          rows={2}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
        />
      </label>

      {/* 出典と改変は開発用(npm run dev のときだけ表示する。公開版では消える) */}
      {import.meta.env.DEV && (
        <div className="dev-fields">
          <span className="form-label">開発用:出典</span>
          <label className="form-field">
            <span className="form-label">出典(任意。過去問などを使うときに書く)</span>
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="例:令和6年度 春期 応用情報技術者試験 午前 問1"
            />
          </label>
          <label className="choice-radio">
            <input
              type="checkbox"
              checked={modified}
              onChange={(e) => setModified(e.target.checked)}
            />
            元の問題を改変している
          </label>
          <label className="form-field">
            <span className="form-label">改変した内容(省略できる)</span>
            <input
              type="text"
              value={modification}
              disabled={!modified}
              onChange={(e) => setModification(e.target.value)}
              placeholder="例:問題文を一部省略"
            />
          </label>
          <span className="form-hint">
            {sourceLabel(buildQuestion()) ??
              '出典が空のときは、出典も改変の表記も表示されません'}
          </span>
          <span className="form-hint">
            ゲームでは選択肢の順番が入れ替わるため、「{SHUFFLED_NOTE}」が自動で付きます
          </span>
        </div>
      )}

      {errors.length > 0 && (
        <ul className="form-errors">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      <div className="menu-buttons">
        <button type="submit" className="primary-button">
          {editing !== null ? '更新' : '追加'}
        </button>
        {editing !== null && (
          <button type="button" className="secondary-button" onClick={onCancel}>
            キャンセル
          </button>
        )}
      </div>
    </form>
  )
}
