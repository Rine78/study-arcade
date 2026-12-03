import { describe, test, expect } from 'vitest'
import { createArithmeticQuestion } from './arithmetic'

const TRIALS = 1000

// 問題文「〇〇の問題です。a op b は？」から、a・演算記号・b を取り出す
function parse(text: string): { a: number; op: string; b: number } {
  const match = text.match(/(\d+) (\S) (\d+) は？$/)
  if (match === null) throw new Error(`問題文の形が違います: ${text}`)
  return { a: Number(match[1]), op: match[2], b: Number(match[3]) }
}

// 問題文を読んで、本当の答えを計算する
function solve(text: string): number {
  const { a: x, op, b: y } = parse(text)
  if (op === '+') {
    return x + y
  } else if (op === '-') {
    return x - y
  } else if (op === '×') {
    return x * y
  } else if (op === '÷') {
    return x / y
  }
  throw new Error(`知らない演算です: ${op}`)
}

describe('createArithmeticQuestion', () => {
  test('渡した id がそのまま入る', () => {
    expect(createArithmeticQuestion('calc-1').id).toBe('calc-1')
  })

  test('answerIndex の選択肢が、問題文の正しい答えになっている', () => {
    for (let i = 0; i < TRIALS; i++) {
      const q = createArithmeticQuestion('calc')
      expect(q.choices[q.answerIndex]).toBe(String(solve(q.text)))
    }
  })

  test('割り算は必ず割り切れる', () => {
    for (let i = 0; i < TRIALS; i++) {
      const q = createArithmeticQuestion('calc')
      expect(Number.isInteger(solve(q.text))).toBe(true)
    }
  })

  test('選択肢は4つで、重複もマイナスもない', () => {
    for (let i = 0; i < TRIALS; i++) {
      const q = createArithmeticQuestion('calc')
      expect(q.choices.length).toBe(4)
      expect(new Set(q.choices).size).toBe(4)
      for (const choice of q.choices) {
        expect(Number(choice)).toBeGreaterThanOrEqual(0)
      }
    }
  })

  test('4種類の演算がすべて出る', () => {
    const ops: string[] = []
    for (let i = 0; i < TRIALS; i++) {
      ops.push(parse(createArithmeticQuestion('calc').text).op)
    }
    for (const op of ['+', '-', '×', '÷']) {
      expect(ops).toContain(op)
    }
  })

  test('問題文の先頭に、演算の種類が書かれている', () => {
    const names: Record<string, string> = {
      '+': '足し算',
      '-': '引き算',
      '×': '掛け算',
      '÷': '割り算',
    }
    for (let i = 0; i < TRIALS; i++) {
      const text = createArithmeticQuestion('calc').text
      const { op } = parse(text)
      expect(text.startsWith(`${names[op]}の問題です。`)).toBe(true)
    }
  })

  test('正解の位置は1か所に偏らず、0〜3番目のすべてに来る', () => {
    const positions: number[] = []
    for (let i = 0; i < TRIALS; i++) {
      positions.push(createArithmeticQuestion('calc').answerIndex)
    }
    for (const index of [0, 1, 2, 3]) {
      expect(positions).toContain(index)
    }
  })
})
