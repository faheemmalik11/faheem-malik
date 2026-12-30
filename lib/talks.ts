/** Seconds in a "m:ss" or "h:mm:ss" length, or null when it cannot be read. */
function lengthSeconds(length: string) {
  const parts = length.split(':').map(Number)
  if (parts.some(Number.isNaN)) return null
  return parts.reduce((total, part) => total * 60 + part, 0)
}

/** "1:36" as an ISO 8601 duration, for <time dateTime>. */
export function isoDuration(length: string) {
  const seconds = lengthSeconds(length)
  if (seconds === null) return undefined
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${seconds % 60}S`
}
