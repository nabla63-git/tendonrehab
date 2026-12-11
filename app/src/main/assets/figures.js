'use strict';
/* Schémas des exercices (bonshommes en SVG). Silhouette pâle = départ, foncée = arrivée. */
(function () {
  const C = { ink: '#e9ecef', ghost: '#9aa4b1', acc: '#4da3ff', tint: '#2b323c', edge: '#8b939e' };
  const stroke = g => (g ? `stroke="${C.ghost}" stroke-opacity="0.45"` : `stroke="${C.ink}"`);

  function fig(s, g) {
    const [hx, hy, nx, ny, px, py, k1x, k1y, a1x, a1y, t1x, t1y, k2x, k2y, a2x, a2y, t2x, t2y,
      e1x, e1y, h1x, h1y, e2x, e2y, h2x, h2y] = s.split(' ').map(Number);
    return `<g fill="none" ${stroke(g)} stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">` +
      `<circle cx="${hx}" cy="${hy}" r="7"/>` +
      `<path d="M${nx} ${ny}L${px} ${py}L${k1x} ${k1y}L${a1x} ${a1y}L${t1x} ${t1y}` +
      `M${px} ${py}L${k2x} ${k2y}L${a2x} ${a2y}L${t2x} ${t2y}` +
      `M${nx} ${ny}L${e1x} ${e1y}L${h1x} ${h1y}M${nx} ${ny}L${e2x} ${e2y}L${h2x} ${h2y}"/></g>`;
  }
  const ln = (d, g) => `<path d="${d}" fill="none" ${stroke(g)} stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hd = (x, y, g) => `<circle cx="${x}" cy="${y}" r="7" fill="none" ${stroke(g)} stroke-width="3.5"/>`;
  const ground = `<line x1="12" x2="204" y1="156" y2="156" stroke="${C.edge}" stroke-width="1.5"/>`;
  const arrow = d => `<path d="${d}" fill="none" stroke="${C.acc}" stroke-width="2.5" stroke-linecap="round" marker-end="url(#ps-ar)"/>`;
  const arrow2 = d => `<path d="${d}" fill="none" stroke="${C.acc}" stroke-width="2.5" stroke-linecap="round" marker-start="url(#ps-ar)" marker-end="url(#ps-ar)"/>`;
  const band = d => `<path d="${d}" fill="none" stroke="${C.acc}" stroke-width="2.5" stroke-dasharray="5 4"/>`;
  const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.tint}" stroke="${C.edge}" stroke-width="1.25"/>`;
  const db = (x, y) => `<g fill="${C.edge}"><rect x="${x - 9}" y="${y - 2}" width="18" height="4" rx="1"/>` +
    `<rect x="${x - 12}" y="${y - 6}" width="5" height="12" rx="1.5"/><rect x="${x + 7}" y="${y - 6}" width="5" height="12" rx="1.5"/></g>`;
  const label = (x, t) => `<text x="${x}" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="${C.ink}" font-family="sans-serif">${t}</text>`;
  const STEP = box(109, 140, 72, 16);
  const WALL = box(168, 56, 10, 100);
  const A1_LOW = '98 63 98 73 98 107 98 127 98 147 111 140 98 127 98 147 111 140 98 90 100 107 98 90 100 107';
  const A1_HIGH = '104 44 104 54 104 88 105 108 106 128 111 140 105 108 106 128 111 140 104 71 106 88 104 71 106 88';
  const QUAD = '122 121 113 126 80 134 80 153 58 153 52 149 80 153 58 153 52 149 114 140 114 153';

  const FIGS = {
    a1: ground + STEP + fig(A1_LOW, true) + fig(A1_HIGH) + arrow('M156 120V84'),
    a2: ground + STEP + fig(A1_HIGH, true) +
      fig('98 63 98 73 98 107 98 127 98 147 111 140 101 127 86 133 82 140 88 88 96 104 88 88 96 104') + arrow('M156 84V120'),
    a3: ground + box(136, 56, 10, 100) +
      fig('102 61 102 71 102 105 102 125 104 145 112 156 105 125 90 131 86 138 118 76 134 80 92 86 100 100'),
    a4: ground + `<g fill="${C.tint}" stroke="${C.edge}" stroke-width="1.25"><rect x="56" y="131" width="50" height="6"/>` +
      `<line x1="60" y1="137" x2="60" y2="156"/><line x1="102" y1="137" x2="102" y2="156"/></g>` +
      fig('96 84 96 94 98 128 118 128 118 151 130 156 118 128 118 151 130 156 106 108 114 122 106 108 114 122', true) +
      fig('96 84 96 94 98 128 120 122 122 145 130 156 120 122 122 145 130 156 106 106 116 114 106 106 116 114') +
      db(121, 113) + arrow('M156 150V118'),
    a5: ground + fig('100 66 100 76 100 110 100 130 100 150 112 156 100 130 100 150 112 156 106 92 110 80 106 92 110 80', true) +
      fig('111 91 106 100 92 132 112 134 100 150 112 156 112 134 100 150 112 156 114 116 118 104 114 116 118 104') +
      `<rect x="115" y="96" width="9" height="16" rx="3" fill="${C.edge}"/>` + arrow('M160 80V124'),
    a6: ground + fig('112 66 112 76 112 110 112 130 112 150 124 156 112 130 112 150 124 156 112 93 114 110 112 93 114 110', true) +
      fig('100 82 100 92 100 126 120 128 118 150 130 156 90 144 72 146 80 156 100 109 102 126 100 109 102 126') + arrow('M84 114H50'),
    a7: ground + fig('100 66 100 76 100 110 100 130 100 150 112 156 100 130 100 150 112 156 100 93 102 110 100 93 102 110', true) +
      fig('131 94 122 98 92 114 104 131 100 150 112 156 104 131 100 150 112 156 122 114 122 130 122 114 122 130') +
      db(122, 134) + arrow('M84 100H60'),
    a8: ground + box(58, 56, 10, 100) +
      fig('76 87 76 97 76 131 96 131 96 150 108 156 96 131 96 150 108 156 84 112 92 126 84 112 92 126'),

    b1: ground + fig(QUAD + ' 118 141 121 128', true) + fig(QUAD + ' 110 108 121 116') + arrow('M138 142Q156 112 124 96'),
    b2: ground + `<circle cx="100" cy="145" r="11" fill="${C.tint}" stroke="${C.edge}" stroke-width="1.25"/>` +
      ln('M116 120L100 133L70 152L54 134L42 151L30 155M116 120L118 104L124 108', true) + hd(122, 112, true) +
      ln('M118 138L100 133L70 152L54 134L42 151L30 155M118 138L126 124L130 138') + hd(128, 146) +
      arrow('M138 104Q156 120 144 138'),
    b3: ground + fig('108 64 108 74 108 110 101 130 99 150 93 155 115 130 117 150 123 155 102 84 104 92 114 84 112 92', true) +
      fig('108 64 108 74 108 110 101 130 99 150 93 155 115 130 117 150 123 155 91 76 74 78 125 76 142 78') +
      band('M74 78H142') + arrow('M68 62H44') + arrow('M148 62H172'),
    b4: ground + box(178, 60, 8, 96) +
      fig('102 68 100 78 94 112 100 131 96 150 108 155 100 131 96 150 108 155 116 84 133 90 116 84 133 90', true) +
      fig('102 68 100 78 94 112 100 131 96 150 108 155 100 131 96 150 108 155 86 92 101 98 86 92 101 98') +
      band('M101 98L178 92') + arrow('M156 66H128'),
    b5: hd(40, 72) + ln('M40 82V128M40 86L28 72L16 58M40 86L52 72L64 58') +
      hd(108, 72) + ln('M108 82V128M108 86L91 86L74 86M108 86L125 86L142 86') +
      hd(176, 72) + ln('M176 82V128M176 86L160 100L152 82M176 86L192 100L200 82') +
      label(40, 'Y') + label(108, 'T') + label(176, 'W'),
    b6: ground + fig('123 117 113 126 80 134 80 153 58 153 52 149 80 153 58 153 52 149 114 140 114 153 114 140 114 153', true) +
      fig('123 117 113 126 80 134 80 153 58 153 52 149 60 132 40 130 36 141 114 140 114 153 130 130 147 131'),
    b7: ground + fig('129 125 119 129 86 138 66 143 46 148 42 155 66 143 46 148 42 155 119 141 119 154 119 141 119 154', true) +
      fig('129 125 119 129 86 138 66 143 46 148 42 155 66 143 46 148 42 155 119 141 119 154 130 142 122 132') +
      arrow('M146 154Q160 142 142 132'),
    b8: ground + fig('125 121 116 126 84 137 62 144 40 150 34 155 62 144 40 150 34 155 117 146 136 152 102 116 88 126'),
    b9: box(20, 104, 12, 12) + ln('M92 98L118 112L144 98', true) + ln('M92 98L118 136L144 98') +
      `<ellipse cx="118" cy="96" rx="28" ry="9" fill="none" stroke="${C.ink}" stroke-width="3.5"/>` +
      `<circle cx="118" cy="96" r="9" fill="${C.ink}"/>` + band('M32 112L118 136') + arrow('M164 100V136'),
    b10: ground + `<ellipse cx="106" cy="150" rx="28" ry="5" fill="${C.tint}" stroke="${C.edge}" stroke-width="1.25"/>` +
      fig('108 62 108 72 108 106 107 124 107 141 101 145 121 116 121 134 126 136 92 80 76 86 124 80 140 86'),

    c1: ground + WALL + fig('139 84 140 94 142 128 161 135 146 150 158 155 130 145 112 147 122 155 154 104 166 96 154 104 166 96'),
    c2: ground + ln('M80 132Q98 150 116 130', true) + hd(126, 121, true) +
      ln('M80 132Q98 106 116 130M80 132L80 153L58 153L52 149M116 130L116 142L116 153') + hd(126, 140) + arrow2('M98 112V68'),
    c3: ground + fig('99 90 98 100 96 134 116 132 116 150 128 155 88 153 68 153 62 149 90 116 96 130 90 116 96 130') + arrow('M52 132H82'),
    c4: ground + box(128, 134, 44, 22) +
      fig('131 80 124 87 100 111 120 122 140 131 143 119 98 131 98 150 110 155 128 104 130 120 128 104 130 120'),
    c5: ground + WALL + fig('150 94 142 100 116 124 100 137 84 150 96 155 132 134 130 150 142 155 156 108 166 100 156 108 166 100'),
    c6: ground + fig('112 90 106 99 88 128 107 134 100 150 112 155 107 134 100 150 112 155 118 110 132 114 118 110 132 114'),
    c7: ground + fig('108 78 108 88 108 122 94 136 90 150 84 155 122 136 126 150 132 155 96 102 102 118 120 102 114 118') +
      band('M90 146H126') + arrow('M150 128H180')
  };

  const MARK = `<defs><marker id="ps-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" ` +
    `orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${C.acc}"/></marker></defs>`;

  window.FIGS = FIGS;
  window.figure = id => (FIGS[id]
    ? `<svg viewBox="0 34 216 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">${MARK}${FIGS[id]}</svg>`
    : '');
})();
