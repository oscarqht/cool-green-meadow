// The sixteen things to find. Art is centred on 0,0 and fits a 40 unit square.
(() => {
  const T = globalThis.Town, { D, INK } = T, PI = Math.PI;
  // A touch richer than the scenery, so small things stay readable.
  const C = { ...T.C, red: '#de665c', orange: '#ec9558', yellow: '#f7cf5e', sky: '#8cc9d8', pink: '#f4a3ab', navy: '#5b7c9d', brown: '#a9785a', tan: '#e2b27a' };
  const GOLD = '#f3c04f', GLASS = '#d6eff1';
  T.ITEMS = [
    { id: 'bottle', name: 'Message in a bottle', clue: 'Post for whoever is out among the boats.', draw() {
      D.at(0, 0, () => { D.rr(-8, -7, 16, 24, 5, '#94d1bd', 2.4); D.poly([-7, -6, -3, -13, 3, -13, 7, -6], '#94d1bd', 2.2); D.rect(-4, -19, 8, 7, C.tan, 2); D.rr(-4, -4, 8, 17, 2, '#fff6dc', 1.8); D.line([-2, 1, 2, 1], C.red, 1.6); D.line([-2, 5, 2, 5], C.red, 1.6); }, 0.45);
    } },
    { id: 'duck', name: 'Rubber duck', clue: 'It prefers splashing where coins get tossed.', draw() {
      D.soft([-19, -4, -10, 1, 2, -3, 14, 0, 14, 15, -14, 15], '#fcd756', 2.4); D.circ(6, -8, 9, '#fcd756', 2.4); D.poly([13, -10, 21, -6, 13, -3], C.orange, 2); D.circ(8, -10, 1.8, INK, 0); D.arc(-3, 5, 6, 0, PI, 0, 1.8);
    } },
    { id: 'key', name: 'Golden key', clue: 'Dropped on the planks of a pier.', draw() {
      D.at(0, 0, () => { D.rect(-3, -4, 6, 22, GOLD, 2); D.rect(3, 8, 7, 4, GOLD, 1.8); D.rect(3, 14, 7, 4, GOLD, 1.8); D.circ(0, -10, 9, GOLD, 2.4); D.circ(0, -10, 3.6, C.white, 2); }, 0.7);
    } },
    { id: 'compass', name: 'Brass compass', clue: 'Left behind while cargo was being stacked.', draw() {
      D.circ(0, -16, 4, GOLD, 2); D.circ(0, 2, 15, GOLD, 2.6); D.circ(0, 2, 10.5, '#fffbe8', 2); D.poly([0, -7, 3, 2, -3, 2], C.red, 1.3); D.poly([0, 11, 3, 2, -3, 2], C.navy, 1.3);
    } },
    { id: 'boot', name: 'Red welly', clue: 'Someone on the quay has one wet sock.', draw() {
      D.poly([-10, -17, 5, -17, 5, 3, 17, 7, 17, 15, -10, 15], C.red, 2.4); D.rect(-12, -19, 19, 6, C.white, 2); D.line([-10, 13, 17, 13], INK, 3.4);
    } },
    { id: 'teapot', name: 'Blue teapot', clue: 'Still warm, somewhere around the square.', draw() {
      D.arc(-13, 2, 8, 1.2, 5.1, 0, 5.4); D.line([11, 6, 20, -7], INK, 7); D.line([11, 6, 20, -7], '#6fa3d6', 3); D.ell(0, 4, 14, 12, '#6fa3d6', 2.4); D.ell(0, -8, 8, 3.4, C.white, 2); D.circ(0, -13, 3, C.yellow, 1.8); D.circ(0, 4, 4, C.white, 1.4);
    } },
    { id: 'gnome', name: 'Garden gnome', clue: 'Guards vegetables high above the street.', draw() {
      D.rr(-9, 2, 18, 15, 5, '#6fa3d6', 2.2); D.circ(0, -2, 7, '#f3c9a5', 2); D.poly([-7, -1, 7, -1, 0, 13], '#ffffff', 2); D.poly([-10, -4, 10, -4, 1, -23], C.red, 2.4); D.circ(0, -1, 2, C.pink, 1); D.line([-6, 17, -1, 17], INK, 4); D.line([2, 17, 7, 17], INK, 4);
    } },
    { id: 'bear', name: 'Lost teddy', clue: 'Waiting patiently in the lanes for a hug.', draw() {
      const c = '#cf9a68'; D.ell(-8, 14, 5, 4, c, 2); D.ell(8, 14, 5, 4, c, 2); D.ell(0, 7, 9, 10, c, 2.2); D.ell(0, 8, 5, 6, C.cream, 1.2); D.circ(-8, -14, 4.5, c, 2); D.circ(8, -14, 4.5, c, 2); D.circ(0, -7, 10, c, 2.4); D.ell(0, -4, 4.5, 3.5, C.cream, 1.4); D.circ(0, -5.5, 1.6, INK, 0); D.circ(-4, -9, 1.5, INK, 0); D.circ(4, -9, 1.5, INK, 0); D.poly([-6, 3, 0, 5, -6, 8], C.red, 1.3); D.poly([6, 3, 0, 5, 6, 8], C.red, 1.3);
    } },
    { id: 'pineapple', name: 'Pineapple', clue: 'A sweet picnic on the sand.', draw() {
      for (const a of [-0.8, 0.8, -0.4, 0.4, 0]) D.at(0, -5, () => D.poly([-4, 0, 0, -17, 4, 0], '#86b565', 1.8), a); D.ell(0, 5, 9.5, 13, '#f7c453', 2.4);
      for (let i = -1; i < 2; i++) { D.line([-6, i * 7 + 1, 6, i * 7 + 9], '#c98a4b', 1.4); D.line([6, i * 7 + 1, -6, i * 7 + 9], '#c98a4b', 1.4); }
    } },
    { id: 'crown', name: 'Tiny crown', clue: 'Fit for the ruler of a sandy kingdom.', draw() {
      D.poly([-15, 11, -17, -9, -8, 0, 0, -14, 8, 0, 17, -9, 15, 11], GOLD, 2.6); D.rect(-15, 7, 30, 6, C.red, 2); D.circ(-17, -11, 3, C.sky, 1.6); D.circ(0, -16, 3, C.red, 1.6); D.circ(17, -11, 3, C.sky, 1.6);
    } },
    { id: 'glass', name: 'Magnifying glass', clue: 'A detective went shopping at the market.', draw() {
      D.line([5, 5, 16, 16], INK, 8.5); D.line([6, 6, 16, 16], C.red, 4.5); D.circ(-4, -4, 12, GLASS, 5.6); D.circ(-4, -4, 12, 0, 1.6); D.arc(-4, -4, 7, 3.3, 4.6, 0, 0); D.line([-9, -5, -5, -9], '#ffffff', 2.6);
    } },
    { id: 'cactus', name: 'Potted cactus', clue: 'Sunbathing on a rooftop. Do not hug.', draw() {
      const c = '#7fbb7c'; D.line([-7, 0, -13, 0, -13, -7], INK, 8.4); D.line([-7, 0, -13, 0, -13, -7], c, 4.4); D.line([7, -4, 13, -4, 13, -11], INK, 8.4); D.line([7, -4, 13, -4, 13, -11], c, 4.4); D.rr(-6.5, -19, 13, 25, 6.5, c, 2.4);
      for (let i = 0; i < 4; i++) D.line([-1 + (i % 2) * 3, -13 + i * 5, -1 + (i % 2) * 3, -11 + i * 5], C.white, 1.6); D.circ(0, -20, 3.4, C.pink, 1.6); D.poly([-10, 4, 10, 4, 7, 18, -7, 18], C.orange, 2.4);
    } },
    { id: 'clock', name: 'Alarm clock', clue: 'Ringing for a stallholder who overslept.', draw() {
      D.line([-8, 12, -12, 18], INK, 4); D.line([8, 12, 12, 18], INK, 4); D.arc(-8, -12, 6, 2.5, 5.7, C.red, 2.2); D.arc(8, -12, 6, 3.7, 6.9, C.red, 2.2); D.line([0, -12, 0, -18], INK, 3); D.circ(0, 2, 14, C.red, 2.6); D.circ(0, 2, 9.6, '#fffbe8', 1.8); D.line([0, -4, 0, 2, 5, 4], INK, 2.2);
    } },
    { id: 'plane', name: 'Paper plane', clue: 'It glided over the lanes and got stuck up high.', draw() {
      D.poly([-19, -3, 19, -13, -3, 14], '#ffffff', 2.4); D.poly([-7, 0, 19, -13, -3, 14], '#dfe6ea', 2); D.poly([-7, 0, 19, -13, -9, 11], '#c3d0d9', 1.8);
    } },
    { id: 'globe', name: 'Snow globe', clue: 'The only snow on the green hill.', draw() {
      D.circ(0, -3, 14.5, GLASS, 2.6); D.arc(0, -3, 12.5, 0.35, PI - 0.35, '#ffffff', 1.2); D.poly([-5, 4, 5, 4, 0, -9], '#7fb377', 1.7); D.circ(-8, -6, 1.6, '#ffffff', 0.8); D.circ(7, -9, 1.6, '#ffffff', 0.8); D.circ(8, 0, 1.6, '#ffffff', 0.8); D.poly([-12, 9, 12, 9, 15, 18, -15, 18], C.brown, 2.4);
    } },
    { id: 'rocket', name: 'Toy rocket', clue: 'Ready for launch beside the big wheel.', draw() {
      D.at(0, 0, () => { D.poly([-7, 4, -15, 14, -6, 12], C.red, 2); D.poly([7, 4, 15, 14, 6, 12], C.red, 2); D.poly([-4, 13, 0, 21, 4, 13], C.yellow, 1.8); D.soft([-8, 13, -9, -8, 0, -27, 9, -8, 8, 13], '#ffffff', 2.4); D.poly([-6, -10, 0, -20, 6, -10], C.red, 1.8); D.circ(0, -2, 4, C.sky, 2); }, 0.3);
    } },
  ];
  T.itemById = Object.fromEntries(T.ITEMS.map((i) => [i.id, i]));
  T.kind('item', [-34, -34, 34, 34], (o) => {
    const was = D.rich; D.rich = true; D.at(0, 0, () => T.itemById[o.id].draw(), 0, 0.92); D.rich = was;
  }, { live: 1 });
})();
