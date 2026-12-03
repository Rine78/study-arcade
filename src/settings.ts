// メニュー画面で選ぶ設定

// 対戦の形式。cpu: CPU と対戦、pvp: 1つの端末を2人で交代して使う
export type GameMode = 'cpu' | 'pvp'

export type GameSettings = {
  mode: GameMode
  genreId: string // 問題のジャンル(genres.ts の id)
}

// メニュー画面に並べる対戦の形式
export const MODES: { id: GameMode; name: string; description: string }[] = [
  {
    id: 'cpu',
    name: 'CPU と対戦',
    description: 'あなたが黒(先手)、CPU が白(後手)です',
  },
  {
    id: 'pvp',
    name: '2人で対戦',
    description: '1つの画面を、2人で交代しながら使います',
  },
]

export const DEFAULT_SETTINGS: GameSettings = { mode: 'cpu', genreId: 'sample' }
