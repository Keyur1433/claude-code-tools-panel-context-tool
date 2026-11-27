import { test, expect } from 'claude-code/testing'

import { cellWidths, fmtTokens } from './bar'

test('cells always add up to the bar width', () => {
  const cells = cellWidths([8000, 12000, 500, 0, 179500], 200000, 60)

  expect(cells.reduce((sum, cell) => sum + cell, 0)).toBe(60)
  expect(cells[3]).toBe(0)
})

test('a tiny segment still gets one cell', () => {
  expect(cellWidths([10, 199990], 200000, 40)[0]).toBe(1)
})

test('token formatting', () => {
  expect(fmtTokens(950)).toBe('950')
  expect(fmtTokens(12500)).toBe('12.5k')
  expect(fmtTokens(1200000)).toBe('1.2M')
})
