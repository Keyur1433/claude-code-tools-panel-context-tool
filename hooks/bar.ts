// Splits `width` cells across segments by token share: every non-empty one gets at least 1 cell, free space absorbs the rest.
export function cellWidths(tokens: number[], max: number, width: number): number[] {
  if (max <= 0 || width <= 0) return tokens.map(() => 0)

  const cells = tokens.map(count => (count > 0 ? Math.max(1, Math.floor((count / max) * width)) : 0))
  let drift = width - cells.reduce((sum, cell) => sum + cell, 0)

  // Hand out (or take back) the leftover, biggest segments first.
  const order = cells.map((_, index) => index).sort((a, b) => tokens[b]! - tokens[a]!)
  for (let turn = 0; drift !== 0 && turn < width * 2; turn++) {
    const index = order[turn % order.length]!
    if (drift > 0) {
      cells[index]! += 1
      drift -= 1
    } else if (cells[index]! > 1) {
      cells[index]! -= 1
      drift += 1
    }
  }

  return cells
}

export function fmtTokens(count: number): string {
  if (count >= 1e6) return `${(count / 1e6).toFixed(1)}M`
  if (count >= 1e3) return `${(count / 1e3).toFixed(1)}k`

  return String(count)
}
