/* the strip, its layers, and the way back from a place on it to the scan */
(async function () {
  const START = [308836, 59, 9200, 4860]                // the opening view: left, top, width, height on the strip
  const REPO = 'https://github.com/AndreasHad04/voluta-paris4', SCROLL = 'PHercParis4'
  const $ = id => document.getElementById(id)
  const got = async (url, tries = 4) => {              // a file that did not come is asked for again
    for (let i = 1; ; i++) {
      try {
        const r = await fetch(url)
        if (r.ok || r.status === 404) return r
        throw new Error(`${r.status} ${url}`)
      } catch (e) {
        if (i === tries) throw e
        await new Promise(ok => setTimeout(ok, 300 * 3 ** (i - 1)))
      }
    }
  }
  const [P, W, L, B] = await Promise.all(['turns.json', 'published.json', 'columns.json', 'band.json'].map(f => got(f).then(r => r.json())))
  const pxNode = P.step / P.shrink                     // picture pixels between two kept nodes
  const mul = P.mul || 1, off = P.off || 0             // the strip lies on a coarser level of the scan, people get full resolution coordinates
  const full = p => p.map(v => Math.round(v * mul + off))
  const turns = Object.entries(P.turns).map(([t, v]) => ({ t: +t, ...v, W: v.w * 16 / P.shrink, H: v.h * 16 / P.shrink })).sort((a, b) => b.t - a.t)
  const byNumber = Object.fromEntries(turns.map(v => [v.t, v]))

  const dzi = name => ({ Image: { xmlns: 'http://schemas.microsoft.com/deepzoom/2008', Url: name + '_files/', Format: 'jpg', Overlap: '0', TileSize: String(P.tile), Size: { Width: String(P.width), Height: String(P.height) } } })
  const viewer = OpenSeadragon({
    id: 'view', drawer: 'canvas', showNavigationControl: false, showNavigator: true, navigatorId: 'strip',
    maxZoomPixelRatio: 4, minZoomImageRatio: 0.9, visibilityRatio: 0.3, animationTime: 0.6, imageLoaderLimit: 12, maxImageCacheCount: 900,
    gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true }, gestureSettingsTouch: { clickToZoom: false, dblClickToZoom: true }
  })
  const add = o => new Promise((ok, no) => viewer.addTiledImage({ ...o, success: e => ok(e.item), error: no }))
  const scan = await add({ tileSource: dzi('scan') })
  const ink = await add({ tileSource: dzi('ink'), compositeOperation: 'multiply', opacity: 0.85 })

  const toView = (x, y) => scan.imageToViewportCoordinates(x, y)
  const toImage = p => scan.viewportToImageCoordinates(p)

  for (const v of turns) {
    const e = document.createElement('div')
    e.className = 'turn'
    e.textContent = v.t
    v.label = e
    viewer.addOverlay({ element: e, location: toView(v.x + 6, v.y), placement: OpenSeadragon.Placement.BOTTOM_LEFT, checkResize: false })
  }
  for (const v of turns) {                             // the black band says what it is
    const e = document.createElement('div')
    e.className = 'band'
    e.textContent = 'below: the lower part, no turn numbers'
    v.band = e
    viewer.addOverlay({ element: e, location: toView(v.x + v.W / 2, v.y + B[v.t] * pxNode), placement: OpenSeadragon.Placement.CENTER, checkResize: false })
  }
  for (const v of L.columns) {                         // a thin line at the left edge of each column of writing
    const e = document.createElement('div')
    e.className = 'col'
    e.innerHTML = `<span>column \u2212${v.c}</span>`
    v.line = e
    const a = toView(v.x, L.y), b = toView(v.x + v.w, L.y + L.h)
    viewer.addOverlay({ element: e, location: new OpenSeadragon.Rect(a.x, a.y, b.x - a.x, b.y - a.y) })
  }
  const steps = [[0.1, '1 mm'], [0.2, '2 mm'], [0.5, '5 mm'], [1, '1 cm'], [2, '2 cm'], [5, '5 cm'], [10, '10 cm'], [20, '20 cm'], [50, '50 cm'], [100, '1 m']]
  const labels = () => {
    const k = scan.viewportToImageZoom(viewer.viewport.getZoom(true))    // screen pixels a picture pixel
    for (const v of turns) v.label.style.visibility = v.W * k > 30 || (v.t % 10 === 0 && v.W * k > 2.6) ? 'visible' : 'hidden'
    for (const v of turns) v.band.style.visibility = 240 * k > 15 && v.W * k > 250 ? 'visible' : 'hidden'
    for (const v of L.columns) v.line.style.visibility = $('cols').checked && v.w * k > 46 ? 'visible' : 'hidden'
    const cm = k * 1e4 / P.um, [n, name] = steps.filter(s => s[0] * cm <= 170).pop() || steps[0]
    $('ruler').firstElementChild.style.width = n * cm + 'px'
    $('ruler').lastElementChild.textContent = name
  }
  viewer.addHandler('update-viewport', labels)

  const nodes = {}
  const keep = (box, key, make) => box[key] ||= make().catch(e => {      // and never remembered as missing
    delete box[key]
    throw e
  })
  const coords = t => keep(nodes, t, () => got(`coords/t${String(t).padStart(3, '0')}.bin`).then(r => r.arrayBuffer()).then(b => new Int16Array(b)))
  const cols = v => Math.ceil(v.w / 4)
  const rows = v => Math.ceil(v.h / 4)

  const grid = async v => ({ c: await coords(v.t), n: cols(v), m: rows(v), step: P.step })
  const further = (a, b) => a && b && a.map((q, k) => 2 * q - b[k])          // one step on in the same direction
  const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  // The sheet between four nodes in a row, t runs from the second to the third. A page keeps every fourth node of a turn, there it is bent like the nodes around it,
  // and past an edge it can go on a little, because the mesh has up to three more nodes there. With every node at hand it is straight, as in locate.py
  function between(four, t, kept, past) {
    let [a, b, c, d] = four
    if (!kept) return b && c && b.map((q, k) => q + t * (c[k] - q))
    if (!t) return b
    if (past && !b && t > 0.2) b = further(c, d)
    if (past && !c && t < 0.8) c = further(four[1], a)
    if (!b || !c) return null
    if (!a || apart(a, b) > 1.6 * P.step) a = further(b, c)
    if (!d || apart(c, d) > 1.6 * P.step) d = further(c, b)
    const w = [t * (2 * t - t * t - 1) / 2, (2 + t * t * (3 * t - 5)) / 2, t * (1 + t * (4 - 3 * t)) / 2, t * t * (t - 1) / 2]
    return b.map((q, k) => w[0] * a[k] + w[1] * q + w[2] * c[k] + w[3] * d[k])
  }
  function sheet(g, i, j, past) {                      // scan coordinate at row i and node j of a grid, whole or in between, null off the papyrus
    const i0 = Math.floor(i), j0 = Math.floor(j), around = [-1, 0, 1, 2], kept = g.step > 16
    const node = (a, b) => {
      const k = 3 * (a * g.n + b)
      return a >= 0 && b >= 0 && a < g.m && b < g.n && g.c[k] >= 0 ? [g.c[k], g.c[k + 1], g.c[k + 2]] : null
    }
    return between(around.map(a => between(around.map(b => node(i0 + a, j0 + b)), j - j0, kept, past)), i - i0, kept, past)
  }
  const place = (v, g, x, y, past) => sheet(g, (y - v.y) * P.shrink / g.step, (x - v.x) * P.shrink / g.step, past)      // scan coordinate at a picture pixel

  // At the rim of a hole the kept nodes don't reach a click. From the nearest one the sheet goes on straight, and the finer file says where it really is
  async function beside(v, x, y) {
    const g = await grid(v), i = (y - v.y) * P.shrink / g.step, j = (x - v.x) * P.shrink / g.step
    const node = (a, b) => {
      const k = 3 * (a * g.n + b)
      return a >= 0 && b >= 0 && a < g.m && b < g.n && g.c[k] >= 0 ? [g.c[k], g.c[k + 1], g.c[k + 2]] : null
    }
    let a = 0, b = 0, d = Infinity
    for (let m = Math.floor(i) - 1; m < i + 2; m++) {
      for (let n = Math.floor(j) - 1; n < j + 2; n++) if (node(m, n) && Math.hypot(m - i, n - j) < d) [a, b, d] = [m, n, Math.hypot(m - i, n - j)]
    }
    if (d === Infinity) return null
    const q = node(a, b), way = (one, other) => [[one, 1], [other, -1]].filter(([n]) => n && apart(n, q) < 1.6 * P.step).map(([n, s]) => n.map((c, k) => s * (c - q[k])))[0] || [0, 0, 0]
    const down = way(node(a + 1, b), node(a - 1, b)), right = way(node(a, b + 1), node(a, b - 1)), p = q.map((c, k) => c + (i - a) * down[k] + (j - b) * right[k])
    if (foot(v.t, full(p)[0])) return d < 1 ? { v, p, x, y, mm: d } : null      // the lower part has no finer file
    const w = await whole(v).catch(() => null), at = w && closest(w, p)
    if (!w) return d < 1 ? { v, p, x, y, mm: d } : null
    return at && at.mm < 0.25 ? { v, p: at.p, x, y, mm: at.mm } : null
  }
  async function find(x, y, hover) {
    const there = turns.filter(v => x >= v.x && x <= v.x + v.W && y >= v.y && y <= v.y + v.H)
    for (const past of hover ? [false, true] : [false]) {
      for (const v of there) {
        const p = place(v, await grid(v), x, y, past)
        if (p) return { v, p, x, y }
      }
    }
    if (hover) return null
    const near = await Promise.all(there.map(v => beside(v, x, y)))
    return near.filter(Boolean).sort((a, b) => a.mm - b.mm)[0] || null
  }

  const foot = (t, z) => z < (t < 69 ? 23000 : t < 86 ? 29000 : 41000)    // below that the turns sit on the wrong sheets
  let hover = 0
  new OpenSeadragon.MouseTracker({
    element: viewer.container,
    moveHandler: async e => {
      const q = toImage(viewer.viewport.pointFromPixel(e.position)), me = ++hover
      const f = await find(q.x, q.y, true)
      if (me !== hover) return
      const p = f && full(f.p)
      $('where').textContent = f ? `${foot(f.v.t, p[0]) ? 'lower part, not turn' : 'turn'} ${f.v.t}   z ${p[0]}  y ${p[1]}  x ${p[2]}` : ''
    }
  }).setTracking(true)

  let pin = null, asked = 0
  const link = f => {
    const u = new URL(location.href), p = full(f.p)
    u.hash = `z=${p[0]}&y=${p[1]}&x=${p[2]}&zoom=${viewer.viewport.getZoom().toPrecision(4)}&ink=${$('ink').value}&turn=${f.v.t}`
    return u.href
  }
  function show(f) {
    if (pin) viewer.removeOverlay(pin)
    pin = document.createElement('div')
    pin.className = 'pin'
    viewer.addOverlay({ element: pin, location: toView(f.x, f.y), checkResize: false })
    const mesh = `${SCROLL}_${f.mesh || 't' + String(f.v.t).padStart(3, '0')}`
    const at = full(f.p).join(', '), [r, c] = f.node || [Math.round((f.y - f.v.y) * P.shrink / 16), Math.round((f.x - f.v.x) * P.shrink / 16)], w = columnAt(f.x)
    $('card').innerHTML = `<b>${f.head || `Turn ${f.v.t}`}</b>${(f.lines || []).map(q => `<div>${q}</div>`).join('')}${!f.mesh && foot(f.v.t, full(f.p)[0]) ? '<div>This is the lower part of the scroll. The sheet belongs to another turn, so don\u2019t use the number here.</div>' : ''}<div>${f.mm > ON ? 'nearest place' : 'scan'} (z, y, x) <code>${at}</code></div>${!f.mesh && foot(f.v.t, full(f.p)[0]) ? `<div>mesh ${mesh.replace('_t', '_below_t')} in the archive of the lower part</div>` : `<div>mesh <a target="_blank" rel="noopener" href="${REPO}/tree/main/${f.mesh ? 'second_layers' : 'turns'}/${mesh}">${mesh}</a>, row ${r}, node ${c}</div>`}${w && !f.mesh && !foot(f.v.t, full(f.p)[0]) ? `<div>column of writing \u2212${w.c}, ${((f.x - w.x) * P.um / 1e4).toFixed(1)} cm from its left edge</div>` : ''}`
    for (const [name, text] of [['Copy coordinate', at], ['Copy link', link(f)]]) {
      const b = document.createElement('button')
      b.textContent = name
      b.onclick = () => navigator.clipboard.writeText(text).then(() => note('Copied'))
      $('card').append(b)
    }
    $('card').hidden = false
    history.replaceState(null, '', link(f))
  }
  viewer.addHandler('canvas-click', async e => {
    if (!e.quick) return
    const q = toImage(viewer.viewport.pointFromPixel(e.position)), me = ++asked, f = await find(q.x, q.y)
    if (me !== asked) return
    if (!f) return $('card').hidden = true
    show(f)
    if (foot(f.v.t, full(f.p)[0])) return
    const g = await whole(f.v).catch(() => null), b = g && closest(g, f.p)      // the finer file has the exact node and its mark
    if (me !== asked || !b || b.mm > 0.3) return
    show({ ...f, node: [Math.round(b.i), Math.round(b.j)], lines: g.mark[Math.round(b.i) * g.n + Math.round(b.j)] === 4 ? ['The number of the turn may be wrong here.'] : [] })
  })

  let timer
  const note = t => {
    $('note').textContent = t
    $('note').classList.add('on')
    clearTimeout(timer)
    timer = setTimeout(() => $('note').classList.remove('on'), Math.max(2600, 60 * t.length))
  }

  const toTurn = t => {
    const v = byNumber[t]
    if (!v) return note(`There are turns ${turns[turns.length - 1].t} to ${turns[0].t}`)
    viewer.viewport.fitBounds(scan.imageToViewportRectangle(v.x - 40, v.y - 260, v.W + 80, v.H + 330))
    history.replaceState(null, '', '#turn=' + t)
  }
  const ON = 0.08, VOXEL = P.um / P.shrink / 1000      // mm. Nearer than ON a place is on the sheet, the next sheet is 0.1 to 0.2 mm away
  function closest(g, p) {                             // the closest node of a grid, then the closest place between the nodes around it
    const c = g.c, far = (z, y, x) => (z - p[0]) ** 2 + (y - p[1]) ** 2 + (x - p[2]) ** 2
    let d = Infinity, m = -1
    for (let k = 0; k < c.length; k += 3) {
      if (c[k] < 0) continue
      const e = far(c[k], c[k + 1], c[k + 2])
      if (e < d) [d, m] = [e, k]
    }
    if (m < 0) return null
    const look = past => {
      let b = { d, i: Math.floor(m / 3 / g.n), j: m / 3 % g.n, p: [c[m], c[m + 1], c[m + 2]] }
      for (const s of [8, 64]) {                       // eighths of a step, then 64ths
        const { i, j } = b
        for (let u = -8; u <= 8; u++) {
          for (let w = -8; w <= 8; w++) {
            const q = sheet(g, i + u / s, j + w / s, past), e = q ? far(...q) : Infinity
            if (e < b.d) b = { d: e, i: i + u / s, j: j + w / s, p: q }
          }
        }
      }
      return { ...b, mm: Math.sqrt(b.d) * VOXEL }
    }
    const b = look(false), e = g.step > 16 && b.mm > ON ? look(true) : b
    return e.mm <= ON ? e : b                          // past an edge the sheet is a guess, it counts only when the place lies right on it
  }
  const onStrip = (v, g, b) => ({ x: v.x + b.j * g.step / P.shrink, y: v.y + b.i * g.step / P.shrink })
  function outside(g, p, q) {                          // is p further out than q, seen from the middle of this turn at that height
    let n = 0, y = 0, x = 0
    for (let k = 0; k < g.c.length; k += 3) {
      if (g.c[k] < 0 || Math.abs(g.c[k] - p[0]) > 60) continue
      n++
      y += g.c[k + 1]
      x += g.c[k + 2]
    }
    return Math.hypot(p[1] - y / n, p[2] - x / n) > Math.hypot(q[1] - y / n, q[2] - x / n)
  }
  const high = (v, p) => p[0] > v.z[0] - 300 && p[0] < v.z[1] + 300
  // The turns round about a place by their distance, on the kept nodes. Two turns lie about 0.08 mm apart or more for every turn between them,
  // so a turn that is far away also tells which others can't be near, and those are not loaded
  async function nearest(p, list) {
    const near = []
    let left = list.filter(v => high(v, p)), next = left[left.length >> 1]
    while (next) {
      const v = next, g = await grid(v), b = closest(g, p)
      if (b) near.push({ v, ...b, ...onStrip(v, g, b), out: outside(g, p, b.p) })
      near.sort((a, b) => a.mm - b.mm)
      left = left.filter(q => q !== v && near.every(a => 0.08 * (Math.abs(q.t - a.v.t) - 1) < a.mm + near[0].mm + 0.3))
      const guess = near.length ? near[0].v.t + (near[0].out ? 5 : -5) * near[0].mm : v.t      // about five turns to a millimetre
      next = left.sort((a, b) => Math.abs(a.t - guess) - Math.abs(b.t - guess))[0]
    }
    return near
  }

  // The finer files, where a page has them: every node of each turn, and one list of flat round patches of 16 x 16 steps that says which turns can't be near
  const unzip = async f => {
    const r = typeof DecompressionStream === 'undefined' ? null : await got(f)
    if (!r || !r.ok) return null
    const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2)
    return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b      // some servers unpack it on the way
  }
  let patches = null, wholes = {}
  const whole = v => keep(wholes, v.name || v.t, () => unzip(`fine/${v.name || 't' + String(v.t).padStart(3, '0')}.bin.gz`).then(b => {
    if (!b) return null
    const [m, n] = new Uint16Array(b, 0, 2), u = new Uint8Array(b, 4), s = m * n, c = new Int16Array(3 * s)
    for (let q = 0; q < 3; q++) {                      // z, y and x as second differences, the low bytes, then the high ones
      for (let k = 0; k < s; k++) {
        const e = u[2 * q * s + k] | u[(2 * q + 1) * s + k] << 8, left = k % n > 0, up = k >= n, i = 3 * k + q
        c[i] = (e >> 1 ^ -(e & 1)) + (left ? c[i - 3] : 0) + (up ? c[i - 3 * n] : 0) - (left && up ? c[i - 3 * n - 3] : 0)
      }
    }
    for (let k = 0; k < s; k++) if (!u[6 * s + k]) c[3 * k] = -1
    return { c, n, m, step: 16, mark: u.slice(6 * s) }      // the mark of every node, 0 where there is none, 4 where the count is in doubt
  }))
  const disc = (b, k, p) => {                          // no place of the patch at k is nearer than that
    const z = p[0] - b[k + 1], y = p[1] - b[k + 2], x = p[2] - b[k + 3], up = Math.abs(z * b[k + 4] + y * b[k + 5] + x * b[k + 6]) / 32000
    return Math.hypot(Math.max(0, up - b[k + 7]), Math.max(0, Math.sqrt(Math.max(0, z * z + y * y + x * x - up * up)) - b[k + 8]))
  }
  async function exact(p) {                            // the same as nearest, on every node. Null on a page without the finer files
    const b = await (patches ||= unzip('fine/patches.bin.gz').then(q => q && new Int16Array(q)).catch(e => {
      patches = null
      throw e
    }))
    if (!b) return null
    const least = new Map(), near = []
    for (let k = 0; k < b.length; k += 9) {            // turn, middle, normal times 32000, half thickness, half width
      const far = disc(b, k, p)
      if (!(least.get(b[k]) <= far)) least.set(b[k], far)
    }
    if (Object.keys(wholes).length > 20) wholes = {}   // a big turn takes 8 MB of memory
    for (const [t, far] of [...least].sort((a, b) => a[1] - b[1])) {
      if (near.length && far * VOXEL > near[0].mm + ON) break
      const v = byNumber[t], g = v && await whole(v), q = g && closest(g, p)
      if (!q) return null
      near.push({ v, ...q, node: [Math.round(q.i), Math.round(q.j)], mark: g.mark[Math.round(q.i) * g.n + Math.round(q.j)], doubt: g.mark[Math.round(q.i) * g.n + Math.round(q.j)] === 4 })
      near.sort((a, b) => a.mm - b.mm)
    }
    const f = near[0], g = await grid(f.v)
    Object.assign(f, onStrip(f.v, g, closest(g, f.p)))
    return near
  }
  const doubts = got('doubt.json').then(r => r.ok ? r.json() : null).catch(() => null)
  async function onTurn(p, v) {                        // the nearest place of one turn on every node, null without its finer file
    const g = v.name.length > 4 ? null : await whole(v), q = g && closest(g, p)
    if (!q) return null
    const node = [Math.round(q.i), Math.round(q.j)], mark = g.mark[node[0] * g.n + node[1]]
    return [{ v, ...q, ...onStrip(v, { step: 16 }, q), node, mark, doubt: mark === 4 }]
  }
  async function doubtful(f) {                         // is the node orange in the picture of the doubtful places, one pixel to a node. The finer files have the mark itself
    if (f.doubt !== undefined) return f.doubt
    const C = await doubts
    if (!C) return false
    const x = Math.round(f.x * C.scale), y = Math.round(f.y * C.scale), r = await got(`doubt/${Math.floor(x / C.part)}.png`)
    if (!r.ok) return false
    const g = document.createElement('canvas').getContext('2d')
    g.drawImage(await createImageBitmap(await r.blob(), x % C.part, y, 1, 1), 0, 0)
    const [red, green, , there] = g.getImageData(0, 0, 1, 1).data
    return there > 0 && red > 240 && green > 80 && green < 140
  }
  const other = v => `turn ${v.t}`
  function words(f, g, sure, doubt, low) {                   // the answer as one line, and the same for the card
    const far = q => `${sure ? '' : 'about '}${q.toFixed(2)} mm`, lines = [], wide = `${f.mm.toFixed(f.mm < 1 ? 2 : 1)} mm`
    if (f.mm >= 0.6) return { note: `The nearest sheet, ${other(f.v)}, is ${wide} away${low ? ', but in this lower part of the scroll the number is wrong' : ''}`, head: `The nearest sheet is ${other(f.v)}`, lines: [`It is ${wide} away.`] }
    const on = f.mm <= ON, head = on ? `Turn ${f.v.t}` : 'On none of my turns', away = `The nearest is ${other(f.v)}, ${far(f.mm)} away`
    const next = !g || g.mm - f.mm >= ON ? '' : other(g.v) + (g.mm - f.mm < 0.005 ? ' is just as near' : ` is only ${far(g.mm - f.mm)} further`)
    if (!on) lines.push(`${away}.`)
    if (next) lines.push(`${next[0].toUpperCase()}${next.slice(1)}.`)
    if (doubt) lines.push('The number of the turn may be wrong here.')
    if (!sure && !low) lines.push('locate.py in the repository is exact.')
    return { note: (on ? head + (next && `, ${next}`) : `${head}. ${away}`) + (low ? ', but in this lower part of the scroll the number is wrong' : '') + (doubt ? ', the number may be wrong here' : '') + (!sure && !low ? '. locate.py in the repository is exact' : ''), head, lines }
  }
  const lost = () => note("The files for that place didn't load. Try it again")
  let smaller = null
  async function piece(p) {                            // the second layer a place lies on. They are smaller pieces with the number of a turn and not on the strip
    const [L, B] = await (smaller ||= Promise.all([got('second.json').then(r => r.ok ? r.json() : []), unzip('fine/patches2.bin.gz').then(q => new Int16Array(q || 0))]).catch(e => {
      smaller = null
      throw e
    })), there = new Set()
    for (let k = 0; k < B.length; k += 9) if (disc(B, k, p) * VOXEL <= ON) there.add(L[B[k]])
    let best = null
    for (const v of there) {
      const g = await whole(v), b = g && closest(g, p)
      if (b && b.mm <= ON && (!best || b.mm < best.mm)) best = { v, ...b, mark: g.mark[Math.round(b.i) * g.n + Math.round(b.j)] }
    }
    return best
  }
  async function toPoint(z, y, x, zoom, turn, order, rough) {
    const me = ++asked, p = [z, y, x].map(v => (v - off) / mul)
    if (!turns.some(v => high(v, p))) return note('No sheet at that height')
    note('Looking for that place')
    let near = byNumber[turn] ? !foot(turn, z) && await onTurn(p, byNumber[turn]).catch(() => null) || await nearest(p, [byNumber[turn]]) : [], sure = near.length > 0 && near[0].mm <= ON      // a link names its turn
    if (rough && !sure && near.length && near[0].mm < 1.5) return toPoint(...full(near[0].p), zoom, turn)      // a rough place of that turn
    if (!sure) {
      const strip = foot(turns[0].t, z) ? await nearest(p, turns) : null       // the lower part is only on the strip, the meshes end above it
      near = strip && foot(strip[0].v.t, z) ? strip : await exact(p).catch(() => null)
      sure = !!near && near !== strip
      near = near || strip || await nearest(p, turns)
    }
    const [f, g] = near, low = foot(f.v.t, z), said = words(f, g, sure, !low && await doubtful(f).catch(() => false), low)
    const s = f.mm > 0.005 || low ? await piece(p).catch(() => null) : null
    if (me !== asked) return
    if (s && (low || s.mm < f.mm - 0.005)) {
      const name = s.v.name.replace(/^t0*/, '')
      Object.assign(said, { note: `On second layer ${name}, a smaller piece with the number of turn ${s.v.t}. It isn't on this strip`, head: `Second layer ${name}`, lines: [`A smaller piece with the number of turn ${s.v.t}. It's in the files and not on this strip, the pin is on turn ${f.v.t}, ${f.mm.toFixed(2)} mm away.`] })
      if (s.mark === 4) said.lines.push('The number of the turn may be wrong here.')
      Object.assign(said, { p: s.p, mm: s.mm, node: [Math.round(s.i), Math.round(s.j)], mesh: s.v.name })
    }
    if (f.mm <= ON && f.mark === 2) said.lines.push('The sheet has a hole here, the surface only bridges it.')
    if (f.mm <= ON && f.mark === 3) said.lines.push('The sheet is stretched here on the flat picture.')
    viewer.viewport.zoomTo(zoom || scan.imageToViewportZoom(1), null, true)
    viewer.viewport.panTo(toView(f.x, f.y), true)
    show({ ...f, ...said })
    note(order ? `Read as ${order}. ${said.note}` : said.note)
  }
  const columnAt = x => L.columns.find(v => x >= v.x - L.margin && x < v.x + v.w - L.margin)
  function toColumn(c) {
    const v = L.columns.find(q => q.c === c)
    if (!v) return note(`I know the columns \u22121 to \u2212${L.columns[0].c}`)
    viewer.viewport.fitBounds(scan.imageToViewportRectangle(v.x - L.margin, L.y, v.w, L.h))
    history.replaceState(null, '', '#col=' + c)
    note(`Column \u2212${c}, turn ${v.t}`)
  }
  async function typed(n) {                            // the page asks for z y x, VC3D shows x y z. Inside a scroll both can lie near a sheet, so the other reading is always offered
    const back = [...n].reverse(), at = async q => {
      const p = q.map(v => (v - off) / mul)
      if (!turns.some(v => high(v, p))) return { mm: 99 }
      const near = await exact(p).catch(() => null) || await nearest(p, turns)
      return near.length ? near[0] : { mm: 99 }
    }
    note('Looking for that place')
    const mine = ++asked, here = await at(n), there = n[0] === n[2] ? { mm: 99 } : await at(back), turned = here.mm > 1 && there.mm < 0.3, both = there.mm <= 1
    if (mine !== asked) return
    await toPoint(...(turned ? back : n), 0, 0, turned ? 'x y z' : both ? 'z y x' : '')
    if (mine + 1 !== asked || $('card').hidden || !turned && !both) return
    const line = document.createElement('div'), b = document.createElement('button'), [now, then, q, two] = turned ? ['x y z', 'z y x', n, here] : ['z y x', 'x y z', back, there]
    line.textContent = `Read as ${now}. As ${then}${turned ? '' : ', the order of VC3D,'} it's ${two.mm <= ON ? foot(two.v.t, full(two.p)[0]) ? 'in the lower part, where the numbers are wrong' : `on turn ${two.v.t}` : two.mm <= 1 ? 'on none of my turns' : 'far from every turn'}.`
    if (!turned && here.mm > ON && two.mm <= ON && !foot(two.v.t, full(two.p)[0])) note(`${$('note').textContent}. As ${then} it's on turn ${two.v.t}`)
    b.textContent = `Read it as ${then}`
    b.onclick = () => toPoint(...q, 0, 0, then).catch(lost)
    line.className = 'order'
    $('card').querySelector('button').before(line)
    $('card').append(b)
  }
  function threeNumbers(s) {                           // 18550 8397 7716, or 18,550 8,397 7,716
    const w = s.replace(/[()[\]]/g, ' ').trim().split(/[\s;]+|,\s+/).map(q => q.replace(/,$/, '')).filter(Boolean)
    const thousands = w.length > 1 && w.every(q => /^\d{1,3}(,\d{3})+(\.\d+)?$|^\d+(\.\d+)?$/.test(q))
    return ((thousands ? w.join(' ').replace(/,/g, '') : s).match(/\d+(\.\d+)?/g) || []).map(Number)
  }
  $('tools').addEventListener('submit', e => {
    e.preventDefault()
    const s = $('goto').value.trim(), col = s.match(/^(c(?:ol(?:umn)?)?\.?)?\s*([-\u2212])?\s*(\d{1,3})$/i)      // c12, column 12, -12
    if (col && (col[1] || col[2])) return toColumn(+col[3])
    const n = threeNumbers(s)
    if (n.length === 1) toTurn(n[0])
    else if (n.length === 3) typed(n).catch(lost)
    else note('A turn number, a column like c12, or z y x')
  })

  const layers = () => {
    const paper = $('scan').checked
    ink.setOpacity(paper ? $('ink').value / 100 : 1)
    scan.setOpacity(paper ? 1 : 0)
    document.body.classList.toggle('white', !paper)
  }
  $('ink').addEventListener('input', layers)
  $('scan').addEventListener('change', layers)
  const covers = {}
  const cover = async (box, dir, C) => {
    if (!covers[dir]) {
      covers[dir] = []
      for (let i = 0; i < C.parts; i++) {
        const w = Math.min(C.part, C.width - i * C.part)
        covers[dir].push(await new Promise(ok => viewer.addSimpleImage({ url: `${dir}/${i}.png`, x: i * C.part / C.scale / P.width, y: 0, width: w / C.scale / P.width, success: e => ok(e.item), error: () => ok(null) })))
      }
    }
    covers[dir].forEach(b => b && b.setOpacity($(box).checked ? 1 : 0))
  }
  $('pub').addEventListener('change', () => cover('pub', 'published', W))
  $('cols').addEventListener('change', labels)
  doubts.then(C => {
    if (!C) return
    $('doubt').parentElement.hidden = false
    $('doubt').addEventListener('change', () => { cover('doubt', 'doubt', C); $('key').hidden = !$('doubt').checked })
  })

  const walk = by => {
    const c = toImage(viewer.viewport.getCenter()).x
    const near = turns.reduce((a, b) => Math.abs(b.x + b.W / 2 - c) < Math.abs(a.x + a.W / 2 - c) ? b : a)
    toTurn(Math.max(1, Math.min(turns[0].t, near.t + by)))
  }
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' && e.target.type === 'text') return
    if (e.key === 'Escape') $('about').hidden = true
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    e.stopPropagation()
    walk(e.key === 'ArrowRight' ? -1 : 1)
  }, true)
  $('prev').onclick = () => walk(1)
  $('next').onclick = () => walk(-1)
  $('about-open').onclick = () => { $('about').hidden = false }
  $('about-close').onclick = () => { $('about').hidden = true }
  $('about').onclick = e => { if (e.target === $('about')) $('about').hidden = true }
  $('sub').textContent = `first pass, not finished: ${turns.length} turns`

  const h = new URLSearchParams(location.hash.slice(1))
  if (h.has('ink')) { $('ink').value = h.get('ink'); layers() }
  if (h.has('col')) toColumn(+h.get('col'))
  else if (h.has('z')) toPoint(+h.get('z'), +h.get('y'), +h.get('x'), +h.get('zoom') || 0, +h.get('turn') || 0, '', h.has('about')).catch(lost)
  else if (h.has('turn')) toTurn(+h.get('turn'))
  else {                                               // open on the whole strip, then fly down to a page of text
    const v = viewer.viewport, s = [v.zoomSpring, v.centerSpringX, v.centerSpringY], w = START
    v.goHome(true)
    setTimeout(() => {
      s.forEach(q => { q.animationTime = 3.2 })
      v.fitBounds(scan.imageToViewportRectangle(w[0], w[1], w[2], w[3]))
      setTimeout(() => s.forEach(q => { q.animationTime = 0.6 }), 3300)
    }, 1300)
  }
  labels()
  window.viewer = viewer
})()
