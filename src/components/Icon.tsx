const paths = {
  bag: 'M5 8h14l1 13H4L5 8Zm4 0V6a3 3 0 0 1 6 0v2',
  heart: 'M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20Z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 5 5',
  close: 'M5 5l14 14M19 5 5 19',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  left: 'M14 5l-7 7 7 7',
  right: 'M10 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  check: 'M4 12.5 9.5 18 20 6.5',
  lock: 'M6 11h12v9H6v-9Zm2.5 0V8a3.5 3.5 0 0 1 7 0v3',
  copy: 'M9 9h11v11H9V9Zm-4 6H4V4h11v1',
  ticket: 'M3 7h18v4a1.5 1.5 0 0 0 0 3v3H3v-3a1.5 1.5 0 0 0 0-3V7Zm11 0v10',
  download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  share: 'M12 15V4m-4 4 4-4 4 4M5 13v7h14v-7',
  alert: 'M12 8v5m0 3.5v.01M12 3 2.5 20h19L12 3Z',
} as const

export type IconName = keyof typeof paths

export function Icon({ name, size = 22, filled = false }: { name: IconName; size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
      <path d={paths[name]} />
    </svg>
  )
}
