(async () => {
  const $ = id => document.getElementById(id), list = await (await fetch('columns.json?v=18c')).json(), N = list.columns, UM = list.um;
  const view = OpenSeadragon({ element: $('view'), showNavigationControl: false, gestureSettingsMouse: { clickToZoom: false }, maxZoomPixelRatio: 4, visibilityRatio: .4, animationTime: .5, drawer: 'canvas', preserveImageSizeOnResize: true });
  let at = -1, paper = null, ink = null, marks = null, turn = 0;
  const name = c => 'c' + String(-c).padStart(2, '0');
  const nav = $('pages');
  N.forEach((q, i) => { const a = document.createElement('a'); a.href = '#c' + -q.column; a.style.backgroundImage = `url(small/${name(q.column)}.jpg?v=13a)`; a.innerHTML = `<span>\u2212${-q.column}</span>`; a.title = 'Column \u2212' + -q.column; nav.append(a); });
  const look = () => { if (ink) ink.setOpacity($('ink').value / 100); if (paper) paper.setOpacity($('scan').checked ? 1 : 0); if (marks) marks.setOpacity($('doubt').checked ? 1 : 0); document.body.classList.toggle('white', !$('scan').checked); };
  const add = (url, op) => new Promise((ok, no) => view.addTiledImage({ tileSource: { type: 'image', url, buildPyramid: true }, compositeOperation: op, success: e => ok(e.item), error: no }));
  async function show(i, keep) {
    i = Math.max(0, Math.min(N.length - 1, i)); if (i === at) return; at = i; const q = N[i], me = ++turn, old = [paper, ink, marks], z = keep && paper ? view.viewport.getBounds() : null;
    [...nav.children].forEach((a, k) => a.classList.toggle('on', k === i)); nav.children[i].scrollIntoView({ block: 'nearest', inline: 'center' });
    $('now').textContent = '\u2212' + -q.column; $('strip-link').href = '../#col=' + -q.column; $('facts').textContent = `Turns ${q.turns}. ${q.doubt}% may belong to the column beside it (tick Doubtful places, it's orange). ${q.apart} of ${q.joints} cm of joints don't meet.`; document.title = `Column \u2212${-q.column} of PHerc. Paris. 4`; history.replaceState(null, '', '#c' + -q.column);
    const p = await add(`${name(q.column)}_papyrus.jpg?v=13a`, 'source-over'), k = await add(`${name(q.column)}_ink.jpg?v=13a`, 'multiply'), m = await add(`marks/${name(q.column)}.png?v=18a`, 'source-over');
    if (me !== turn) { [p, k, m].forEach(o => view.world.removeItem(o)); return; }
    old.forEach(o => o && view.world.removeItem(o)); paper = p; ink = k; marks = m; look();
    if (z) view.viewport.fitBounds(z, true); else view.viewport.fitBounds(new OpenSeadragon.Rect(0, 0, 1, q.h / q.w), true);
    rule();
  }
  function rule() { if (at < 0) return; const px = view.viewport.viewportToImageZoom ? view.viewport.getZoom(true) * $('view').clientWidth / N[at].w : 1, mm = 1000 / UM * px, s = [1, 2, 5, 10, 20, 50].find(v => v * mm > 60) || 50; $('ruler').querySelector('i').style.width = s * mm + 'px'; $('ruler').querySelector('span').textContent = s >= 10 ? s / 10 + ' cm' : s + ' mm'; }
  view.addHandler('animation', rule); view.addHandler('resize', rule);
  const from = () => { const m = /c(\d+)/.exec(location.hash); const i = m ? N.findIndex(q => q.column === -m[1]) : -1; return i < 0 ? N.findIndex(q => q.column === -12) : i; };
  addEventListener('hashchange', () => show(from(), true)); $('prev').onclick = () => show(at - 1, true); $('next').onclick = () => show(at + 1, true);
  addEventListener('keydown', e => { if (e.target.type === 'range') return; if (e.key === 'ArrowLeft') show(at - 1, true); else if (e.key === 'ArrowRight') show(at + 1, true); else if (e.key === 'Escape') $('about').hidden = true; });
  $('ink').oninput = $('scan').onchange = $('doubt').onchange = look; $('about-open').onclick = () => { $('about').hidden = false; }; $('about-close').onclick = () => { $('about').hidden = true; };
  await show(from());
})();
