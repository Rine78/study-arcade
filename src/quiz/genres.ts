// 問題のジャンル
// ジャンルの一覧は public/questions/genres.json に書く
// (開発サーバーで動かしているときは、問題エディタの「ジャンルとして保存」で自動で追加される)

import { parseGenreList } from './validate'

export type Genre = {
  id: string
  name: string // メニューに表示する名前
  description: string // メニューに表示する説明
  file: string | null // public/questions/ の中のファイル名(拡張子なし)。null なら計算問題だけ
}

// 問題ファイルを使わない、組み込みのジャンル
export const ARITHMETIC_GENRE: Genre = {
  id: 'arithmetic',
  name: '計算問題',
  description: '四則演算の問題だけで遊びます',
  file: null,
}

// メニューの特別なジャンル(問題エディタで作った問題 / 手元のファイル)
export const EDITOR_GENRE_ID = 'editor'
export const FILE_GENRE_ID = 'file'

// genres.json を読み込み、組み込みのジャンルを最後に足した一覧を返す
export async function loadGenres(): Promise<Genre[]> {
  const url = `${import.meta.env.BASE_URL}questions/genres.json`
  // 開発中にジャンルを足したとき、古い一覧が使われないように、キャッシュを使わない
  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(`ジャンル一覧の読み込みに失敗しました: ${url} (${response.status})`)
  }
  const { genres, errors } = parseGenreList(await response.json())
  if (errors.length > 0) {
    throw new Error(`genres.json に誤りがあります: ${errors.join(' / ')}`)
  }
  return [...genres, ARITHMETIC_GENRE]
}
