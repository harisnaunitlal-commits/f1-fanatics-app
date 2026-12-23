// Turns the real province borders into SVG paths for the Christmas video.
//   node scripts/video-natal/build-map.mjs   -> docs/video-natal/map.js  (window.MAP)
// Sources: geoBoundaries MOZ ADM1 (ODbL) and the "Cidade de Maputo" relation from OpenStreetMap (© OpenStreetMap contributors).
import fs from 'node:fs'

const dir = 'docs/video-natal'
const gj = JSON.parse(fs.readFileSync(`${dir}/data/moz_adm1.geojson`, 'utf8'))
const ovp = JSON.parse(fs.readFileSync(`${dir}/data/maputo-cidade-overpass.json`, 'utf8'))

// Cidade de Maputo: stitch the outer ways of the relation into rings
const ways = ovp.elements[0].members.filter(m => m.type === 'way' && m.role !== 'inner' && m.geometry).map(m => m.geometry.map(p => [p.lon, p.lat]))
const rings = []
const pool = ways.map(w => [...w])
const same = (a, b) => Math.abs(a[0] - b[0]) < 1e-7 && Math.abs(a[1] - b[1]) < 1e-7
while (pool.length) {
  let ring = pool.shift()
  let grew = true
  while (grew && !same(ring[0], ring[ring.length - 1])) {
    grew = false
    for (let i = 0; i < pool.length; i++) {
      const w = pool[i]
      if (same(w[0], ring[ring.length - 1])) { ring = ring.concat(w.slice(1)); pool.splice(i, 1); grew = true; break }
      if (same(w[w.length - 1], ring[ring.length - 1])) { ring = ring.concat([...w].reverse().slice(1)); pool.splice(i, 1); grew = true; break }
    }
  }
  rings.push(ring)
}

const polysOf = f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(p => p[0])
const regions = gj.features.map(f => ({ name: f.properties.shapeName, rings: polysOf(f) }))
regions.push({ name: 'Cidade de Maputo', rings })

// bounding box → equirectangular projection scaled to a 1000-wide canvas
let minLon = 1e9, maxLon = -1e9, minLat = 1e9, maxLat = -1e9
for (const r of regions) for (const ring of r.rings) for (const [lon, lat] of ring) { minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon); minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat) }
const kx = Math.cos(((minLat + maxLat) / 2) * Math.PI / 180)
const W = 1000, scale = W / ((maxLon - minLon) * kx), H = (maxLat - minLat) * scale
const proj = ([lon, lat]) => [(lon - minLon) * kx * scale, (maxLat - lat) * scale]
const area = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; a += x1 * y2 - x2 * y1 } return a / 2 }
const centroid = pts => { let cx = 0, cy = 0, a = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; const k = x1 * y2 - x2 * y1; a += k; cx += (x1 + x2) * k; cy += (y1 + y2) * k } return [cx / (3 * a), cy / (3 * a)] }

// Douglas-Peucker
function simplify(pts, tol) {
  if (pts.length < 8) return pts
  const keepIdx = new Uint8Array(pts.length); keepIdx[0] = keepIdx[pts.length - 1] = 1
  let far = 0, fd = -1
  for (let i = 1; i < pts.length - 1; i++) { const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]); if (d > fd) { fd = d; far = i } }
  keepIdx[far] = 1
  const stack = [[0, far], [far, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop(); let max = 0, idx = -1
    const [x1, y1] = pts[a], [x2, y2] = pts[b]; const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1e-9
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / len; if (d > max) { max = d; idx = i } }
    if (max > tol && idx > 0) { keepIdx[idx] = 1; stack.push([a, idx], [idx, b]) }
  }
  return pts.filter((_, i) => keepIdx[i])
}

const out = regions.map(r => {
  const polys = r.rings.map(ring => ring.map(proj)).map(p => ({ p, a: Math.abs(area(p)) })).sort((a, b) => b.a - a.a)
  const keep = polys.filter((q, i) => i === 0 || q.a > 6) // drop tiny islets (smaller than a few pixels)
  // fewer points: the OpenStreetMap city border is far denser than a video needs
  const tol = r.name === 'Cidade de Maputo' ? 0.04 : 0.22
  for (const q of keep) q.p = simplify(q.p, tol)
  const d = keep.map(q => 'M' + q.p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + 'Z').join('')
  const c = centroid(keep[0].p)
  const xs = keep[0].p.map(p => p[0]), ys = keep[0].p.map(p => p[1])
  return { name: r.name, d, cx: +c[0].toFixed(1), cy: +c[1].toFixed(1), area: Math.round(keep[0].a), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(v => +v.toFixed(1)) }
})
const beira = proj([34.8389, -19.8436])
fs.writeFileSync(`${dir}/map.js`, 'window.MAP = ' + JSON.stringify({ w: W, h: +H.toFixed(1), regions: out, beira: beira.map(v => +v.toFixed(1)) }) + '\n')
console.log('canvas', W, 'x', H.toFixed(1), '| regioes:', out.length)
out.forEach(r => console.log(r.name.padEnd(18), 'centro', r.cx, r.cy, 'area', r.area, 'chars', r.d.length))
console.log('aneis da cidade:', rings.length, 'fechados:', rings.filter(r => same(r[0], r[r.length - 1])).length, '| Beira', beira.map(v => v.toFixed(0)))
