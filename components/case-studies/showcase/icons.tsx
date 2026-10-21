// Hairline outline icons on a 20-unit grid, drawn for this set so every case study shares
// one line weight instead of mixing icon libraries.
const paths = {
  file: 'M5 2.5h5.5L14 6v11.5H5zM10.5 2.5V6H14M7.5 10h4M7.5 13h4',
  sparkle:
    'M9 3.5l1.4 3.6 3.6 1.4-3.6 1.4L9 13.5l-1.4-3.6L4 8.5l3.6-1.4zM14.5 12.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z',
  bank: 'M3 8h14M10 3.5 3 8M10 3.5 17 8M5 8v6M8.5 8v6M11.5 8v6M15 8v6M3 16.5h14',
  check: 'M4 10.5l3.5 3.5L16 5.5',
  link: 'M8.5 11.5l3-3M7 9.5l-1.8 1.8a2.5 2.5 0 0 0 3.5 3.5L10.5 13M13 10.5l1.8-1.8a2.5 2.5 0 0 0-3.5-3.5L9.5 7',
  upload: 'M10 13.5V4M6.5 7.5 10 4l3.5 3.5M4 13.5v2.5h12v-2.5',
  queue: 'M4 5.5c0-1.1 2.7-2 6-2s6 .9 6 2-2.7 2-6 2-6-.9-6-2zM4 5.5v4.5c0 1.1 2.7 2 6 2s6-.9 6-2V5.5M4 10v4.5c0 1.1 2.7 2 6 2s6-.9 6-2V10',
  film: 'M3.5 4.5h13v11h-13zM3.5 8h13M3.5 12h13M7 4.5v11M13 4.5v11',
  play: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM8.5 7.2v5.6L13 10z',
  chart: 'M4 16.5h12M6 14V10M10 14V6M14 14v-5.5',
  user: 'M10 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4.5 16.5c.6-2.8 2.8-4.5 5.5-4.5s4.9 1.7 5.5 4.5',
  mail: 'M3.5 5h13v10h-13zM3.5 5.5 10 10.5l6.5-5',
  shield: 'M10 2.8 15.5 5v4.6c0 3.3-2.3 5.9-5.5 7.2-3.2-1.3-5.5-3.9-5.5-7.2V5z',
  ball: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM10 6.8l2.6 1.9-1 3h-3.2l-1-3zM10 3v3.8M12.6 8.7l3.9-1.1M11.6 11.7l2.3 3.6M8.4 11.7l-2.3 3.6M7.4 8.7 3.5 7.6',
} as const

export type IconName = keyof typeof paths

export function Icon({ name, className = 'size-4' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
