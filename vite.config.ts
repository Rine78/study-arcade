import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs/promises'
import path from 'node:path'
import type { IncomingMessage } from 'node:http'
import {
  isValidGenreId,
  parseGenreList,
  parseQuestions,
  validateGenreUpdates,
  toFileQuestion,
  type GenreEntry,
  type GenreUpdate,
} from './src/quiz/validate.ts'

// ファイルがあるかどうか
async function exists(file: string): Promise<boolean> {
  try {
    await fs.access(file)
    return true
  } catch {
    return false
  }
}

// ジャンル一覧の編集(名前・説明・id・並び順)を、public/questions/ に反映する
async function updateGenres(dir: string, updates: GenreUpdate[]): Promise<string> {
  const genresPath = path.join(dir, 'genres.json')
  const parsed = parseGenreList(JSON.parse(await fs.readFile(genresPath, 'utf-8')))
  if (parsed.errors.length > 0) {
    throw new Error(`genres.json に誤りがあります: ${parsed.errors.join(' / ')}`)
  }
  const current = parsed.genres
  const errors = validateGenreUpdates(current, updates)
  if (errors.length > 0) throw new Error(errors.join(' / '))

  // id が変わるジャンル(問題ファイルの名前も変える)
  const renames = updates
    .filter((u) => u.id !== u.oldId)
    .map((u) => ({
      from: current.find((g) => g.id === u.oldId)!.file,
      to: u.id,
    }))
  // 変えた後の名前が、名前を変えないジャンルのファイルや、関係ないファイルと重ならないか
  const leaving = new Set(renames.map((r) => r.from))
  for (const r of renames) {
    if (!leaving.has(r.to) && (await exists(path.join(dir, `${r.to}.json`)))) {
      throw new Error(`public/questions/${r.to}.json がすでにあります`)
    }
  }
  // 名前の入れ替え(a → b、b → a)にも対応するため、一度別の名前にしてから付け直す
  for (const r of renames) {
    await fs.rename(path.join(dir, `${r.from}.json`), path.join(dir, `${r.from}.json.renaming`))
  }
  for (const r of renames) {
    await fs.rename(path.join(dir, `${r.from}.json.renaming`), path.join(dir, `${r.to}.json`))
  }

  // 新しい並び順で genres.json を書く
  const next: GenreEntry[] = updates.map((u) => {
    const old = current.find((g) => g.id === u.oldId)!
    return {
      id: u.id,
      name: u.name.trim(),
      description: u.description.trim(),
      file: u.id !== u.oldId ? u.id : old.file,
    }
  })
  await fs.writeFile(genresPath, JSON.stringify(next, null, 2) + '\n', 'utf-8')

  const renamed = renames.map((r) => `${r.from}.json → ${r.to}.json`)
  return renamed.length > 0
    ? `ジャンル一覧を保存しました(ファイル名の変更: ${renamed.join('、')})`
    : 'ジャンル一覧を保存しました'
}

// 送られてきたデータ(本文)を、文字列として全部読む
function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => resolve(body))
    req.on('error', reject)
  })
}

// 開発サーバー専用:問題エディタの「ジャンルとして保存」を受け取り、
// public/questions/<id>.json を書き出して、genres.json に登録する
// (apply: 'serve' なので、npm run build で作る公開版には含まれない)
function devQuestionSaver(): Plugin {
  return {
    name: 'dev-question-saver',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev/save-genre', async (req, res) => {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end('POST だけ受け付けます')
          return
        }
        try {
          const { genre, questions } = JSON.parse(await readBody(req))
          if (
            typeof genre?.id !== 'string' ||
            !isValidGenreId(genre.id) ||
            typeof genre.name !== 'string' ||
            genre.name.trim() === ''
          ) {
            throw new Error('ジャンルの id か名前が正しくありません')
          }
          const parsed = parseQuestions(questions)
          if (parsed.errors.length > 0 || parsed.questions.length === 0) {
            throw new Error(`問題に誤りがあります: ${parsed.errors.join(' / ')}`)
          }

          const dir = path.resolve(server.config.root, 'public/questions')
          // 問題ファイルを書く(人が読みやすいように字下げする)
          await fs.writeFile(
            path.join(dir, `${genre.id}.json`),
            JSON.stringify(parsed.questions.map(toFileQuestion), null, 2) + '\n',
            'utf-8',
          )

          // genres.json に登録する(同じ id があれば上書き)
          const genresPath = path.join(dir, 'genres.json')
          let list: GenreEntry[] = []
          try {
            list = parseGenreList(
              JSON.parse(await fs.readFile(genresPath, 'utf-8')),
            ).genres
          } catch {
            list = []
          }
          const entry: GenreEntry = {
            id: genre.id,
            name: genre.name.trim(),
            description: typeof genre.description === 'string' ? genre.description.trim() : '',
            file: genre.id,
          }
          const index = list.findIndex((g) => g.id === entry.id)
          if (index >= 0) list[index] = entry
          else list.push(entry)
          await fs.writeFile(genresPath, JSON.stringify(list, null, 2) + '\n', 'utf-8')

          res.end(`public/questions/${genre.id}.json に保存しました`)
        } catch (e) {
          res.statusCode = 400
          res.end(e instanceof Error ? e.message : String(e))
        }
      })

      // ジャンル一覧の編集(名前・説明・id・並び順)
      server.middlewares.use('/__dev/update-genres', async (req, res) => {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end('POST だけ受け付けます')
          return
        }
        try {
          const { updates } = JSON.parse(await readBody(req))
          if (
            !Array.isArray(updates) ||
            !updates.every(
              (u) =>
                typeof u?.oldId === 'string' &&
                typeof u.id === 'string' &&
                typeof u.name === 'string' &&
                typeof u.description === 'string',
            )
          ) {
            throw new Error('送られてきたデータの形が正しくありません')
          }
          const dir = path.resolve(server.config.root, 'public/questions')
          res.end(await updateGenres(dir, updates))
        } catch (e) {
          res.statusCode = 400
          res.end(e instanceof Error ? e.message : String(e))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // .tsx ファイルの JSX を変換できるようにする
  plugins: [react(), devQuestionSaver()],
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  base: '/study-arcade/',
})
