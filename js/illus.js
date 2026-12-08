/* Illustrations en SVG dessinées par le code (aucune image externe). */
var Illus = (function () {
  'use strict';
  var SKIN = '#f6c9a0', HAIR = '#7a4a2a', PANTS = '#34405a';

  function svg(inner, vb, cls) {
    return '<svg class="' + (cls || 'illu') + '" viewBox="' + (vb || '0 0 240 150') +
      '" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">' + inner + '</svg>';
  }

  function emoji(e, x, y, size, extra) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size +
      '" text-anchor="middle" dominant-baseline="central" ' + (extra || '') + '>' + e + '</text>';
  }

  /* Un enfant (ou adulte) dessiné de profil. x,y = position des pieds. */
  function person(x, y, s, shirt, o) {
    o = o || {};
    var sw = 6 * s, legs, arms;
    if (o.walk) {
      legs = 'M' + x + ' ' + (y - 20 * s) + 'L' + (x - 8 * s) + ' ' + y + 'M' + x + ' ' + (y - 20 * s) + 'L' + (x + 8 * s) + ' ' + y;
      arms = 'M' + x + ' ' + (y - 38 * s) + 'L' + (x - 10 * s) + ' ' + (y - 27 * s) + 'M' + x + ' ' + (y - 38 * s) + 'L' + (x + 10 * s) + ' ' + (y - 29 * s);
    } else {
      legs = 'M' + (x - 3.5 * s) + ' ' + (y - 20 * s) + 'L' + (x - 3.5 * s) + ' ' + y + 'M' + (x + 3.5 * s) + ' ' + (y - 20 * s) + 'L' + (x + 3.5 * s) + ' ' + y;
      arms = 'M' + (x - 5 * s) + ' ' + (y - 38 * s) + 'L' + (x - 9 * s) + ' ' + (y - 24 * s) + 'M' + (x + 5 * s) + ' ' + (y - 38 * s) + 'L' + (x + 9 * s) + ' ' + (y - 24 * s);
    }
    var hy = y - 50 * s, vest = '', glow = '';
    if (o.vest) {
      shirt = '#ffe600';
      vest = '<path d="M' + (x - 7 * s) + ' ' + (y - 31 * s) + 'H' + (x + 7 * s) + 'M' + (x - 7 * s) + ' ' + (y - 25 * s) + 'H' + (x + 7 * s) +
        '" stroke="#ffffff" stroke-width="' + (2 * s) + '"/>';
    }
    if (o.glow) {
      glow = '<ellipse cx="' + x + '" cy="' + (y - 28 * s) + '" rx="' + (22 * s) + '" ry="' + (34 * s) + '" fill="#fff59d" opacity=".5"/>';
    }
    return '<g' + (o.opacity ? ' opacity="' + o.opacity + '"' : '') + '>' + glow +
      '<path d="' + legs + '" stroke="' + PANTS + '" stroke-width="' + sw + '" stroke-linecap="round" fill="none"/>' +
      '<path d="' + arms + '" stroke="' + SKIN + '" stroke-width="' + (sw * 0.75) + '" stroke-linecap="round" fill="none"/>' +
      '<rect x="' + (x - 7 * s) + '" y="' + (y - 42 * s) + '" width="' + (14 * s) + '" height="' + (24 * s) + '" rx="' + (4 * s) + '" fill="' + shirt + '"/>' + vest +
      '<circle cx="' + x + '" cy="' + hy + '" r="' + (8.5 * s) + '" fill="' + SKIN + '"/>' +
      '<path d="M' + (x - 8.5 * s) + ' ' + (hy - 1 * s) + 'A' + (8.5 * s) + ' ' + (8.5 * s) + ' 0 0 1 ' + (x + 8.5 * s) + ' ' + (hy - 1 * s) + 'Z" fill="' + (o.hair || HAIR) + '"/>' +
      '<circle cx="' + (x - 3 * s) + '" cy="' + (hy + 1.5 * s) + '" r="' + (1.2 * s) + '" fill="#222"/>' +
      '<circle cx="' + (x + 3 * s) + '" cy="' + (hy + 1.5 * s) + '" r="' + (1.2 * s) + '" fill="#222"/>' +
      '<path d="M' + (x - 2.5 * s) + ' ' + (hy + 4.5 * s) + 'Q' + x + ' ' + (hy + 6.5 * s) + ' ' + (x + 2.5 * s) + ' ' + (hy + 4.5 * s) +
      '" stroke="#a0522d" stroke-width="' + (1 * s) + '" fill="none" stroke-linecap="round"/></g>';
  }

  /* Pictogramme de piéton (silhouette pleine) pour panneaux et feux. */
  function picto(x, y, s, color, walk) {
    var w = 7 * s, p;
    if (walk) {
      p = 'M' + x + ' ' + (y - 37 * s) + 'L' + (x - 1 * s) + ' ' + (y - 20 * s) +
        'L' + (x - 10 * s) + ' ' + y + 'M' + (x - 1 * s) + ' ' + (y - 20 * s) + 'L' + (x + 7 * s) + ' ' + (y - 10 * s) + 'L' + (x + 9 * s) + ' ' + y +
        'M' + x + ' ' + (y - 35 * s) + 'L' + (x - 9 * s) + ' ' + (y - 24 * s) +
        'M' + x + ' ' + (y - 35 * s) + 'L' + (x + 9 * s) + ' ' + (y - 27 * s);
    } else {
      p = 'M' + x + ' ' + (y - 37 * s) + 'L' + x + ' ' + (y - 20 * s) +
        'L' + (x - 4 * s) + ' ' + y + 'M' + x + ' ' + (y - 20 * s) + 'L' + (x + 4 * s) + ' ' + y +
        'M' + x + ' ' + (y - 35 * s) + 'L' + (x - 6 * s) + ' ' + (y - 21 * s) +
        'M' + x + ' ' + (y - 35 * s) + 'L' + (x + 6 * s) + ' ' + (y - 21 * s);
    }
    return '<circle cx="' + (x + (walk ? 1 * s : 0)) + '" cy="' + (y - 46 * s) + '" r="' + (6.5 * s) + '" fill="' + color + '"/>' +
      '<path d="' + p + '" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
  }

  /* Voiture vue de côté. dir = 1 (va vers la droite) ou -1 (va vers la gauche). */
  function car(x, y, dir, color, o) {
    o = o || {};
    var g = '';
    if (o.motion) {
      g += '<path d="M-34 -22H-46M-32 -14H-50M-34 -6H-44" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".8"/>';
    }
    g += '<rect x="-25" y="-20" width="50" height="14" rx="4" fill="' + color + '"/>' +
      '<path d="M-14 -20L-9 -31L9 -31L16 -20Z" fill="' + color + '"/>' +
      '<path d="M-11.5 -21L-7.5 -28.5L-1 -28.5L-1 -21Z M1 -21L1 -28.5L7.5 -28.5L12.5 -21Z" fill="#cfefff"/>' +
      '<rect x="21.5" y="-17" width="3.5" height="4" rx="1" fill="#ffe680"/>' +
      '<rect x="-25" y="-17" width="3" height="4" rx="1" fill="#e63946"/>' +
      '<circle cx="-14" cy="-6" r="6" fill="#222"/><circle cx="-14" cy="-6" r="2.5" fill="#bbb"/>' +
      '<circle cx="14" cy="-6" r="6" fill="#222"/><circle cx="14" cy="-6" r="2.5" fill="#bbb"/>';
    if (o.reverse) {
      g += '<circle cx="-27" cy="-11" r="9" fill="#ffffff" opacity=".45"/><circle cx="-26" cy="-11" r="3.5" fill="#ffffff" stroke="#999" stroke-width=".6"/>' +
        '<path d="M-33 -18L-38 -22M-35 -11H-41M-33 -4L-38 0" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';
    }
    if (o.blink) {
      g += '<circle cx="24" cy="-10" r="8" fill="#ffa000" opacity=".5"/><circle cx="24" cy="-10" r="3.2" fill="#ff8f00"/>' +
        '<path d="M30 -15L34 -18M31 -10H36M30 -5L34 -2" stroke="#ffa000" stroke-width="1.6" stroke-linecap="round"/>';
    }
    if (o.lights) {
      g += '<path d="M25 -15L60 -25L60 -2Z" fill="#fff9c4" opacity=".45"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (dir || 1) + ' 1)">' + g + '</g>';
  }

  function bus(x, y, dir) {
    var g = '<rect x="-42" y="-34" width="84" height="28" rx="5" fill="#f4b400"/>';
    for (var i = 0; i < 5; i++) g += '<rect x="' + (-36 + i * 14) + '" y="-30" width="10" height="10" rx="2" fill="#cfefff"/>';
    g += '<rect x="32" y="-30" width="7" height="22" rx="1" fill="#cfefff"/>' +
      '<rect x="-42" y="-14" width="84" height="3" fill="#1e88e5"/>' +
      '<circle cx="-26" cy="-6" r="6" fill="#222"/><circle cx="-26" cy="-6" r="2.5" fill="#bbb"/>' +
      '<circle cx="26" cy="-6" r="6" fill="#222"/><circle cx="26" cy="-6" r="2.5" fill="#bbb"/>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (dir || 1) + ' 1)">' + g + '</g>';
  }

  /* Feu pour piétons (groupe), state = 'red' | 'green' | 'off' */
  function pedLightGroup(state) {
    var red = state === 'red' ? '#ff3b30' : '#4a2a2a';
    var green = state === 'green' ? '#2ee86b' : '#1f3d29';
    return '<rect x="28" y="6" width="44" height="128" rx="8" fill="#1f2328"/>' +
      '<rect x="33" y="12" width="34" height="56" rx="6" fill="#0b0d10"/>' +
      '<rect x="33" y="74" width="34" height="56" rx="6" fill="#0b0d10"/>' +
      picto(50, 62, 0.82, red, false) + picto(49, 124, 0.82, green, true);
  }

  function pedLight(state) { return svg(pedLightGroup(state), '0 0 100 140', 'illu light'); }

  function carLight(state) {
    var c = function (col, on) { return on ? col : '#3a3a3a'; };
    var g = '<rect x="25" y="6" width="50" height="128" rx="10" fill="#1f2328"/>' +
      '<circle cx="50" cy="30" r="16" fill="' + c('#ff3b30', state === 'red') + '"/>' +
      '<circle cx="50" cy="70" r="16" fill="' + c('#ffb300', state === 'orange') + '"/>' +
      '<circle cx="50" cy="110" r="16" fill="' + c('#2ee86b', state === 'green') + '"/>';
    return svg(g, '0 0 100 140', 'illu light');
  }

  /* Panneaux */
  function signInner(name) {
    var tri = function (inner) {
      return '<polygon points="50,9 93,85 7,85" fill="#ffffff" stroke="#d62828" stroke-width="8" stroke-linejoin="round"/>' + inner;
    };
    var stripes = function (y, x0, n, w, col) {
      var s = '';
      for (var i = 0; i < n; i++) s += '<rect x="' + (x0 + i * w * 2) + '" y="' + y + '" width="' + w + '" height="3.5" fill="' + col + '"/>';
      return s;
    };
    switch (name) {
      case 'bleu':
        return '<rect x="6" y="6" width="88" height="88" rx="8" fill="#1d5fbf"/>' +
          '<polygon points="50,15 88,85 12,85" fill="#ffffff"/>' + picto(51, 74, 0.72, '#111', true) + stripes(77, 30, 6, 3.5, '#111');
      case 'danger':
        return tri(picto(51, 71, 0.6, '#111', true) + stripes(74, 33, 6, 3, '#111'));
      case 'enfants':
        return tri(picto(40, 76, 0.5, '#111', true) + picto(60, 72, 0.6, '#111', true));
      case 'interdit':
        return '<circle cx="50" cy="50" r="40" fill="#ffffff" stroke="#d62828" stroke-width="10"/>' + picto(51, 76, 0.8, '#111', true);
      case 'chemin':
        return '<circle cx="50" cy="50" r="44" fill="#1d5fbf"/>' + picto(51, 78, 0.85, '#ffffff', true);
      case 'stop':
        return '<polygon points="30,5 70,5 95,30 95,70 70,95 30,95 5,70 5,30" fill="#d62828" stroke="#ffffff" stroke-width="4"/>' +
          '<text x="50" y="52" font-size="27" font-weight="900" fill="#fff" text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif">STOP</text>';
      case 'sensinterdit':
        return '<circle cx="50" cy="50" r="44" fill="#d62828"/><rect x="17" y="42" width="66" height="16" fill="#ffffff"/>';
      case 'ecole':
        return tri(picto(40, 76, 0.5, '#111', true) + picto(60, 72, 0.6, '#111', true));
      case 'zone30':
        return '<rect x="6" y="6" width="88" height="88" rx="6" fill="#ffffff" stroke="#222" stroke-width="2"/>' +
          '<circle cx="50" cy="44" r="28" fill="#fff" stroke="#d62828" stroke-width="7"/>' +
          '<text x="50" y="45" font-size="26" font-weight="900" text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif">30</text>' +
          '<text x="50" y="84" font-size="13" font-weight="900" text-anchor="middle" font-family="Arial, sans-serif">ZONE</text>';
      default:
        return '';
    }
  }
  function sign(name) { return svg(signInner(name), '0 0 100 100', 'illu sign'); }

  /* Rue vue de face : trottoir du haut, route, trottoir du bas (où se trouve l'enfant). */
  function street(o) {
    o = o || {};
    var g = '<rect width="240" height="150" fill="#bfe6ff"/>';
    if (o.noSidewalk) {
      g += '<rect y="26" width="240" height="32" fill="#8bc34a"/><rect y="118" width="240" height="32" fill="#8bc34a"/>' +
        emoji('🌳', 30, 20, 26) + emoji('🌳', 110, 22, 22) + emoji('🌲', 190, 20, 26);
    } else {
      var hs = o.school ? ['🏠', '🏫', '🏡', '🏢', '🏠'] : ['🏠', '🏢', '🏡', '🏪', '🏠'];
      for (var i = 0; i < 5; i++) g += emoji(hs[i], 24 + i * 48, 20, 28);
      g += '<rect y="38" width="240" height="20" fill="#d9dee4"/><rect y="56" width="240" height="2.5" fill="#9aa4ae"/>' +
        '<rect y="118" width="240" height="32" fill="#d9dee4"/><rect y="117" width="240" height="2.5" fill="#9aa4ae"/>';
      for (var t = 0; t < 12; t++) g += '<line x1="' + (t * 20) + '" y1="120" x2="' + (t * 20) + '" y2="150" stroke="#c6ccd3" stroke-width="1"/>';
    }
    g += '<rect y="58" width="240" height="60" fill="#5a6069"/>' +
      '<line x1="0" y1="88" x2="240" y2="88" stroke="#ffffff" stroke-width="2" stroke-dasharray="12 9"/>';
    if (o.zebra) {
      for (var z = 0; z < 6; z++) g += '<rect x="100" y="' + (60.5 + z * 9.6) + '" width="40" height="5.5" fill="#f4f4f4"/>';
    }
    if (o.light) {
      g += '<rect x="157" y="22" width="3" height="34" fill="#555"/>' +
        '<g transform="translate(145 -6) scale(.27)">' + pedLightGroup(o.light) + '</g>';
    }
    if (o.signs) {
      o.signs.forEach(function (sg) {
        g += '<rect x="' + (sg.x - 1) + '" y="' + (sg.y + 10) + '" width="2.5" height="' + (sg.h || 22) + '" fill="#666"/>' +
          '<g transform="translate(' + (sg.x - 12) + ' ' + (sg.y - 12) + ') scale(.24)">' + signInner(sg.name) + '</g>';
      });
    }
    var colors = ['#e53935', '#1e88e5', '#43a047', '#8e24aa', '#fb8c00'];
    if (o.parked) {
      var px = o.parkedX || [28, 84, 156, 212];
      px.forEach(function (x, i) { g += car(x, 116, 1, colors[(i + 2) % colors.length]); });
    }
    if (o.bus) {
      g += bus(o.bus.x || 160, 116, o.bus.dir || 1);
      g += emoji('🚏', o.bus.stopX || 205, 128, 18);
    }
    (o.cars || []).forEach(function (c, i) {
      var y = c.lane === 't' ? 86 : 116;
      var dir = c.lane === 't' ? -1 : 1;
      if (c.dir) dir = c.dir;
      g += car(c.x, y, dir, c.color || colors[i % colors.length], c);
    });
    if (o.ball) g += emoji('⚽', o.ball.x, o.ball.y, 14);
    (o.emoji || []).forEach(function (e) { g += emoji(e.e, e.x, e.y, e.s || 16); });
    if (o.night) {
      g += '<rect width="240" height="150" fill="#061233" opacity=".62"/>' + emoji('🌙', 220, 14, 18);
      (o.cars || []).forEach(function (c) {
        var y = c.lane === 't' ? 86 : 116, dir = c.lane === 't' ? -1 : 1;
        g += '<g transform="translate(' + c.x + ' ' + y + ') scale(' + dir + ' 1)"><path d="M25 -15L70 -28L70 0Z" fill="#fff9c4" opacity=".55"/></g>';
      });
    }
    var kids = o.kids || (o.kid ? [o.kid] : []);
    kids.forEach(function (k) {
      g += person(k.x, k.y, k.s || 0.62, k.shirt || '#ff7043', k);
      if (k.say) g += bubble(k.x + 16, k.y - 62 * (k.s || 0.62) - 6, k.say);
    });
    if (o.adult) {
      var a = o.adult;
      g += person(a.x, a.y, a.s || 0.85, a.shirt || '#3949ab', { hair: '#3b2a1a', walk: a.walk });
      if (a.hand) g += '<path d="M' + (a.x - 8) + ' ' + (a.y - 21) + 'L' + (a.hand) + ' ' + (a.y - 16) + '" stroke="' + SKIN + '" stroke-width="3.5" stroke-linecap="round"/>';
    }
    if (o.arrow) {
      var ar = o.arrow;
      g += '<path d="M' + ar.x1 + ' ' + ar.y1 + 'L' + ar.x2 + ' ' + ar.y2 + '" stroke="' + (ar.color || '#2e7d32') + '" stroke-width="4" stroke-dasharray="7 5" stroke-linecap="round" marker-end="url(#ah' + (ar.color ? 'r' : 'g') + ')"/>';
    }
    if (o.cross) g += emoji('❌', o.cross.x, o.cross.y, 26);
    if (o.check) g += emoji('✅', o.check.x, o.check.y, 24);
    var defs = '<defs><marker id="ahg" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#2e7d32"/></marker>' +
      '<marker id="ahr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#d32f2f"/></marker></defs>';
    return svg(defs + g);
  }

  function bubble(x, y, text) {
    return '<g><rect x="' + (x - 13) + '" y="' + (y - 10) + '" width="26" height="18" rx="7" fill="#fff" stroke="#333" stroke-width="1"/>' +
      emoji(text, x, y - 1, 12) + '</g>';
  }

  /* Trottoir vu de dessus : maisons à gauche, trottoir, route à droite. */
  function topCar(x, y, color, dir) {
    var g = '<rect x="-11" y="-20" width="22" height="40" rx="6" fill="' + color + '"/>' +
      '<rect x="-8" y="' + (dir > 0 ? 6 : -14) + '" width="16" height="8" rx="2" fill="#cfefff"/>' +
      '<rect x="-8" y="' + (dir > 0 ? -12 : 4) + '" width="16" height="6" rx="2" fill="#cfefff"/>';
    return '<g transform="translate(' + x + ' ' + y + ')">' + g + '</g>';
  }
  function sidewalk(o) {
    o = o || {};
    var g = '<rect width="240" height="150" fill="#9ccc65"/>' +
      emoji('🏠', 28, 28, 34) + emoji('🏡', 28, 80, 34) + emoji('🏠', 28, 130, 34) +
      '<rect x="58" width="84" height="150" fill="#d9dee4"/>';
    for (var t = 0; t < 8; t++) g += '<line x1="58" y1="' + (t * 20) + '" x2="142" y2="' + (t * 20) + '" stroke="#c6ccd3"/>';
    g += '<rect x="140" width="3" height="150" fill="#9aa4ae"/><rect x="143" width="97" height="150" fill="#5a6069"/>' +
      '<line x1="192" y1="0" x2="192" y2="150" stroke="#fff" stroke-width="2" stroke-dasharray="12 9"/>';
    if (o.garage) {
      g += '<rect x="58" y="10" width="84" height="44" fill="#bfc6cf"/>' + topCar(100, 30, '#e53935', -1) +
        '<path d="M125 30H138" stroke="#d32f2f" stroke-width="3" marker-end="url(#ahr2)"/>';
    }
    g += topCar(168, o.carY || 40, '#1e88e5', 1) + topCar(216, 110, '#43a047', -1);
    var kx = o.kid === 'edge' ? 128 : 80;
    if (o.dog) g += emoji('🐕', kx - 16, 125, 18);
    g += person(kx, 128, 0.75, o.shirt || '#ff7043', { walk: true });
    if (o.adult) g += person(kx + (o.kid === 'edge' ? -26 : 26), 128, 0.95, '#3949ab', { hair: '#3b2a1a', walk: true });
    if (o.ball) g += emoji('⚽', kx + 16, 120, 14);
    if (o.check) g += emoji('✅', kx, 60, 24);
    if (o.cross) g += emoji('❌', kx, 60, 26);
    var defs = '<defs><marker id="ahr2" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#d32f2f"/></marker></defs>';
    return svg(defs + g);
  }

  function carClose(o) {
    o = o || {};
    var g = '<rect width="160" height="90" fill="#bfe6ff"/><rect y="62" width="160" height="28" fill="#5a6069"/>' +
      '<g transform="translate(80 0) scale(1.9) translate(-80 0)">' + car(80, 46, o.dir || 1, o.color || '#e53935', o) + '</g>';
    return svg(g, '0 0 160 90');
  }

  function emojiCard(e) {
    return '<div class="illu emoji-illu">' + e + '</div>';
  }

  function render(spec) {
    if (!spec) return '';
    if (spec.street) return street(spec.street);
    if (spec.walk) return sidewalk(spec.walk);
    if (spec.sign) return sign(spec.sign);
    if (spec.light) return pedLight(spec.light);
    if (spec.carlight) return carLight(spec.carlight);
    if (spec.car) return carClose(spec.car);
    if (spec.emoji) return emojiCard(spec.emoji);
    if (spec.signs) return '<div class="illu sign-row">' + spec.signs.map(sign).join('') + '</div>';
    return '';
  }

  return {
    render: render, sign: sign, signInner: signInner, street: street, person: person, car: car,
    pedLight: pedLight, pedLightGroup: pedLightGroup, svg: svg, emoji: emoji
  };
})();
