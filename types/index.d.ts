export type Segment = { name: string; tokens: number; kind: 'used' | 'free' | 'buffer' }
export type ContextView = { segments: Segment[]; max: number; used: number; percent: number }

declare module 'claude-code' {
  interface PluginState {
    'tools-view': { isOpen: boolean; active: string; context: ContextView | null }
  }
}
