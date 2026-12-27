/* Dibujos SVG de las islas y el barco. La luz viene siempre de la izquierda. */
const palmera = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-4 0Q2-30-6-58L2-60Q12-28 7 0Z" fill="#a8683a"/><path d="M2 0Q9-28 0-59L2-60Q12-28 7 0Z" fill="#7d4826"/>
<path d="M-2-58Q-26-76-44-52Q-22-60-2-56Z" fill="#2fa35a"/><path d="M-2-58Q-18-90-40-82Q-18-76-2-56Z" fill="#46c06f"/>
<path d="M-2-58Q22-80 42-56Q20-62-2-55Z" fill="#1f7f45"/><path d="M-2-58Q8-92 34-88Q14-78 0-56Z" fill="#2fa35a"/>
<circle cx="-5" cy="-54" r="5" fill="#6b3c1d"/><circle cx="4" cy="-53" r="5" fill="#54301a"/></g>`;

const DETALLE = {
  hola: `${palmera(82, 118, 1.15)}<rect x="150" y="62" width="5" height="56" fill="#7d4826"/><path d="M155 62Q172 54 186 64T214 62V90Q198 98 186 90T155 90Z" fill="#ff5a4f"/><path d="M186 64Q200 71 214 62V90Q198 98 186 90Z" fill="#d93d38"/>`,
  palabra: `<path d="M96 76h70v44H96z" fill="#fff4dc"/><path d="M140 76h26v44h-26z" fill="#ecd3a4"/><path d="M84 80L131 42L178 80Z" fill="#ff5a4f"/><path d="M131 42L178 80H140Z" fill="#d93d38"/><path d="M110 120V98a9 9 0 0 1 18 0v22z" fill="#7d4826"/><rect x="144" y="90" width="14" height="14" rx="2" fill="#57c4d8"/>${palmera(208, 120, .95)}`,
  volcan: `<path d="M78 120Q112 96 124 44H168Q180 96 222 120Z" fill="#9a5a4a"/><path d="M168 44Q180 96 222 120H158Q166 80 150 44Z" fill="#743c33"/><ellipse cx="146" cy="44" rx="22" ry="6" fill="#ffb02e"/><path d="M134 46Q138 74 130 92Q142 88 144 66Q150 84 158 80Q150 62 158 46Z" fill="#ff5a2f"/><g fill="#fff" opacity=".85"><circle cx="146" cy="26" r="10"/><circle cx="160" cy="15" r="13"/><circle cx="178" cy="8" r="8"/></g>${palmera(64, 124, .7)}`,
  faro: `<path d="M132 120L138 44H162L168 120Z" fill="#fff"/><path d="M152 44H162L168 120H154Z" fill="#d5dfe3"/><path d="M136 66H164L165.500 82H134.500ZM133 100H167L168 116H132Z" fill="#ff5a4f"/><rect x="134" y="38" width="32" height="7" rx="2" fill="#07485b"/><rect x="140" y="20" width="20" height="18" fill="#ffd84d"/><path d="M136 21L150 7L164 21Z" fill="#d93d38"/><path d="M140 24L62 10V46L140 34Z" fill="#fff3b0" opacity=".65"/>${palmera(212, 122, .8)}`,
  bahia: `<path d="M66 120L124 34L158 84L176 62L222 120Z" fill="#6d8f9c"/><path d="M124 34L158 84L176 62L222 120H132Q146 80 124 34Z" fill="#4c6d7a"/><path d="M124 34L104 64L116 60L124 70L133 60L142 62Z" fill="#fff"/><path d="M84 120L104 88L126 120Z" fill="#ff8f5a"/><path d="M104 88L126 120H108Z" fill="#d96532"/>`,
  castillo: `<path d="M98 66h94v54H98z" fill="#d9c9a8"/><path d="M150 66h42v54h-42z" fill="#b9a57e"/><path d="M86 46h8v7h8v-7h8v7h8v-7h6v74H86z" fill="#eadcbd"/><path d="M168 46h8v7h8v-7h8v7h8v-7h6v74h-38z" fill="#c6b28b"/><path d="M130 120V98a15 15 0 0 1 30 0v22z" fill="#54301a"/><path d="M104 46V22h3v24zM187 46V22h3v24z" fill="#54301a"/><path d="M107 22l20 7l-20 7zM190 22l20 7l-20 7z" fill="#ff5a4f"/>`
};
const dibujoIsla = id => `<svg viewBox="0 0 290 168" aria-hidden="true">
<ellipse cx="146" cy="140" rx="140" ry="24" fill="#fff" opacity=".35"/><path d="M14 138Q50 102 146 104T278 138Q230 160 146 160T14 138Z" fill="#ffe2a0"/><path d="M146 160Q230 160 278 138Q262 122 236 114Q230 142 146 160Z" fill="#eebf70"/>
<path d="M44 128Q80 100 146 102T250 126Q210 140 146 140T44 128Z" fill="#6ccb5f"/><path d="M146 140Q210 140 250 126Q238 116 220 110Q206 130 146 140Z" fill="#46a84e"/>${DETALLE[id] || palmera(146, 120)}</svg>`;

const BARCO = `<svg class="barco" viewBox="0 0 90 84" aria-hidden="true"><rect x="42" y="6" width="4" height="50" fill="#7d4826"/><path d="M40 10Q14 28 12 50H40Z" fill="#fff"/><path d="M48 14Q74 30 74 50H48Z" fill="#ffd84d"/><path d="M8 54H82Q76 78 62 78H28Q14 78 8 54Z" fill="#ff5a4f"/><path d="M46 54H82Q76 78 62 78H46Z" fill="#d93d38"/></svg>`;
