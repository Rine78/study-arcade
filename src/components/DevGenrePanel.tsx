// 問題エディタの開発用の欄(npm run dev のときだけ表示する)
// - 既存のジャンルを開く / 今の一覧をジャンルとして保存する
// - ジャンル一覧の編集(名前・説明・id・並び順)

import { useState } from 'react'
import { type Question, loadQuestions } from '../quiz/question'
import {
  type GenreUpdate,
  isValidGenreId,
  parseQuestions,
  validateGenreUpdates,
} from '../quiz/validate'
import type { Genre } from '../quiz/genres'
import { devSaveGenre, devUpdateGenres } from '../quiz/devSave'

type DevGenrePanelProps = {
  genres: Genre[]
  questions: Question[] // エディタの今の一覧
  onOpen: (questions: Question[]) => void // ジャンルを開いたとき
  onGenresChanged: () => void // ジャンル一覧を書き換えたとき(親が読み直す)
}

export function DevGenrePanel({
  genres,
  questions,
  onOpen,
  onGenresChanged,
}: DevGenrePanelProps) {
  // 問題ファイルがあるジャンルだけ(組み込みの計算問題は除く)
  const fileGenres = genres.filter((g) => g.file !== null)
  const [openId, setOpenId] = useState(fileGenres[0]?.id ?? '')
  // id を変えた後などで、選んでいた id が一覧になければ先頭を選ぶ
  const selectedOpenId = fileGenres.some((g) => g.id === openId)
    ? openId
    : (fileGenres[0]?.id ?? '')
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  // ジャンル一覧の編集を保存したときのメッセージ(編集欄は保存後に作り直されるので、ここで持つ)
  const [listStatus, setListStatus] = useState('')

  // 既存のジャンルの問題を、エディタの一覧に読み込む
  async function openGenre() {
    setStatus('')
    setError('')
    const genre = fileGenres.find((g) => g.id === selectedOpenId)
    if (genre === undefined || genre.file === null) return
    if (
      questions.length > 0 &&
      !confirm(
        `今の一覧(${questions.length}問)を「${genre.name}」の問題で置き換えますか？`,
      )
    ) {
      return
    }
    try {
      const { questions: loaded, errors } = parseQuestions(
        await loadQuestions(genre.file),
      )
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
      setError(
        'id は半角の小文字英数字と - で入力してください(genres / arithmetic / editor / file は使えません)',
      )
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
      onGenresChanged()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <section className="editor-card dev-panel">
      <h2>開発用:公開するジャンルの管理</h2>
      <p className="form-hint">この欄は npm run dev のときだけ表示されます。</p>

      <h3>問題を開く・保存する</h3>
      <div className="form-field">
        <span className="form-label">既存のジャンルを開いて編集する</span>
        <div className="choice-row">
          <select value={selectedOpenId} onChange={(e) => setOpenId(e.target.value)}>
            {fileGenres.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}({g.id})
              </option>
            ))}
          </select>
          <button
            className="secondary-button"
            onClick={openGenre}
            disabled={fileGenres.length === 0}
          >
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
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>

      <div className="menu-buttons">
        <button className="primary-button" onClick={saveGenre}>
          ジャンルとして保存
        </button>
      </div>
      {status !== '' && <p className="editor-notice">{status}</p>}
      {error !== '' && <p className="menu-error">{error}</p>}

      {/* ジャンル一覧が変わったら作り直し、入力欄を最新の内容に戻す */}
      <GenreListEditor
        key={JSON.stringify(fileGenres)}
        genres={fileGenres}
        onSaved={(message) => {
          setListStatus(message)
          onGenresChanged()
        }}
      />
      {listStatus !== '' && <p className="editor-notice">{listStatus}</p>}
    </section>
  )
}

// ---------- ジャンル一覧の編集(名前・説明・id・並び順) ----------

type GenreListEditorProps = {
  genres: Genre[] // 問題ファイルがあるジャンル(genres.json の順)
  onSaved: (message: string) => void
}

function GenreListEditor({ genres, onSaved }: GenreListEditorProps) {
  // 編集中の一覧。oldId に元の id を覚えておき、id を変えたかどうかを判断する
  const [rows, setRows] = useState<GenreUpdate[]>(() =>
    genres.map((g) => ({
      oldId: g.id,
      id: g.id,
      name: g.name,
      description: g.description,
    })),
  )
  const [errors, setErrors] = useState<string[]>([])

  // index 番目の行の、1つの項目だけを書き換える
  function updateRow(index: number, field: 'id' | 'name' | 'description', value: string) {
    setRows(rows.map((r, i) => (i === index ? { ...r, [field]: value } : r)))
  }

  // index 番目の行を、上(-1)か下(+1)の行と入れ替える
  function move(index: number, delta: -1 | 1) {
    const target = index + delta
    if (target < 0 || target >= rows.length) return
    const next = [...rows]
    ;[next[index], next[target]] = [next[target], next[index]]
    setRows(next)
  }

  async function save() {
    // 送る前に、画面の側でも確かめる(開発サーバーの側でも同じ確認をする)
    const current = genres.map((g) => ({
      id: g.id,
      name: g.name,
      description: g.description,
      file: g.file ?? g.id,
    }))
    const found = validateGenreUpdates(current, rows)
    if (found.length > 0) {
      setErrors(found)
      return
    }
    const renamed = rows.filter((r) => r.id !== r.oldId)
    if (
      renamed.length > 0 &&
      !confirm(
        `次の id を変更し、問題ファイルの名前も変えます。よろしいですか？\n${renamed
          .map((r) => `${r.oldId} → ${r.id}`)
          .join('\n')}`,
      )
    ) {
      return
    }
    setErrors([])
    try {
      // 親がジャンル一覧を読み直すと、この部品は作り直される
      onSaved(await devUpdateGenres(rows))
    } catch (e) {
      setErrors([e instanceof Error ? e.message : String(e)])
    }
  }

  if (genres.length === 0) return null

  return (
    <div className="genre-list-editor">
      <h3>ジャンル一覧の編集(名前・説明・id・並び順)</h3>
      <p className="form-hint">
        上から順にメニューに表示されます(計算問題は常に最後)。id を変えると、問題ファイルの名前も変わります。
      </p>
      <ol className="genre-rows">
        {rows.map((row, i) => (
          <li key={row.oldId} className="genre-row">
            <div className="genre-row-fields">
              <label className="form-field">
                <span className="form-label">
                  id{row.id !== row.oldId && `(元は ${row.oldId})`}
                </span>
                <input
                  type="text"
                  value={row.id}
                  onChange={(e) => updateRow(i, 'id', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span className="form-label">名前</span>
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) => updateRow(i, 'name', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span className="form-label">説明</span>
                <input
                  type="text"
                  value={row.description}
                  onChange={(e) => updateRow(i, 'description', e.target.value)}
                />
              </label>
            </div>
            <div className="genre-row-buttons">
              <button
                className="secondary-button"
                disabled={i === 0}
                onClick={() => move(i, -1)}
                aria-label="上へ"
              >
                ↑
              </button>
              <button
                className="secondary-button"
                disabled={i === rows.length - 1}
                onClick={() => move(i, 1)}
                aria-label="下へ"
              >
                ↓
              </button>
            </div>
          </li>
        ))}
      </ol>
      {errors.length > 0 && (
        <ul className="form-errors">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      <div className="menu-buttons">
        <button className="primary-button" onClick={save}>
          ジャンル一覧を保存
        </button>
      </div>
    </div>
  )
}
