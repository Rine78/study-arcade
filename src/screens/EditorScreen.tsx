import { useEffect, useRef, useState } from 'react'
import { type Question, previewText, sourceLabel } from '../quiz/question'
import { parseQuestions, toFileQuestion } from '../quiz/validate'
import type { Genre } from '../quiz/genres'
import { loadDraft, saveDraft } from '../quiz/draft'
import { QuestionForm, newQuestionId } from '../components/QuestionForm'
import { DevGenrePanel } from '../components/DevGenrePanel'

type EditorScreenProps = {
  genres: Genre[]
  onBack: () => void // 「メニューに戻る」
  onPlay: () => void // 「この問題で遊ぶ」
  onGenresChanged: () => void // 開発用の欄でジャンル一覧を変えたとき
}

// 読み込んだ問題の id が、今の一覧と重なっていたら付け直す
function withUniqueIds(existing: Question[], incoming: Question[]): Question[] {
  const used = new Set(existing.map((q) => q.id))
  return incoming.map((q) => {
    const id = used.has(q.id) ? newQuestionId() : q.id
    used.add(id)
    return { ...q, id }
  })
}

// 問題エディタの画面
export function EditorScreen({
  genres,
  onBack,
  onPlay,
  onGenresChanged,
}: EditorScreenProps) {
  // 作業中の問題の一覧(最初はブラウザに保存してあるもの)
  const [questions, setQuestions] = useState<Question[]>(() => loadDraft())
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  // フォームを作り直すための番号(変えると入力欄が空に戻る)
  const [formKey, setFormKey] = useState(0)
  const [notice, setNotice] = useState('')
  const [ioErrors, setIoErrors] = useState<string[]>([])
  const [fileName, setFileName] = useState('questions.json')
  const importInputRef = useRef<HTMLInputElement>(null)

  // 一覧が変わるたびに、ブラウザに保存する
  useEffect(() => {
    saveDraft(questions)
  }, [questions])

  function resetForm() {
    setEditingIndex(null)
    setFormKey(formKey + 1)
  }

  function handleSubmit(question: Question) {
    if (editingIndex === null) {
      setQuestions([...questions, question])
      setNotice(`${questions.length + 1}問目を追加しました`)
    } else {
      setQuestions(questions.map((q, i) => (i === editingIndex ? question : q)))
      setNotice(`${editingIndex + 1}問目を更新しました`)
    }
    resetForm()
  }

  function startEdit(index: number) {
    setEditingIndex(index)
    setFormKey(formKey + 1)
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function remove(index: number) {
    if (!confirm(`${index + 1}問目を削除しますか？`)) return
    setQuestions(questions.filter((_, i) => i !== index))
    setNotice(`${index + 1}問目を削除しました`)
    resetForm()
  }

  function clearAll() {
    if (!confirm('作った問題を全部消しますか？(元に戻せません)')) return
    setQuestions([])
    setNotice('全部消しました')
    resetForm()
  }

  // 一覧を JSON ファイルとしてダウンロードする
  function exportJson() {
    const name = fileName.trim() === '' ? 'questions.json' : fileName.trim()
    const blob = new Blob([JSON.stringify(questions.map(toFileQuestion), null, 2) + '\n'], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name.endsWith('.json') ? name : `${name}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  // 手元の JSON ファイルを読み込み、一覧の最後に追加する
  async function importJson(file: File) {
    setIoErrors([])
    setNotice('')
    try {
      const { questions: loaded, errors } = parseQuestions(JSON.parse(await file.text()))
      if (errors.length > 0) {
        setIoErrors([`${file.name} に誤りがあるため、読み込みませんでした`, ...errors.slice(0, 10)])
        return
      }
      setQuestions([...questions, ...withUniqueIds(questions, loaded)])
      setNotice(`${file.name} から${loaded.length}問を追加しました`)
    } catch {
      setIoErrors([`${file.name} は JSON ファイルとして読めませんでした`])
    }
  }

  const editing = editingIndex === null ? null : questions[editingIndex]

  return (
    <div className="editor">
      <div className="editor-header">
        <h1>問題エディタ</h1>
        <button className="secondary-button" onClick={onBack}>
          メニューに戻る
        </button>
      </div>

      <section className="editor-card">
        <h2>{editing !== null ? `${editingIndex! + 1}問目を編集` : '問題を追加'}</h2>
        <QuestionForm
          key={formKey}
          editing={editing}
          onSubmit={handleSubmit}
          onCancel={resetForm}
        />
      </section>

      {notice !== '' && <p className="editor-notice">{notice}</p>}

      <section className="editor-card">
        <h2>作った問題({questions.length}問)</h2>
        {questions.length === 0 ? (
          <p className="editor-empty">まだ問題がありません。上のフォームから追加してください</p>
        ) : (
          <ol className="question-list">
            {questions.map((q, i) => (
              <li
                key={q.id}
                className={i === editingIndex ? 'question-item editing' : 'question-item'}
              >
                <div className="question-item-text">
                  <span>{previewText(q, 30)}</span>
                  <span className="question-item-answer">正解:{q.choices[q.answerIndex]}</span>
                  {/* 出典は開発用(公開版の一覧には出さない) */}
                  {import.meta.env.DEV && sourceLabel(q) !== null && (
                    <span className="question-item-answer">{sourceLabel(q)}</span>
                  )}
                </div>
                <div className="question-item-buttons">
                  <button className="secondary-button" onClick={() => startEdit(i)}>
                    編集
                  </button>
                  <button className="secondary-button" onClick={() => remove(i)}>
                    削除
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
        <div className="menu-buttons">
          <button className="primary-button" disabled={questions.length === 0} onClick={onPlay}>
            この問題で遊ぶ
          </button>
        </div>
      </section>

      <section className="editor-card">
        <h2>ファイルに保存・読み込み</h2>
        <label className="form-field">
          <span className="form-label">保存するファイル名</span>
          <input type="text" value={fileName} onChange={(e) => setFileName(e.target.value)} />
        </label>
        <div className="menu-buttons">
          <button className="primary-button" disabled={questions.length === 0} onClick={exportJson}>
            JSON を保存
          </button>
          <button className="secondary-button" onClick={() => importInputRef.current?.click()}>
            JSON を読み込む(一覧に追加)
          </button>
          <button className="secondary-button danger" onClick={clearAll}>
            全部消す
          </button>
        </div>
        <input
          ref={importInputRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file !== undefined) importJson(file)
            e.target.value = ''
          }}
        />
        {ioErrors.length > 0 && (
          <ul className="form-errors">
            {ioErrors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
      </section>

      {/* 開発サーバー(npm run dev)のときだけ表示する。公開版では消える */}
      {import.meta.env.DEV && (
        <DevGenrePanel
          genres={genres}
          questions={questions}
          onOpen={(loaded) => {
            setQuestions(loaded)
            resetForm()
          }}
          onGenresChanged={onGenresChanged}
        />
      )}
    </div>
  )
}
