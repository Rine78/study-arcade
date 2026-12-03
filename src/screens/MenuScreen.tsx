import { useRef, useState } from 'react'
import { type GameSettings, MODES } from '../settings'
import { type Genre, EDITOR_GENRE_ID, FILE_GENRE_ID } from '../quiz/genres'

type MenuScreenProps = {
  initialSettings: GameSettings // 最初に選ばれている設定(前回選んだもの)
  genres: Genre[] // 選べるジャンル(genres.json と組み込みのもの)
  draftCount: number // 問題エディタで作った問題の数
  loadedFile: { name: string; count: number } | null // 読み込んだファイル(なければ null)
  loading: boolean // 問題ファイルを読み込み中か
  error: string // 失敗したときのメッセージ(なければ '')
  onStart: (settings: GameSettings) => void
  onLoadFile: (file: File) => void // 手元のファイルが選ばれたとき
  onOpenEditor: () => void
}

// メニュー画面。対戦の形式とジャンルを選んで、ゲームを始める
export function MenuScreen({
  initialSettings,
  genres,
  draftCount,
  loadedFile,
  loading,
  error,
  onStart,
  onLoadFile,
  onOpenEditor,
}: MenuScreenProps) {
  const [mode, setMode] = useState(initialSettings.mode)
  const [chosenGenreId, setGenreId] = useState(initialSettings.genreId)
  // 選んでいたジャンルが一覧にない(消した・名前を変えた)ときは、先頭のジャンルを選ぶ
  const genreId =
    genres.some((g) => g.id === chosenGenreId) ||
    chosenGenreId === EDITOR_GENRE_ID ||
    chosenGenreId === FILE_GENRE_ID
      ? chosenGenreId
      : (genres[0]?.id ?? chosenGenreId)
  // 画面には出さないファイル選択の部品。useRef で、その部品を後から操作できるようにする
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 選択肢のカード1つ分(ジャンルの選択で何度も使うので関数にした)
  function genreOption(
    id: string,
    name: string,
    description: string,
    onClick: () => void,
    disabled = false,
  ) {
    return (
      <button
        key={id}
        className={id === genreId ? 'option selected' : 'option'}
        disabled={disabled}
        onClick={onClick}
      >
        <span className="option-name">{name}</span>
        <span className="option-desc">{description}</span>
      </button>
    )
  }

  return (
    <div className="menu">
      <section className="menu-section">
        <h2>対戦相手</h2>
        <div className="options">
          {MODES.map((m) => (
            <button
              key={m.id}
              className={m.id === mode ? 'option selected' : 'option'}
              onClick={() => setMode(m.id)}
            >
              <span className="option-name">{m.name}</span>
              <span className="option-desc">{m.description}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="menu-section">
        <h2>問題のジャンル</h2>
        <div className="options">
          {genres.map((g) =>
            genreOption(g.id, g.name, g.description, () => setGenreId(g.id)),
          )}
          {genreOption(
            EDITOR_GENRE_ID,
            `問題エディタで作った問題(${draftCount}問)`,
            draftCount > 0
              ? 'このブラウザの問題エディタで作った問題で遊びます'
              : 'まだ問題がありません。下の「問題エディタ」で作れます',
            () => setGenreId(EDITOR_GENRE_ID),
            draftCount === 0,
          )}
          {genreOption(
            FILE_GENRE_ID,
            'ファイルを読み込む',
            loadedFile !== null
              ? `${loadedFile.name}(${loadedFile.count}問)を読み込みました。もう一度押すと選び直せます`
              : '手元の問題ファイル(JSON)を選んで遊びます',
            () => {
              setGenreId(FILE_GENRE_ID)
              fileInputRef.current?.click() // ファイル選択の画面を開く
            },
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file !== undefined) onLoadFile(file)
              e.target.value = '' // 同じファイルをもう一度選べるようにする
            }}
          />
        </div>
      </section>

      {error !== '' && <p className="menu-error">{error}</p>}

      <div className="menu-buttons">
        <button
          className="primary-button"
          disabled={loading}
          onClick={() => onStart({ mode, genreId })}
        >
          {loading ? '読み込み中…' : 'ゲーム開始'}
        </button>
        <button className="secondary-button" onClick={onOpenEditor}>
          問題エディタ
        </button>
      </div>
    </div>
  )
}
