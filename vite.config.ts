import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs/promises'
import path from 'node:path'
import type { IncomingMessage } from 'node:http'
import {
  isValidGenreId,
  parseGenreList,
  parseQuestions,
  type GenreEntry,
} from './src/quiz/validate.ts'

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
            JSON.stringify(parsed.questions, null, 2) + '\n',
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
