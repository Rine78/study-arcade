import { useEffect, useRef, useState } from 'react'
import { type Question, loadQuestions, previewText } from '../quiz/question'
import { isValidGenreId, parseQuestions } from '../quiz/validate'
import type { Genre } from '../quiz/genres'
import { loadDraft, saveDraft } from '../quiz/draft'
import { devSaveGenre } from '../quiz/devSave'
import { QuestionForm, newQuestionId } from '../components/QuestionForm'

type EditorScreenProps = {
  genres: Genre[]
  onBack: () => void // 「メニューに戻る」
  onPlay: () => void // 「この問題で遊ぶ」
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
export function EditorScreen({ genres, onBack, onPlay }: EditorScreenProps) {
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
    const blob = new Blob([JSON.stringify(questions, null, 2) + '\n'], {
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
        />
      )}
    </div>
  )
}

// ---------- 開発者用:ジャンルを開く・保存する ----------

type DevGenrePanelProps = {
  genres: Genre[]
  questions: Question[]
  onOpen: (questions: Question[]) => void
}

function DevGenrePanel({ genres, questions, onOpen }: DevGenrePanelProps) {
  // 問題ファイルがあるジャンルだけ(組み込みの計算問題は除く)
  const fileGenres = genres.filter((g) => g.file !== null)
  const [openId, setOpenId] = useState(fileGenres[0]?.id ?? '')
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  // 既存のジャンルの問題を、エディタの一覧に読み込む
  async function openGenre() {
    setStatus('')
    setError('')
    const genre = fileGenres.find((g) => g.id === openId)
    if (genre === undefined || genre.file === null) return
    if (
      questions.length > 0 &&
      !confirm(`今の一覧(${questions.length}問)を「${genre.name}」の問題で置き換えますか？`)
    ) {
      return
    }
    try {
      const { questions: loaded, errors } = parseQuestions(await loadQuestions(genre.file))
      if (errors.length > 0) {
        setError(`問題ファイルに誤りがあります: ${errors.slice(0, 5).join(' / ')}`)
        return
      }
      onOpen(loaded)
      // 保存するときに同じジャンルへ上書きできるよう、入力欄にも入れておく
      setId(genre.id)
      setName(genre.name)
      setDescription(genre.description)
      setStatus(`「${genre.name}」の問題(${loaded.length}問)を読み込みました`)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  // 今の一覧を、公開用のジャンルとして public/questions/ に保存する
  async function saveGenre() {
    setStatus('')
    setError('')
    if (!isValidGenreId(id)) {
      setError('id は半角の小文字英数字と - で入力してください(genres / arithmetic / editor / file は使えません)')
      return
    }
    if (name.trim() === '') {
      setError('名前を入力してください')
      return
    }
    if (questions.length === 0) {
      setError('問題が1問もありません')
      return
    }
    try {
      await devSaveGenre({ id, name, description, file: id }, questions)
      setStatus(
        `public/questions/${id}.json に保存し、ジャンル一覧(genres.json)に登録しました。コミットして push すると公開版にも出ます`,
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <section className="editor-card dev-panel">
      <h2>開発用:公開するジャンルの管理</h2>
      <p className="form-hint">この欄は npm run dev のときだけ表示されます。</p>

      <div className="form-field">
        <span className="form-label">既存のジャンルを開いて編集する</span>
        <div className="choice-row">
          <select value={openId} onChange={(e) => setOpenId(e.target.value)}>
            {fileGenres.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}({g.id})
              </option>
            ))}
          </select>
          <button className="secondary-button" onClick={openGenre} disabled={fileGenres.length === 0}>
            開く
          </button>
        </div>
      </div>

      <label className="form-field">
        <span className="form-label">id(ファイル名になる。例:ap、math-basic)</span>
        <input type="text" value={id} onChange={(e) => setId(e.target.value)} />
      </label>
      <label className="form-field">
        <span className="form-label">名前(メニューに表示)</span>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="form-field">
        <span className="form-label">説明(メニューに表示)</span>
        <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>

      <div className="menu-buttons">
        <button className="primary-button" onClick={saveGenre}>
          ジャンルとして保存
        </button>
      </div>
      {status !== '' && <p className="editor-notice">{status}</p>}
      {error !== '' && <p className="menu-error">{error}</p>}
    </section>
  )
}
