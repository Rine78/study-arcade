import { useState } from 'react'
import { type Question, loadQuestions } from './quiz/question'
import { findGenre } from './quiz/genres'
import { type GameSettings, DEFAULT_SETTINGS } from './settings'
import { MenuScreen } from './screens/MenuScreen'
import { GameScreen } from './screens/GameScreen'

// 遊んでいるゲームの情報。id は「もう一度遊ぶ」でゲームを作り直すための番号
type CurrentGame = {
  id: number
  settings: GameSettings
  questions: Question[]
}

// アプリ全体。メニュー画面とゲーム画面を切り替える
function App() {
  // null ならメニュー画面、値があればゲーム画面を表示する
  const [game, setGame] = useState<CurrentGame | null>(null)
  // 最後に選んだ設定(メニューに戻ったとき、前回の選択を残すため)
  const [lastSettings, setLastSettings] = useState(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // メニューで「ゲーム開始」が押されたとき。問題を読み込んでからゲーム画面へ
  async function handleStart(settings: GameSettings) {
    setLastSettings(settings)
    setError('')
    const genre = findGenre(settings.genreId)
    if (genre === undefined) {
      setError('ジャンルが見つかりません')
      return
    }
    setLoading(true)
    try {
      // file が null のジャンルは計算問題だけ(問題が0個なら、全部計算問題で埋まる)
      const questions = genre.file === null ? [] : await loadQuestions(genre.file)
      setGame({ id: Date.now(), settings, questions })
    } catch {
      setError('問題ファイルを読み込めませんでした')
    } finally {
      setLoading(false)
    }
  }

  // 「もう一度遊ぶ」:id を変えると、React が GameScreen を最初から作り直す
  function handleRestart() {
    if (game === null) return
    setGame({ ...game, id: game.id + 1 })
  }

  return (
    <>
      {/* タイトルはメニュー画面のときだけ表示する */}
      {game === null && <h1>Study Arcade</h1>}
      {game === null ? (
        <MenuScreen
          initialSettings={lastSettings}
          loading={loading}
          error={error}
          onStart={handleStart}
        />
      ) : (
        <GameScreen
          key={game.id}
          settings={game.settings}
          questions={game.questions}
          onRestart={handleRestart}
          onBackToMenu={() => setGame(null)}
        />
      )}
    </>
  )
}

export default App
