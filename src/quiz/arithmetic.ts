import { type Question } from './question'
import { randomInt, shuffle } from './random'

// 演算記号と、その日本語の名前
const OPERATOR_NAMES: Record<string, string> = {
  '+': '足し算',
  '-': '引き算',
  '×': '掛け算',
  '÷': '割り算',
}

export function createArithmeticQuestion(id: string): Question {
  const operators = ['+', '-', '×', '÷']
  const op = operators[randomInt(0, 3)]
  let a = 0
  let b = 0
  let answer = 0
  switch (op) {
    case '+':
      a = randomInt(1, 99)
      b = randomInt(1, 99)
      answer = a + b
      break
    case '-':
      a = randomInt(10, 99)
      b = randomInt(1, a)
      answer = a - b
      break
    case '×':
      a = randomInt(2, 19)
      b = randomInt(2, 9)
      answer = a * b
      break
    case '÷':
      answer = randomInt(2, 9)
      b = randomInt(2, 9)
      a = b * answer
      break
  }
  const choices: number[] = []
  choices.push(answer)
  while (choices.length <= 3) {
    const wrong = answer + (randomInt(0, 20) - 10)
    if (!choices.includes(wrong) && wrong >= 0) {
      choices.push(wrong)
    }
  }
  const newChoices = shuffle(choices)
  const answerIndex = newChoices.indexOf(answer)
  return {
    id: id,
    // 先頭に演算の種類を付ける(マスの情報では先頭だけ見えるので、何の計算かが分かるように)
    text: `${OPERATOR_NAMES[op]}の問題です。${a} ${op} ${b} は？`,
    choices: newChoices.map((n) => String(n)),
    answerIndex: answerIndex,
  }
}
