import { useState } from 'react'
import { type GameSettings, MODES } from '../settings'
import { GENRES } from '../quiz/genres'

type MenuScreenProps = {
  initialSettings: GameSettings // 最初に選ばれている設定(前回選んだもの)
  loading: boolean // 問題ファイルを読み込み中か
  error: string // 読み込みに失敗したときのメッセージ(なければ '')
  onStart: (settings: GameSettings) => void
}

// メニュー画面。対戦の形式とジャンルを選んで、ゲームを始める
export function MenuScreen({
  initialSettings,
  loading,
  error,
  onStart,
}: MenuScreenProps) {
  const [mode, setMode] = useState(initialSettings.mode)
  const [genreId, setGenreId] = useState(initialSettings.genreId)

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
          {GENRES.map((g) => (
            <button
              key={g.id}
              className={g.id === genreId ? 'option selected' : 'option'}
              onClick={() => setGenreId(g.id)}
            >
              <span className="option-name">{g.name}</span>
              <span className="option-desc">{g.description}</span>
            </button>
          ))}
        </div>
      </section>

      {error !== '' && <p className="menu-error">{error}</p>}

      <button
        className="primary-button"
        disabled={loading}
        onClick={() => onStart({ mode, genreId })}
      >
        {loading ? '読み込み中…' : 'ゲーム開始'}
      </button>
    </div>
  )
}
