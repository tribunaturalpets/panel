/* Conserva la posición de desplazamiento cuando una página vuelve a dibujar su contenido.
   Muchas páginas, al guardar algo (aceptar, marcar, cambiar un estado), vuelven a pintar la lista o la tabla:
   - si la tabla tiene su propio desplazamiento (p. ej. .tw con altura máxima), el elemento nuevo empieza arriba;
   - si la página queda un instante más corta («Cargando…»), el navegador sube al principio.
   Aquí se recuerda dónde estaba la persona y se la devuelve ahí después del redibujo.
   No interfiere con desplazamientos hechos a propósito (window.scrollTo, scrollIntoView, enlaces #) ni con los de la persona.
   Lo cargan comun/apps.js y ventas/menu.js; se activa una sola vez por página. */
(function () {
  'use strict';
  if (window.__tribuScroll) return; window.__tribuScroll = true;
  var ahora = function () { return Date.now(); };
  var ultMut = 0, ultUsuario = 0, ultIntencion = 0;
  var guardY = window.scrollY || 0, guardX = window.scrollX || 0;
  var objetivo = null;               // {y, hasta}: posición de la página a recuperar
  var cajas = new Map();             // clave -> {top, left, nodo}: elementos con desplazamiento propio

  // Lo que hace la persona (rueda, toque, teclas, arrastrar la barra) cuenta como desplazamiento querido
  var apretado = false;   // mientras la persona tiene el botón apretado (p. ej. arrastrando la barra) todo desplazamiento es suyo
  ['wheel', 'touchstart', 'touchmove', 'keydown', 'pointerdown'].forEach(function (t) {
    window.addEventListener(t, function () { ultUsuario = ahora(); objetivo = null; if (t === 'pointerdown') apretado = true; }, { capture: true, passive: true });
  });
  ['pointerup', 'pointercancel', 'blur'].forEach(function (t) { window.addEventListener(t, function () { apretado = false; ultUsuario = ahora(); }, true); });
  var deUsuario = function () { return apretado || ahora() - ultUsuario < 600; };
  // Desplazamientos hechos a propósito por la página
  var marcar = function () { ultIntencion = ahora(); objetivo = null; };
  ['scrollTo', 'scroll', 'scrollBy'].forEach(function (m) {
    var orig = window[m]; if (typeof orig !== 'function') return;
    window[m] = function () { marcar(); var r = orig.apply(window, arguments); guardY = window.scrollY; guardX = window.scrollX; return r; };
  });
  var siv = Element.prototype.scrollIntoView;
  if (siv) Element.prototype.scrollIntoView = function () { marcar(); return siv.apply(this, arguments); };
  window.addEventListener('hashchange', marcar);

  // Clave estable de un elemento con desplazamiento propio: su id, o su clase y su posición entre los de la misma clase
  var clave = function (el) {
    if (el.id) return '#' + el.id;
    var c = (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).sort().join('.');
    if (!c) return null;
    var mismos = document.getElementsByClassName(c.split('.')[0]), i = 0, n = 0;
    for (; i < mismos.length; i++) { var m = mismos[i]; if (((m.getAttribute('class') || '').trim().split(/\s+/).sort().join('.')) === c) { if (m === el) return '.' + c + '@' + n; n++; } }
    return null;
  };

  document.addEventListener('scroll', function (e) {
    var t = e.target;
    if (t === document || t === document.documentElement || t === document.body) {
      // un salto que llega justo después de un redibujo (sin acción de la persona) no se toma como la posición buscada
      if (ahora() - ultMut < 250 && !deUsuario() && ahora() - ultIntencion > 600) return;
      guardY = window.scrollY; guardX = window.scrollX; return;
    }
    if (!(t instanceof Element)) return;
    if (ahora() - ultMut < 250 && !deUsuario()) return;
    var k = clave(t); if (k) cajas.set(k, { top: t.scrollTop, left: t.scrollLeft, nodo: t });
  }, true);

  var pendiente = false;
  var revisar = function () {
    pendiente = false;
    // 1) cajas con desplazamiento propio que fueron reemplazadas por una nueva
    cajas.forEach(function (v, k) {
      if (v.nodo && v.nodo.isConnected) return;
      var nuevo = null;
      if (k.charAt(0) === '#') nuevo = document.getElementById(k.slice(1));
      else { var p = k.lastIndexOf('@'), cls = k.slice(1, p).split('.'), idx = +k.slice(p + 1), lista = [].filter.call(document.getElementsByClassName(cls[0]), function (m) { return ((m.getAttribute('class') || '').trim().split(/\s+/).sort().join('.')) === cls.join('.'); }); nuevo = lista[idx] || null; }
      if (!nuevo) return;
      if (nuevo.scrollTop === 0 && v.top > 0) nuevo.scrollTop = v.top;
      if (nuevo.scrollLeft === 0 && v.left > 0) nuevo.scrollLeft = v.left;
      v.nodo = nuevo;
    });
    // 2) la página: si bajó sola tras el redibujo, vuelve adonde estaba (mientras el contenido lo permita)
    if (deUsuario() || ahora() - ultIntencion < 600) { objetivo = null; return; }
    var y = window.scrollY;
    if (!objetivo && guardY - y > 40) objetivo = { y: guardY, x: guardX, hasta: ahora() + 4000 };
    if (objetivo) {
      if (ahora() > objetivo.hasta) { objetivo = null; return; }
      var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (max >= objetivo.y - 2) { var o = objetivo; objetivo = null; window.scrollTo(o.x, o.y); ultIntencion = 0; guardY = o.y; }
    }
  };
  var programar = function () { ultMut = ahora(); if (pendiente) return; pendiente = true; requestAnimationFrame(function () { requestAnimationFrame(revisar); }); };
  var iniciar = function () { new MutationObserver(programar).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
})();
