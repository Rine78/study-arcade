// 問題のジャンルの一覧
// ジャンルを増やすときは、public/questions/ に JSON ファイルを置き、ここに1行足す

export type Genre = {
  id: string
  name: string // メニューに表示する名前
  description: string // メニューに表示する説明
  file: string | null // public/questions/ の中のファイル名(拡張子なし)。null なら計算問題だけ
}

export const GENRES: Genre[] = [
  {
    id: 'sample',
    name: 'サンプル',
    description: 'IT の問題と計算問題(問題が足りない分は計算問題になります)',
    file: 'sample',
  },
  {
    id: 'arithmetic',
    name: '計算問題',
    description: '四則演算の問題だけで遊びます',
    file: null,
  },
]

export function findGenre(id: string): Genre | undefined {
  return GENRES.find((genre) => genre.id === id)
}
