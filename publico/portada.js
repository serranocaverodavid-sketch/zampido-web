// Barra de arriba: marca el apartado que está a la vista.
const enlaces = [...document.querySelectorAll('.flotante nav a')];
const partes = enlaces.map((a) => document.querySelector(a.hash));
function marcar() {
  const linea = innerHeight * 0.4, i = partes.findIndex((p) => { const r = p.getBoundingClientRect(); return r.top <= linea && r.bottom > linea; });
  const alFinal = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  enlaces.forEach((a, k) => { if (k === (alFinal ? enlaces.length - 1 : i)) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}
addEventListener('scroll', marcar, { passive: true }); addEventListener('resize', marcar); marcar();

// ---- Prueba en vivo de la portada: lo que se toca en el móvil sale en cocina.
const PLATOS = ['Nigiri de salmón', 'California roll', 'Pollo teriyaki', 'Mochi de té verde'];
const TOPE = 6;
const cesta = new Map();
let pedidos = 0;
const $ = (id) => document.getElementById(id);
const crear = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto) e.textContent = texto; return e; };
const enCesta = () => [...cesta.values()].reduce((a, b) => a + b, 0);
let gastados = 0;

const botones = PLATOS.map((nombre) => {
  const li = crear('li'), cuenta = crear('b', 'num'), b = crear('button', 'mas');
  b.type = 'button'; b.setAttribute('aria-label', `Añadir ${nombre}`); b.append(Object.assign(crear('span', '', '+'), { ariaHidden: 'true' }));
  b.addEventListener('click', () => { cesta.set(nombre, (cesta.get(nombre) || 0) + 1); pintar(); });
  li.append(crear('span', '', nombre), cuenta, b); $('platos').append(li);
  return { nombre, cuenta, b };
});
function pintar() {
  const quedan = TOPE - gastados - enCesta();
  for (const { nombre, cuenta, b } of botones) { cuenta.textContent = cesta.get(nombre) || ''; b.disabled = quedan <= 0; }
  const agotada = gastados >= TOPE;
  $('quedan').textContent = agotada ? 'Tanda completa. En el local, la siguiente se abre a los pocos minutos.' : quedan ? `Toca lo que quieras pedir. ${quedan === 1 ? 'Queda 1 plato' : `Quedan ${quedan} platos`} en esta tanda.` : 'Has llegado al tope de la tanda. Mándalo a cocina.';
  $('mandar').disabled = !agotada && !cesta.size;
  $('mandar').textContent = agotada ? 'Empezar otra tanda' : 'Mandar a cocina';
}
$('mandar').addEventListener('click', () => {
  if (gastados >= TOPE) { gastados = 0; $('comandas').replaceChildren(); return pintar(); }
  gastados += enCesta(); pedidos++;
  const t = crear('article', 'comanda amarilla'), ul = crear('ul', 'lineas');
  for (const [nombre, n] of cesta) { const li = crear('li'); li.append(crear('span', 'cant num', `${n}×`), nombre); ul.append(li); }
  t.append(crear('h4', '', 'Mesa 7'), crear('p', 'peq', `Pedido ${pedidos}, de Ana`), ul);
  $('comandas').prepend(t);
  while ($('comandas').children.length > 2) $('comandas').lastChild.remove();
  cesta.clear(); pintar();
});
pintar();
