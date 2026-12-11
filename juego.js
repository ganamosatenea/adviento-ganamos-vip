// ===================== GANAMOS VIP · CALENDARIO DE ADVIENTO =====================
// ================= CONFIGURACIÓN (cambiá estos valores para ajustarlo) =================
const AÑO = 2026;
const DIA_INICIO = 15;          // primer día del calendario (diciembre)
const DIA_FIN = 31;             // último día del calendario (diciembre)
// Probabilidad de cada premio en un día común (suman 100)
const PREMIOS = { 50: 35, 100: 40, 150: 22, 200: 3 };
// Días especiales (24, 25 y 31): en vez de bono, regalan % de FICHAS REALES
const PREMIOS_ESPECIALES = { fr30: 45, fr40: 30, fr50: 17, fr70: 8 };   // 30% (45) · 40% (30) · 50% (17) · 70% (8, el más difícil)
// Cómo se muestra cada premio: en la casilla (corto) y en el cartel final
const INFO = {
  fr30: { corto: '30% reales', label: '30% EN FICHAS REALES', big: false },
  fr40: { corto: '40% reales', label: '40% EN FICHAS REALES', big: false },
  fr50: { corto: '50% reales', label: '50% EN FICHAS REALES', big: true },
  fr70: { corto: '70% reales', label: '70% EN FICHAS REALES', big: true }
};
// Texto de un premio guardado (los bonos comunes son números: 50, 100…)
const corto = (v) => INFO[v] ? INFO[v].corto : v + '%';
const largo = (v) => INFO[v] ? INFO[v].label : 'BONO DEL ' + v + '%';
const DIAS_ESPECIALES = { 24: 'Nochebuena', 25: 'Navidad', 31: 'Fin de año' };
// =====================================================================================

const TZ = 'America/Argentina/Buenos_Aires';
const cal = document.getElementById('cal');
const statusEl = document.getElementById('status');

// --- Modo prueba: agregá ?dia=20 al link para ver cómo funciona el 20 de diciembre ---
const params = new URLSearchParams(location.search);
const TEST_DAY = params.get('dia') ? parseInt(params.get('dia'), 10) : null;
const TEST = TEST_DAY !== null && !isNaN(TEST_DAY);

function realTodayAR() { return new Date().toLocaleDateString('en-CA', { timeZone: TZ }); }   // AAAA-MM-DD
const todayStr = TEST ? `${AÑO}-12-${String(TEST_DAY).padStart(2, '0')}` : realTodayAR();
const [ty, tm, td] = todayStr.split('-').map(Number);
const dateKey = (d) => `${AÑO}-12-${String(d).padStart(2, '0')}`;

const HIST_KEY = TEST ? 'ganamosVipAdvientoHistorial-prueba' : 'ganamosVipAdvientoHistorial';
function loadHist() { try { return JSON.parse(localStorage.getItem(HIST_KEY)) || {}; } catch (e) { return {}; } }
function saveHist(h) { try { localStorage.setItem(HIST_KEY, JSON.stringify(h)); } catch (e) {} }

// ¿En qué momento del calendario estamos?
let phase;   // 'antes' | 'durante' | 'despues'
if (ty < AÑO || (ty === AÑO && (tm < 12 || td < DIA_INICIO))) phase = 'antes';
else if (ty === AÑO && tm === 12 && td <= DIA_FIN) phase = 'durante';
else phase = 'despues';
const today = phase === 'durante' ? td : null;

let canOpen = false;

function dayLabel(d) {
  const dt = new Date(Date.UTC(AÑO, 11, d, 15));
  return dt.toLocaleDateString('es-AR', { weekday: 'long', timeZone: 'UTC' });
}

function render() {
  const hist = loadHist();
  cal.innerHTML = '';
  for (let d = DIA_INICIO; d <= DIA_FIN; d++) {
    const el = document.createElement('div');
    el.className = 'door';
    if (DIAS_ESPECIALES[d]) el.classList.add('special');
    if (d === DIA_FIN && (DIA_FIN - DIA_INICIO + 1) % 4 === 1) el.classList.add('big');
    const key = dateKey(d);
    let tag = DIAS_ESPECIALES[d] ? '⭐ ' + DIAS_ESPECIALES[d] : '';
    if (hist[key] != null) { el.classList.add('opened'); tag = corto(hist[key]); }
    else if (today === null && phase === 'antes') el.classList.add('future');
    else if (phase === 'despues' || (today !== null && d < today)) { el.classList.add('missed'); tag = '💤 Te lo perdiste'; }
    else if (d === today) { el.classList.add('today'); tag = '¡HOY!'; }
    else el.classList.add('future');
    el.innerHTML = `<span class="num">${d}${el.classList.contains('opened') ? ' DIC' : ''}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`;
    if (d === today && hist[key] == null) el.addEventListener('click', () => openToday(el));
    cal.appendChild(el);
  }
}

function setStatus() {
  if (phase === 'antes') {
    const start = Date.UTC(AÑO, 11, DIA_INICIO);
    const now = Date.UTC(ty, tm - 1, td);
    const left = Math.round((start - now) / 86400000);
    statusEl.innerHTML = `🎄 El calendario arranca el ${dayLabel(DIA_INICIO)} ${DIA_INICIO} de diciembre
      <small>Faltan ${left} ${left === 1 ? 'día' : 'días'} · ¡Volvé ese día para abrir el primer regalo!</small>`;
  } else if (phase === 'despues') {
    statusEl.innerHTML = '🥂 ¡El calendario terminó! <small>Gracias por jugar. ¡Feliz año nuevo!</small>';
  } else {
    const hist = loadHist();
    const opened = hist[dateKey(today)] != null;
    statusEl.innerHTML = opened
      ? `Hoy ya abriste tu regalo 🎁 <small>Volvé mañana para abrir el ${today < DIA_FIN ? today + 1 : '¡último ya fue!'}</small>`
      : `Hoy es ${dayLabel(today)} ${today}: ¡abrí tu regalo! 🎁 <small>Tocá la casilla que dice ¡HOY!</small>`;
  }
}

function openToday(el) {
  if (!canOpen) return;
  canOpen = false;
  const weights = DIAS_ESPECIALES[today] ? PREMIOS_ESPECIALES : PREMIOS;
  const bonus = G.pick(weights);
  const hist = loadHist();
  hist[dateKey(today)] = bonus;
  saveHist(hist);
  G.save({ done: false, bonus, dia: today });
  el.classList.remove('today');
  el.classList.add('shake');
  setTimeout(() => {
    el.classList.remove('shake');
    render();
    setStatus();
    G.finish({ bonus, label: largo(bonus), score: `${today}/12${DIAS_ESPECIALES[today] ? ' ⭐' : ''}`, delay: 700,
      extra: { dia: today, big: !!(INFO[bonus] && INFO[bonus].big) } });
  }, 950);
}

// Nieve
(function snow() {
  const box = document.getElementById('snow');
  for (let i = 0; i < 26; i++) {
    const f = document.createElement('i');
    f.textContent = '❄';
    f.style.left = Math.random() * 100 + 'vw';
    f.style.fontSize = (10 + Math.random() * 14) + 'px';
    f.style.animationDuration = (7 + Math.random() * 9) + 's';
    f.style.animationDelay = (-Math.random() * 12) + 's';
    box.appendChild(f);
  }
})();

if (TEST) {
  const bar = document.getElementById('test-bar');
  bar.hidden = false;
  bar.textContent = `MODO PRUEBA: simulando el ${TEST_DAY} de diciembre (no afecta a los jugadores)`;
}

render();
setStatus();

// Solo pide usuario y deja jugar mientras dura el calendario
if (phase === 'durante') {
  G.setup({
    key: TEST ? 'ganamosVipAdvientoJugada-prueba-' + TEST_DAY : 'ganamosVipAdvientoJugada',
    title: 'Calendario de Adviento VIP',
    howTo: `Del ${DIA_INICIO} al ${DIA_FIN} de diciembre podés abrir un regalo por día. El 24, el 25 y el 31 son especiales: ¡regalan del 30% al 70% en fichas reales! No te pierdas ninguno.`,
    gateNote: 'Exclusivo VIP · ⭐ el 24, 25 y 31: del 30% al 70% en fichas reales',
    scoreLabel: 'Día',
    onReady() { canOpen = true; },
    finishFromSaved(p) {
      const h = loadHist(); h[dateKey(today)] = p.bonus; saveHist(h);
      return { bonus: p.bonus, label: largo(p.bonus), score: `${today}/12`, extra: { dia: today } };
    },
    onLocked(p) {
      const h = loadHist();
      if (p && p.bonus != null && h[dateKey(today)] == null) { h[dateKey(today)] = p.bonus; saveHist(h); }
      render(); setStatus();
    }
  });
}
