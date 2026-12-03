function hash(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

export function makeAnswerCheck(id: string, answerText: string): string {
  return hash(`study-arcade:${id}:${answerText}`)
}

export function findAnswerIndex(
  id: string,
  choices: string[],
  answerCheck: string,
): number {
  const matches = choices
    .map((choice, i) => (makeAnswerCheck(id, choice) === answerCheck ? i : -1))
    .filter((i) => i >= 0)
  return matches.length === 1 ? matches[0] : -1
}
