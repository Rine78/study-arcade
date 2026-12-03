import { useEffect, useState } from 'react'
import { type Question, loadQuestions } from './quiz/question'
import { parseQuestions } from './quiz/validate'
import {
  type Genre,
  ARITHMETIC_GENRE,
  EDITOR_GENRE_ID,
  FILE_GENRE_ID,
  loadGenres,
} from './quiz/genres'
import { loadDraft } from './quiz/draft'
import { type GameSettings, DEFAULT_SETTINGS } from './settings'
import { MenuScreen } from './screens/MenuScreen'
import { GameScreen } from './screens/GameScreen'
import { EditorScreen } from './screens/EditorScreen'

// 遊んでいるゲームの情報。id は「もう一度遊ぶ」でゲームを作り直すための番号
type CurrentGame = {
  id: number
  settings: GameSettings
  questions: Question[]
}

// ゲーム中でないときに表示する画面
type Screen = 'menu' | 'editor'

// アプリ全体。メニュー・問題エディタ・ゲームの画面を切り替える
function App() {
  // 値があればゲーム画面。null なら screen の画面を表示する
  const [game, setGame] = useState<CurrentGame | null>(null)
  const [screen, setScreen] = useState<Screen>('menu')
  // 最後に選んだ設定(メニューに戻ったとき、前回の選択を残すため)
  const [lastSettings, setLastSettings] = useState(DEFAULT_SETTINGS)
  const [genres, setGenres] = useState<Genre[]>([ARITHMETIC_GENRE])
  const [draftCount, setDraftCount] = useState(() => loadDraft().length)
  // 「ファイルを読み込む」で読み込んだ問題
  const [loadedFile, setLoadedFile] = useState<{
    name: string
    questions: Question[]
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const showingMenu = game === null && screen === 'menu'

  // メニューを表示するたびに、ジャンルの一覧とエディタの問題数を読み直す
  // (開発中に問題エディタでジャンルを足したとき、すぐメニューに出るように)
  useEffect(() => {
    if (!showingMenu) return
    let cancelled = false
    setDraftCount(loadDraft().length)
    loadGenres()
      .then((list) => {
        if (!cancelled) setGenres(list)
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e))
      })
    // 片付け:読み込みが終わる前に画面が変わったら、結果を使わない
    return () => {
      cancelled = true
    }
  }, [showingMenu])

  // ジャンルの一覧を読み直す(問題エディタの開発用の欄で書き換えたとき)
  function reloadGenres() {
    loadGenres()
      .then(setGenres)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
  }

  // 選ばれたジャンルの問題を用意する
  async function prepareQuestions(genreId: string): Promise<Question[]> {
    if (genreId === EDITOR_GENRE_ID) {
      const draft = loadDraft()
      if (draft.length === 0) throw new Error('問題エディタに問題がありません')
      return draft
    }
    if (genreId === FILE_GENRE_ID) {
      if (loadedFile === null) throw new Error('問題ファイルを選んでください')
      return loadedFile.questions
    }
    const genre = genres.find((g) => g.id === genreId)
    if (genre === undefined) throw new Error('ジャンルが見つかりません')
    // file が null のジャンルは計算問題だけ(問題が0個なら、全部計算問題で埋まる)
    if (genre.file === null) return []
    const { questions, errors } = parseQuestions(
      await loadQuestions(genre.file),
    )
    if (errors.length > 0) {
      throw new Error(`問題ファイルに誤りがあります: ${errors.join(' / ')}`)
    }
    return questions
  }

  // メニューで「ゲーム開始」が押されたとき
  async function handleStart(settings: GameSettings) {
    setLastSettings(settings)
    setError('')
    setLoading(true)
    try {
      const questions = await prepareQuestions(settings.genreId)
      setGame({ id: Date.now(), settings, questions })
    } catch (e) {
      setError(e instanceof Error ? e.message : '問題を読み込めませんでした')
    } finally {
      setLoading(false)
    }
  }

  // メニューで手元のファイルが選ばれたとき
  async function handleLoadFile(file: File) {
    setError('')
    try {
      const { questions, errors } = parseQuestions(
        JSON.parse(await file.text()),
      )
      if (errors.length > 0) {
        setError(
          `${file.name} に誤りがあります: ${errors.slice(0, 5).join(' / ')}`,
        )
        return
      }
      if (questions.length === 0) {
        setError(`${file.name} に問題がありません`)
        return
      }
      setLoadedFile({ name: file.name, questions })
    } catch {
      setError(`${file.name} は JSON ファイルとして読めませんでした`)
    }
  }

  // 「もう一度遊ぶ」:id を変えると、React が GameScreen を最初から作り直す
  function handleRestart() {
    if (game === null) return
    setGame({ ...game, id: game.id + 1 })
  }

  if (game !== null) {
    return (
      <GameScreen
        key={game.id}
        settings={game.settings}
        questions={game.questions}
        onRestart={handleRestart}
        onBackToMenu={() => setGame(null)}
      />
    )
  }

  if (screen === 'editor') {
    return (
      <EditorScreen
        genres={genres}
        onBack={() => setScreen('menu')}
        onPlay={() => {
          // メニューに戻り、「問題エディタで作った問題」を選んだ状態にする
          setLastSettings({ ...lastSettings, genreId: EDITOR_GENRE_ID })
          setScreen('menu')
        }}
        onGenresChanged={reloadGenres}
      />
    )
  }

  return (
    <>
      <h1>クイズオセロ</h1>
      <MenuScreen
        // 設定が変わったらメニューを作り直し、選択を反映する
        key={`${lastSettings.mode}-${lastSettings.genreId}`}
        initialSettings={lastSettings}
        genres={genres}
        draftCount={draftCount}
        loadedFile={
          loadedFile === null
            ? null
            : { name: loadedFile.name, count: loadedFile.questions.length }
        }
        loading={loading}
        error={error}
        onStart={handleStart}
        onLoadFile={handleLoadFile}
        onOpenEditor={() => {
          setError('')
          setScreen('editor')
        }}
      />
    </>
  )
}

export default App
