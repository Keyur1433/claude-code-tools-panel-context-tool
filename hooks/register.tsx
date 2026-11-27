import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { ContextView } from '../types'
import { cellWidths, fmtTokens } from './bar'

const isOpen = atom({ plugin: 'tools-view', key: 'isOpen' } as const, false)
const active = atom({ plugin: 'tools-view', key: 'active' } as const, 'context')
const context = atom({ plugin: 'tools-view', key: 'context' } as const, null)

const PALETTE = ['#6eaaff', '#78d2ff', '#5adc82', '#c88cff', '#fac850', '#ff8c6e', '#ff6e9b', '#9bd65a']
const FREE = '#3a4150'
const BUFFER = '#6b7385'
const PANEL = 60
const ACCENT = '#e0825a'
const HOVER = '#ffb48f'

const colorOf = (kind: string, index: number) =>
  kind === 'free' ? FREE : kind === 'buffer' ? BUFFER : PALETTE[index % PALETTE.length]

async function loadContext($: any) {
  const { context: usage } = await $.session.usage({ breakdown: 'summary' })
  const breakdown = usage.breakdown
  if (!breakdown) return

  const view: ContextView = {
    // Deferred rows are not in the window, so they are not part of the bar.
    segments: breakdown.categories
      .filter((row: any) => row.kind !== 'deferred' && row.tokens > 0)
      .map((row: any) => ({ name: row.name, tokens: row.tokens, kind: row.kind })),
    max: breakdown.rawMaxTokens,
    used: breakdown.totalTokens,
    percent: breakdown.percentage,
  }
  await update($, context, () => view)
}

// Runs a tab's loader on open/refresh. Add a tab: one case here and one entry in SECTIONS.
async function loadSection($: any, id: string) {
  if (id === 'context') await loadContext($)
}

async function openView($: any) {
  await update($, isOpen, () => true)
  await loadSection($, await read($, active))
}

// `view` draws a tab's body from the values its loader stored.
const SECTIONS = [
  {
    id: 'context',
    title: 'Context',
    view: (width: number, ui: any, view: ContextView | null) => {
      const { Box, Text } = ui
      if (!view) return <Text dimColor>Loading…</Text>

      const label = ` ${view.percent}% · ${fmtTokens(view.used)}/${fmtTokens(view.max)}`
      const cells = cellWidths(view.segments.map(segment => segment.tokens), view.max, Math.max(10, width - label.length))

      return (
        <Box flexDirection="column">
          <Box marginTop={1}>
            {view.segments.map((segment, index) => (
              <Text color={colorOf(segment.kind, index)}>{'█'.repeat(cells[index] ?? 0)}</Text>
            ))}
            <Text dimColor>{label}</Text>
          </Box>
          <Box flexDirection="column" marginTop={1}>
            {view.segments.map((segment, index) => (
              <Text>
                <Text color={colorOf(segment.kind, index)}>■ </Text>
                <Text dimColor>
                  {segment.name} {fmtTokens(segment.tokens)} {Math.round((segment.tokens / view.max) * 100)}%
                </Text>
              </Text>
            ))}
          </Box>
        </Box>
      )
    },
  },
]

export const register: Register = on => {
  // Keep the open view fresh without polling.
  on('turn.complete', async ($, e, next) => {
    if (await read($, isOpen)) {
      await loadSection($, await read($, active))
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)

    const ui = $.ui.resolve(e)
    const { Box, Button, Text } = ui
    const chip = (
      <Text backgroundColor={ACCENT} color="#1a1a1a" bold hover={{ scope: 'tools-chip', backgroundColor: HOVER }}>
        {' Tools '}
      </Text>
    )

    if (!(await read($, isOpen))) {
      return (
        <Box justifyContent="flex-end">
          <Button key="tools" onPress={() => openView($)}>{chip}</Button>
        </Box>
      )
    }

    const id = await read($, active)
    const section = SECTIONS.find(one => one.id === id) ?? SECTIONS[0]!
    const panel = Math.min(PANEL, e.props.bodyColumns)

    return (
      <Box justifyContent="flex-end">
        <Box flexDirection="column" borderStyle="round" borderColor={ACCENT} paddingX={1} width={panel}>
          <Box columnGap={2}>
            <Button key="tools" onPress={() => update($, isOpen, () => false)}>{chip}</Button>
            {SECTIONS.map(one => (
              <Button
                key={`tab-${one.id}`}
                onPress={async () => {
                  await update($, active, () => one.id)
                  await loadSection($, one.id)
                }}
              >
                <Text underline={one.id === section.id} dimColor={one.id !== section.id}>{one.title}</Text>
              </Button>
            ))}
            <Button key="refresh" label="↻" onPress={() => loadSection($, section.id)} />
          </Box>
          {section.view(panel - 4, ui, await read($, context))}
        </Box>
      </Box>
    )
  })
}
