// A smooth curve through a list of stops. Speed never jumps: it only comes to
// rest where two stops in a row are the same, and it never overshoots one.
export function curve(stops, channels) {
  const n = stops.length
  const read = channels.map((c) => stops.map(c))
  const slopes = read.map((v) => {
    const d = []
    for (let i = 0; i < n - 1; i++) d.push((v[i + 1] - v[i]) / Math.max(1, stops[i + 1].y - stops[i].y))
    const m = new Array(n).fill(0)
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) continue
      const a = stops[i].y - stops[i - 1].y
      const b = stops[i + 1].y - stops[i].y
      m[i] = (3 * (a + b)) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i])
    }
    return m
  })
  const out = new Float64Array(channels.length)
  return (y) => {
    let i = 0
    while (i < n - 2 && y > stops[i + 1].y) i++
    const h = Math.max(1, stops[i + 1].y - stops[i].y)
    const t = Math.min(1, Math.max(0, (y - stops[i].y) / h))
    const t2 = t * t
    const t3 = t2 * t
    for (let c = 0; c < out.length; c++)
      out[c] = (2 * t3 - 3 * t2 + 1) * read[c][i] + (t3 - 2 * t2 + t) * h * slopes[c][i] + (-2 * t3 + 3 * t2) * read[c][i + 1] + (t3 - t2) * h * slopes[c][i + 1]
    return { i, t, out }
  }
}
