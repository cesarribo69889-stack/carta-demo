// Funcionamiento de la demo: carta, carrito y confirmación.
// Los datos de cada local están en datos.js y en la carpeta locales.
(function () {
  'use strict';

  const MAX_POR_PLATO = 20;
  const CLAVE = 'demo-carrito' + (LOCAL.id ? '-' + LOCAL.id : ''); // un carrito por local
  // Con ?mesa=5 (el QR de la mesa 5) solo se pide para esa mesa.
  const conMesa = /[?&]mesa=([1-9]\d{0,2})(&|$)/.exec(location.search);
  const MESA = conMesa && (LOCAL.modos || []).includes('mesa') ? conMesa[1] : '';
  const MODOS = MESA ? ['mesa'] : LOCAL.modos || ['delivery', 'recojo'];

  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  // Los montos se calculan en céntimos para que no haya errores de redondeo.
  const centimos = (s) => Math.round(s * 100);
  // \u00a0 es un espacio que no deja partir el precio en dos líneas.
  const soles = (c) => 'S/\u00a0' + (c / 100).toFixed(2);

  const PLATOS = {};
  CARTA.forEach((cat) => cat.platos.forEach((p) => { PLATOS[p.id] = p; }));

  // ---------- Carrito ----------
  // Cada línea: { id, tamano, eleccion, cremas: [], extras: [], nota, cantidad }

  function lineaValida(l) {
    const p = l && PLATOS[l.id];
    return !!p && !p.agotado &&
      (p.tamanos ? !!p.tamanos[l.tamano] : l.tamano === null) &&
      (p.elige ? p.elige.opciones.includes(l.eleccion) : !l.eleccion) &&
      Array.isArray(l.cremas) && l.cremas.every((c) => p.cremas && LOCAL.cremas.includes(c)) &&
      Array.isArray(l.extras) && l.extras.every((e) => p.extras && LOCAL.extras.some((x) => x.nombre === e)) &&
      typeof l.nota === 'string' &&
      Number.isInteger(l.cantidad) && l.cantidad >= 1 && l.cantidad <= MAX_POR_PLATO;
  }

  function leerCarrito() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE));
      return Array.isArray(datos) ? datos.filter(lineaValida) : [];
    } catch (e) { return []; }
  }

  function guardarCarrito() {
    try { localStorage.setItem(CLAVE, JSON.stringify(carrito)); } catch (e) { /* modo privado */ }
  }

  let carrito = leerCarrito();

  function precioUnidad(l) {
    const p = PLATOS[l.id];
    const base = p.tamanos ? p.tamanos[l.tamano].precio : p.precio;
    return LOCAL.extras.filter((x) => l.extras.includes(x.nombre))
      .reduce((suma, x) => suma + centimos(x.precio), centimos(base));
  }

  const subtotal = () => carrito.reduce((s, l) => s + precioUnidad(l) * l.cantidad, 0);
  const conDelivery = () => campo('modo') === 'delivery';
  // Si no se sabe el costo del delivery, no se inventa: queda por confirmar.
  const envioPendiente = () => conDelivery() && LOCAL.costoDelivery === null;
  const envio = () => (conDelivery() && !envioPendiente() ? centimos(LOCAL.costoDelivery) : 0);
  const total = () => subtotal() + envio();
  const unidades = () => carrito.reduce((s, l) => s + l.cantidad, 0);

  function nombreLinea(l) {
    const p = PLATOS[l.id];
    return p.nombre + (p.tamanos ? ' (' + p.tamanos[l.tamano].nombre + ')' : '');
  }

  function detalles(l) {
    const d = [];
    if (l.eleccion) d.push(PLATOS[l.id].elige.titulo + ': ' + l.eleccion);
    if (PLATOS[l.id].cremas) d.push(l.cremas.length ? 'Cremas: ' + l.cremas.join(', ') : 'Sin cremas');
    if (l.extras.length) d.push('Extras: ' + l.extras.join(', '));
    if (l.nota) d.push('Nota: ' + l.nota);
    return d;
  }

  const firma = (l) => JSON.stringify([l.id, l.tamano, l.eleccion, l.cremas, l.extras, l.nota]);

  function agregar(nueva) {
    const igual = carrito.find((l) => firma(l) === firma(nueva));
    if (igual) igual.cantidad = Math.min(MAX_POR_PLATO, igual.cantidad + nueva.cantidad);
    else carrito.push(nueva);
  }

  // ---------- Nombre y colores del local ----------
  const COLORES = {
    Rojo: { noche: '#1c1714', amarillo: '#ffc21f', accion: '#d0181f' },
    Verde: { noche: '#10211a', amarillo: '#ffd15c', accion: '#1b7a3d' },
    Azul: { noche: '#0d1a2e', amarillo: '#ffcf5a', accion: '#1a56b8' },
    Naranja: { noche: '#1c130d', amarillo: '#ffb347', accion: '#b84300' },
  };
  const NOMBRE_BASE = LOCAL.nombre;
  const CLAVE_PRUEBA = 'demo-negocio';
  let prueba = { nombre: '', color: 'Rojo' };

  function leerPrueba() {
    try {
      const p = JSON.parse(localStorage.getItem(CLAVE_PRUEBA));
      if (p && typeof p.nombre === 'string' && Object.keys(COLORES).includes(p.color)) prueba = { nombre: p.nombre.slice(0, 30), color: p.color };
    } catch (e) { /* modo privado */ }
  }

  function pintarMarca() {
    if (LOCAL.probar) {
      LOCAL.nombre = prueba.nombre || NOMBRE_BASE;
      LOCAL.colores = COLORES[prueba.color];
      $('#probar-texto').textContent = prueba.nombre ? 'Así se vería tu carta.' : '¿Tienes un negocio?';
      $('#probar-abrir').textContent = prueba.nombre ? 'Cambiar nombre o color' : 'Ponle tu nombre y tu color';
    }
    document.title = LOCAL.nombre + ' | Carta';
    $('#local-nombre').textContent = LOCAL.nombre;
    $('#nav-nombre').textContent = LOCAL.nombre;
    $('#nav-sello').textContent = LOCAL.nombre.charAt(0).toUpperCase();
    if (!LOCAL.colores) return;
    const raiz = document.documentElement.style;
    Object.keys(LOCAL.colores).forEach((c) => raiz.setProperty('--' + c, LOCAL.colores[c]));
    const n = parseInt(LOCAL.colores.noche.slice(1), 16);
    raiz.setProperty('--noche-rgb', [n >> 16, (n >> 8) & 255, n & 255].join(', '));
    $('meta[name="theme-color"]').content = LOCAL.colores.noche;
  }

  let pruebaAntes = null;
  function guardarPrueba() {
    try { localStorage.setItem(CLAVE_PRUEBA, JSON.stringify(prueba)); } catch (e) { /* modo privado */ }
    pintarMarca();
  }

  function abrirPrueba() {
    pruebaAntes = Object.assign({}, prueba);
    $('#probar-nombre').value = prueba.nombre;
    $('#probar-form').elements.color.value = prueba.color;
    $('#probar-dialogo').showModal();
  }

  // Cancelar deshace lo que se vio mientras se probaba.
  function cancelarPrueba() {
    prueba = pruebaAntes;
    guardarPrueba();
    $('#probar-dialogo').close();
  }

  function iniciarPrueba() {
    if (!LOCAL.probar) return;
    leerPrueba();
    $('#probar').hidden = false;
    $('#probar-colores').innerHTML = Object.keys(COLORES).map((c) => `
      <label class="opcion"><input type="radio" name="color" value="${c}"${c === prueba.color ? ' checked' : ''}>
      <span><i style="background: ${COLORES[c].accion}"></i>${c}</span></label>`).join('');
    $('#probar-form').addEventListener('input', () => {
      // Sin asteriscos: en WhatsApp sirven para las negritas.
      prueba = {
        nombre: $('#probar-nombre').value.replace(/[*\s]+/g, ' ').trim(),
        color: $('#probar-form').elements.color.value,
      };
      guardarPrueba();
    });
    $('#probar-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      $('#probar-dialogo').close();
    });
    $('#probar-cancelar').addEventListener('click', cancelarPrueba);
    $('#probar-dialogo').addEventListener('cancel', (ev) => { ev.preventDefault(); cancelarPrueba(); });
  }

  // ---------- Pantalla 1: carta ----------
  function pintarCarta() {
    pintarMarca();
    $('#local-lema').textContent = LOCAL.lema;
    if (LOCAL.portada) {
      $('#portada-foto').src = LOCAL.portada;
      $('#portada-foto').hidden = false;
    }
    const datos = [['reloj', LOCAL.horario]];
    if (MODOS.includes('mesa')) datos.push(['mesa', 'Pide desde tu mesa']);
    if (MODOS.includes('delivery') && LOCAL.costoDelivery !== null) datos.push(['moto', 'Delivery ' + soles(centimos(LOCAL.costoDelivery))]);
    if (MODOS.includes('recojo')) datos.push(['bolsa', 'Recojo gratis']);
    if (LOCAL.pagos.length) datos.push(['pago', LOCAL.pagos.join(', ')]);
    $('#datos-local').innerHTML = datos.filter((d) => d[1]).map((d) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[d[0]]}</svg>${esc(d[1])}</li>`).join('');
    $('#cinta').textContent = MESA ? 'Mesa ' + MESA : LOCAL.cinta || 'Carta de demostración';
    $('#pie').innerHTML = `<strong>${esc(LOCAL.nombre)}</strong>` + esc('Carta digital hecha con ' + APP_NAME + '. ' + (LOCAL.pie || 'Local y precios de ejemplo.'));
    if (LOCAL.creditos) $('#pie').insertAdjacentHTML('beforeend', ` <a href="${esc(LOCAL.creditos)}">Autores de las fotos</a>`);

    const recomendados = Object.values(PLATOS).filter((p) => p.recomendado && p.foto && !p.agotado);
    const grupos = CARTA.map((c, i) => ({ id: String(i), nombre: c.categoria, platos: c.platos }));
    if (recomendados.length) grupos.unshift({ id: 'r', nombre: 'Recomendados', platos: recomendados });
    elegida = grupos[0].id;
    pintarPortada(recomendados);

    $('#categorias').innerHTML = grupos.map((g) => {
      const conFoto = g.platos.find((p) => p.foto);
      const marca = g.id === 'r' ? `<span class="marca-estrella">${ESTRELLA}</span>` : conFoto ? `<img src="${foto(conFoto, true)}" width="38" height="38" alt="">` : '';
      return `<button type="button" data-cat="${g.id}">${marca}${esc(g.nombre)}</button>`;
    }).join('');

    $('#platos').innerHTML = grupos.map((g) => `
      <section class="seccion" id="seccion-${g.id}" aria-labelledby="titulo-${g.id}">
        <h2 id="titulo-${g.id}">${esc(g.nombre)}</h2>
        <ul class="rejilla">${g.platos.map(htmlPlato).join('')}</ul>
      </section>`).join('');
    filtrar();

    $('#pagos').innerHTML = LOCAL.pagos.map((p, i) => `
      <label class="opcion"><input type="radio" name="pago" value="${esc(p)}"${i ? '' : ' checked'}><span>${esc(p)}</span></label>`).join('');
    $('#grupo-pago').hidden = !LOCAL.pagos.length;

    document.querySelectorAll('[name="modo"]').forEach((r) => { r.defaultChecked = r.value === MODOS[0]; });
    document.querySelectorAll('[data-modo]').forEach((m) => { m.hidden = !MODOS.includes(m.dataset.modo); });
    $('#grupo-modo').hidden = MODOS.length < 2;
    $('#mesa').defaultValue = MESA;
    $('#mesa').readOnly = !!MESA;
  }

  const foto = (p, mini) => 'fotos/' + esc(p.id) + (mini ? '-mini' : '') + '.webp';

  const precioDesde = (p) => (p.tamanos
    ? 'Desde ' + soles(Math.min.apply(null, p.tamanos.map((t) => centimos(t.precio))))
    : soles(centimos(p.precio)));

  // Foto del plato o, si no tiene, su dibujo.
  function htmlImagen(p) {
    return p.foto
      ? `<img class="mini" src="${foto(p, true)}" width="300" height="300" loading="lazy" alt="">`
      : `<span class="dibujo"${p.liquido ? ` style="--liquido: ${esc(p.liquido)}"` : ''}><svg aria-hidden="true"><use href="#d-${esc(p.dibujo)}"></use></svg></span>`;
  }

  function htmlPlato(p, i) {
    const incluye = p.incluye ? p.incluye.join(' · ') : p.descripcion;
    const imagen = p.foto ? `<img src="${foto(p)}" width="800" height="600" loading="lazy" alt="">` : htmlImagen(p);
    return `<li style="--i: ${i}" data-busca="${esc(sinTildes(p.nombre + ' ' + (p.descripcion || '') + ' ' + (p.incluye || []).join(' ')))}"><button type="button" class="plato" data-plato="${esc(p.id)}"${p.agotado ? ' disabled' : ''}>
      <span class="plato-foto">${imagen}${p.agotado ? '<span class="agotado">No disponible hoy</span>' : ''}</span>
      <span class="plato-texto">
        <span class="plato-nombre">${esc(p.nombre)}</span>
        ${incluye ? `<span class="plato-desc">${esc(incluye)}</span>` : ''}
        <span class="plato-pie"><span class="plato-precio">${precioDesde(p).replace('Desde ', '<span class="desde">Desde</span>')}</span>${p.agotado ? '' : `<span class="agregar">${MAS}Agregar<span class="en-pedido"></span></span>`}</span>
      </span>
    </button></li>`;
  }

  // En los platos que ya están en el pedido, el + se cambia por la cantidad.
  function pintarCantidades() {
    document.querySelectorAll('.plato[data-plato]').forEach((b) => {
      const mas = b.querySelector('.en-pedido');
      if (!mas) return;
      const n = carrito.filter((l) => l.id === b.dataset.plato).reduce((s, l) => s + l.cantidad, 0);
      mas.innerHTML = n ? `<span class="cuenta">${n}<span class="solo-lector"> en tu pedido</span></span>` : '';
    });
  }

  // ---------- Iconos ----------
  const MAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const ICONOS = {
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mesa: '<path d="M3 9h18M5 9l-1 11M19 9l1 11M12 9v11M8 20h8"/>',
    moto: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l-2-7H9M15 6h3l1 8"/>',
    bolsa: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    pago: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
  };

  // ---------- Portada: el negocio y dos platos destacados ----------
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  let slide = 0;
  let pausa = false;

  function pintarPortada(recomendados) {
    const platos = recomendados.filter((p, i) => i === 0 || i === 2);
    $('#slides').insertAdjacentHTML('beforeend', platos.map((p) => `<div class="slide de-plato" inert>
      <div class="slide-foto"><img src="${foto(p)}" width="800" height="600" alt=""></div>
      <div class="slide-texto">
        <h2>${esc(p.nombre)}</h2>
        <p class="lema">${esc(p.descripcion || '')}</p>
        <p class="sello-precio">${p.tamanos ? '<small>desde</small>' : ''}${precioDesde(p).replace('Desde ', '')}</p>
        <button type="button" class="boton" data-plato="${esc(p.id)}">Pedir ahora</button>
      </div></div>`).join(''));
    if (!platos.length) return;
    $('#puntos').innerHTML = [0, ...platos].map((p, i) => `<button type="button" data-slide="${i}" aria-label="Destacado ${i + 1}"${i ? '' : ' aria-current="true"'}></button>`).join('');
    const portada = $('#portada');
    let x = null;
    portada.addEventListener('pointerdown', (ev) => { x = ev.clientX; });
    portada.addEventListener('pointerup', (ev) => {
      if (x !== null && Math.abs(ev.clientX - x) > 50) irASlide(slide + (ev.clientX < x ? 1 : -1));
      x = null;
    });
    portada.addEventListener('mouseenter', () => { pausa = true; });
    portada.addEventListener('mouseleave', () => { pausa = false; });
    setInterval(() => {
      if (!pausa && !quieto.matches && !hoja && pantalla === 'carta' && !portada.contains(document.activeElement)) irASlide(slide + 1);
    }, 6000);
  }

  function irASlide(n) {
    const slides = document.querySelectorAll('.slide');
    slide = (n + slides.length) % slides.length;
    slides.forEach((el, i) => { el.classList.toggle('activa', i === slide); el.inert = i !== slide; });
    document.querySelectorAll('#puntos button').forEach((b, i) => b.setAttribute('aria-current', String(i === slide)));
  }

  // ---------- Movimiento ----------
  // Copia que se desvanece mientras el original ya está cerrado.
  function despedir(el) {
    if (quieto.matches) return;
    const copia = el.cloneNode(true);
    copia.removeAttribute('id');
    copia.classList.remove('entra');
    copia.classList.add('fantasma');
    copia.inert = true;
    document.body.appendChild(copia);
    setTimeout(() => copia.remove(), 240);
  }

  let relojAviso = null;
  function celebrar(id, desde) {
    const p = PLATOS[id];
    const cuenta = $('#nav-cuenta');
    cuenta.classList.remove('salta'); void cuenta.offsetWidth; cuenta.classList.add('salta');
    if (p.foto && desde && !quieto.matches && pantalla === 'carta') {
      const img = document.createElement('img');
      img.src = foto(p, true); img.alt = ''; img.className = 'vuela';
      img.style.left = (desde.x + desde.width / 2 - 36) + 'px';
      img.style.top = (desde.y - 36) + 'px';
      document.body.appendChild(img);
      const fin = $('#nav-carrito').getBoundingClientRect();
      img.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${fin.x + fin.width / 2 - desde.x - desde.width / 2}px, ${fin.y + fin.height / 2 - desde.y}px) scale(.25)`, opacity: .4 },
      ], { duration: 700, easing: 'cubic-bezier(.5, -.2, .3, 1)' }).onfinish = () => img.remove();
    }
    if (pantalla !== 'carta') return;
    const viejo = $('.aviso');
    if (viejo) viejo.remove();
    clearTimeout(relojAviso);
    document.body.insertAdjacentHTML('beforeend', `<div class="aviso" role="status"><span>Agregado: ${esc(p.nombre)}</span><a href="#/carrito">Ver pedido</a></div>`);
    relojAviso = setTimeout(() => { const a = $('.aviso'); if (a) a.remove(); }, 3500);
  }

  // ---------- Categorías y buscador ----------
  const sinTildes = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const ESTRELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.500l6.300-.8z"/></svg>';
  let elegida = null; // pastilla seleccionada

  // Sin búsqueda se ve solo la categoría elegida; al buscar, toda la carta.
  function filtrar() {
    const palabras = sinTildes($('#buscar').value).split(/\s+/).filter(Boolean);
    const buscando = palabras.length > 0;
    let hay = 0;
    document.querySelectorAll('#platos .seccion').forEach((seccion) => {
      const id = seccion.id.slice('seccion-'.length);
      const categoria = id === 'r' ? '' : sinTildes(CARTA[id].categoria);
      let enSeccion = 0;
      seccion.querySelectorAll('li').forEach((li) => {
        const si = palabras.every((p) => (categoria + ' ' + li.dataset.busca).includes(p));
        li.hidden = !si;
        if (si) enSeccion += 1;
      });
      seccion.hidden = buscando ? id === 'r' || !enSeccion : id !== elegida;
      if (!seccion.hidden) hay += enSeccion;
    });
    document.querySelectorAll('#categorias button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.cat === elegida));
    });
    $('#pantalla-carta').classList.toggle('buscando', buscando);
    $('#sin-resultados').textContent = hay ? '' : 'No hay platos con “' + $('#buscar').value.trim() + '”. Prueba con otra palabra.';
    $('#sin-resultados').hidden = hay > 0;
  }

  const altoNav = () => $('.nav').offsetHeight;
  const irALaCarta = () => {
    window.scrollTo(0, $('#categorias').getBoundingClientRect().top + window.scrollY - altoNav());
  };

  function elegir(boton) {
    elegida = boton.dataset.cat;
    filtrar();
    boton.scrollIntoView({ block: 'nearest', inline: 'center' });
    if ($('#categorias').getBoundingClientRect().top <= altoNav() + 1) irALaCarta();
  }

  function abrirBuscador(abierto) {
    $('#buscador').hidden = !abierto;
    $('#abrir-buscar').setAttribute('aria-expanded', String(abierto));
    if (abierto) $('#buscar').focus();
    else { $('#buscar').value = ''; filtrar(); }
  }

  // ---------- Ventana de opciones ----------
  let hoja = null; // { linea, indice } mientras está abierta
  let volverA = null; // botón que recupera el foco al cerrar

  function abrirHoja(linea, indice) {
    hoja = { linea: linea, indice: indice };
    const p = PLATOS[linea.id];
    const tamanos = p.tamanos ? `<fieldset><legend>Tamaño</legend>${p.tamanos.map((t, i) => `
      <label class="fila"><input type="radio" name="h-tamano" value="${i}"${i === linea.tamano ? ' checked' : ''}>
      <span>${esc(t.nombre)}</span><span class="monto">${soles(centimos(t.precio))}</span></label>`).join('')}</fieldset>` : '';
    const elige = p.elige ? `<fieldset><legend>${esc(p.elige.titulo)}</legend><div class="opciones varias">${p.elige.opciones.map((o) => `
      <label class="opcion"><input type="radio" name="h-elige" value="${esc(o)}"${o === linea.eleccion ? ' checked' : ''}>
      <span>${esc(o)}</span></label>`).join('')}</div></fieldset>` : '';
    const cremas = p.cremas ? `<div role="group" aria-labelledby="t-cremas">
      <div class="titulo-con-boton"><p class="grupo-titulo" id="t-cremas">Cremas gratis</p>
      <button type="button" class="enlace" data-todas></button></div>
      <div class="opciones dos">${LOCAL.cremas.map((c) => `
      <label class="opcion"><input type="checkbox" name="h-crema" value="${esc(c)}"${linea.cremas.includes(c) ? ' checked' : ''}>
      <span>${esc(c)}</span></label>`).join('')}</div></div>` : '';
    const extras = p.extras ? `<fieldset><legend>Extras</legend>${LOCAL.extras.map((x) => `
      <label class="fila"><input type="checkbox" name="h-extra" value="${esc(x.nombre)}"${linea.extras.includes(x.nombre) ? ' checked' : ''}>
      <span>${esc(x.nombre)}</span><span class="monto">+ ${soles(centimos(x.precio))}</span></label>`).join('')}</fieldset>` : '';

    $('#hoja').innerHTML = `<form>
      <button type="button" class="cerrar" data-cerrar>Cerrar</button>
      <div class="hoja-cuerpo">${p.foto ? `<img class="hoja-foto" src="${foto(p)}" width="800" height="600" alt="">` : ''}
        <div class="hoja-cabeza"><h2 id="hoja-titulo" tabindex="-1">${esc(p.nombre)}</h2><p>${esc(p.descripcion)}</p></div>
        ${tamanos}${elige}${cremas}${extras}
        <div class="campo"><label for="h-nota">Nota para la cocina <span class="opcional">(opcional)</span></label>
        <input id="h-nota" type="text" maxlength="120" value="${esc(linea.nota)}" placeholder="${esc(LOCAL.ejemploNota || 'Ej.: sin ensalada')}"></div></div>
      <div class="hoja-pie">${htmlContador(linea.cantidad, 'hoja')}
        <button type="submit" class="boton"></button></div></form>`;

    $('#fondo').hidden = false;
    $('#hoja').hidden = false;
    $('#app').inert = true;
    document.body.classList.add('fija');
    actualizarHoja();
    $('#hoja-titulo').focus({ preventScroll: true });
  }

  function ocultarHoja() {
    if (!hoja) return;
    hoja = null;
    despedir($('#hoja'));
    $('#fondo').hidden = true;
    $('#hoja').hidden = true;
    $('#hoja').innerHTML = '';
    $('#app').inert = false;
    document.body.classList.remove('fija');
    if (volverA && document.contains(volverA)) volverA.focus({ preventScroll: true });
    volverA = null;
  }

  function actualizarHoja() {
    const l = hoja.linea;
    const marcados = (n) => Array.from(document.querySelectorAll(`#hoja input[name="${n}"]:checked`)).map((i) => i.value);
    if (PLATOS[l.id].tamanos) l.tamano = Number(marcados('h-tamano')[0]);
    if (PLATOS[l.id].elige) l.eleccion = marcados('h-elige')[0];
    l.cremas = marcados('h-crema');
    l.extras = marcados('h-extra');
    l.nota = $('#h-nota').value.trim();
    const todas = $('#hoja [data-todas]');
    if (todas) todas.textContent = l.cremas.length === LOCAL.cremas.length ? 'Quitar todas' : 'Con todas';
    $('#hoja output').textContent = l.cantidad;
    $('#hoja [data-menos]').disabled = l.cantidad <= 1;
    $('#hoja [data-mas]').disabled = l.cantidad >= MAX_POR_PLATO;
    $('#hoja [type="submit"]').textContent =
      (hoja.indice === null ? 'Agregar ' : 'Guardar ') + soles(precioUnidad(l) * l.cantidad);
  }

  function htmlContador(n, cual) {
    return `<div class="contador" role="group" aria-label="Cantidad">
      <button type="button" data-menos="${cual}" aria-label="Quitar uno">−</button>
      <output>${n}</output>
      <button type="button" data-mas="${cual}" aria-label="Agregar uno">+</button></div>`;
  }

  // ---------- Pantalla 2: carrito ----------
  function campo(nombre) {
    const c = $('#formulario').elements[nombre];
    return c ? String(c.value).trim() : '';
  }

  function pintarCarrito() {
    const vacio = !carrito.length;
    $('#carrito-vacio').hidden = !vacio;
    $('#formulario').hidden = vacio;
    $('#lineas').innerHTML = carrito.map((l, i) => `<li class="linea">${htmlImagen(PLATOS[l.id])}<div class="linea-datos">
      <div class="linea-arriba"><span>${esc(nombreLinea(l))}</span><span>${soles(precioUnidad(l) * l.cantidad)}</span></div>
      ${detalles(l).map((d) => `<p class="linea-detalle">${esc(d)}</p>`).join('')}
      <div class="linea-abajo">
        <div><button type="button" class="enlace" data-editar="${i}" aria-label="Editar ${esc(nombreLinea(l))}">Editar</button>
        <button type="button" class="enlace" data-quitar="${i}" aria-label="Quitar ${esc(nombreLinea(l))}">Quitar</button></div>
        ${htmlContador(l.cantidad, i)}
      </div></div></li>`).join('');
    document.querySelectorAll('#lineas .contador').forEach((c, i) => {
      c.querySelector('[data-menos]').disabled = carrito[i].cantidad <= 1;
      c.querySelector('[data-mas]').disabled = carrito[i].cantidad >= MAX_POR_PLATO;
    });
    pintarSugeridos();
    pintarTotales();
  }

  function pintarSugeridos() {
    const s = LOCAL.sugerir;
    const platos = s ? s.platos.map((id) => PLATOS[id]).filter((p) => p && !p.agotado) : [];
    const yaPidio = carrito.some((l) => platos.some((p) => p.id === l.id));
    $('#sugeridos').hidden = yaPidio || !platos.length;
    if ($('#sugeridos').hidden) return;
    $('#t-sugeridos').textContent = s.titulo;
    $('#lista-sugeridos').innerHTML = platos.map((p) => `<li><button type="button" class="sugerido" data-plato="${esc(p.id)}">
      ${htmlImagen(p)}<span class="plato-nombre">${esc(p.nombre)}</span><span class="plato-precio">${precioDesde(p)}</span></button></li>`).join('');
  }

  function htmlTotales() {
    return `<div><span>Subtotal</span><span>${soles(subtotal())}</span></div>
      ${conDelivery() ? `<div><span>Delivery</span><span>${envioPendiente() ? 'Por confirmar' : soles(envio())}</span></div>` : ''}
      <div class="total"><span>${envioPendiente() ? 'Total sin delivery' : 'Total'}</span><span>${soles(total())}</span></div>`;
  }

  function pintarTotales() {
    $('#campos-delivery').hidden = campo('modo') !== 'delivery';
    $('#campo-hora').hidden = campo('modo') !== 'recojo';
    $('#campo-mesa').hidden = campo('modo') !== 'mesa';
    $('#campo-paga').hidden = campo('pago') !== 'Efectivo';
    $('#totales').innerHTML = htmlTotales();
  }

  // Devuelve los céntimos con los que paga, null si no lo escribió, o NaN si está mal.
  function pagaCon() {
    const t = campo('paga').replace(/^S\/\s*/i, '').replace(',', '.');
    if (campo('pago') !== 'Efectivo' || !t) return null;
    return /^\d+(\.\d{1,2})?$/.test(t) ? centimos(Number(t)) : NaN;
  }

  function errores() {
    const e = {};
    if (!campo('nombre')) e.nombre = 'Escribe tu nombre.';
    if (campo('modo') === 'delivery' && !campo('direccion')) e.direccion = 'Escribe la dirección para el delivery.';
    if (campo('modo') === 'mesa' && !/^[1-9]\d{0,2}$/.test(campo('mesa'))) e.mesa = 'Escribe el número de tu mesa. Ejemplo: 5';
    const paga = pagaCon();
    if (paga !== null && isNaN(paga)) e.paga = 'Escribe solo el monto. Ejemplo: 50';
    else if (paga !== null && paga < total()) e.paga = 'El total es ' + soles(total()) + '. Escribe un monto igual o mayor.';
    return e;
  }

  function mostrarErrores(e) {
    ['nombre', 'mesa', 'direccion', 'paga'].forEach((n) => {
      const p = $('#error-' + n);
      p.textContent = e[n] || '';
      p.hidden = !e[n];
      if (e[n]) $('#' + n).setAttribute('aria-invalid', 'true');
      else $('#' + n).removeAttribute('aria-invalid');
    });
  }

  // ---------- Pantalla 3: confirmación ----------
  function datosCliente() {
    const d = [['Nombre', campo('nombre')]];
    if (campo('modo') === 'delivery') {
      d.push(['Entrega', 'Delivery'], ['Dirección', campo('direccion')]);
      if (campo('referencia')) d.push(['Referencia', campo('referencia')]);
    } else if (campo('modo') === 'mesa') d.push(['Entrega', 'En el local'], ['Mesa', campo('mesa')]);
    else d.push(['Entrega', 'Recojo en el local'], ['Para recoger', campo('hora')]);
    if (campo('pago')) d.push(['Pago', campo('pago')]);
    const paga = pagaCon();
    if (paga !== null) d.push(['Paga con', soles(paga) + (envioPendiente() ? '' : ' (vuelto: ' + soles(paga - total()) + ')')]);
    return d;
  }

  function textoPedido() {
    const t = ['*NUEVO PEDIDO - ' + LOCAL.nombre + (campo('modo') === 'mesa' ? ' - MESA ' + campo('mesa') : '') + '*', ''];
    carrito.forEach((l) => {
      t.push('*' + l.cantidad + ' x ' + nombreLinea(l) + '* - ' + soles(precioUnidad(l) * l.cantidad));
      detalles(l).forEach((d) => t.push('   ' + d));
    });
    t.push('', 'Subtotal: ' + soles(subtotal()));
    if (conDelivery()) t.push('Delivery: ' + (envioPendiente() ? 'por confirmar' : soles(envio())));
    t.push((envioPendiente() ? '*TOTAL SIN DELIVERY: ' : '*TOTAL: ') + soles(total()) + '*', '');
    datosCliente().forEach((d) => t.push(d[0] + ': ' + d[1]));
    return t.join('\n').replace(/\u00a0/g, ' ');
  }

  // Vista previa del mensaje. Los *asteriscos* son las negritas de WhatsApp.
  function pintarMensaje() {
    $('#mensaje').hidden = !LOCAL.probar;
    if (!LOCAL.probar) return;
    const hora = new Date();
    $('#burbuja').innerHTML = esc(textoPedido()).replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>') +
      '<span class="burbuja-hora">' + hora.getHours() + ':' + String(hora.getMinutes()).padStart(2, '0') + '</span>';
  }

  function pintarConfirmacion() {
    pintarMensaje();
    $('#resumen').innerHTML = `<ul class="lineas">${carrito.map((l) => `<li class="linea">${htmlImagen(PLATOS[l.id])}<div class="linea-datos">
        <div class="linea-arriba"><span>${l.cantidad} x ${esc(nombreLinea(l))}</span><span>${soles(precioUnidad(l) * l.cantidad)}</span></div>
        ${detalles(l).map((d) => `<p class="linea-detalle">${esc(d)}</p>`).join('')}</div></li>`).join('')}</ul>
      <div class="totales">${htmlTotales()}</div>
      <dl class="datos">${datosCliente().map((d) => `<dt>${esc(d[0])}</dt><dd>${esc(d[1])}</dd>`).join('')}</dl>`;
    $('#enviar').href = 'https://wa.me/' + LOCAL.whatsapp + '?text=' + encodeURIComponent(textoPedido());
    $('#nota-envio').textContent = LOCAL.whatsapp
      ? 'Se abre WhatsApp con el pedido escrito. Solo toca enviar.'
      : 'Demo: se abre WhatsApp con el pedido escrito y eliges a quién enviarlo.';
    $('#enviado').hidden = true;
  }

  // ---------- Navegación (el botón "atrás" del celular funciona) ----------
  let pantalla = null;
  let hojaDesdeApp = false;

  const ir = (r) => { location.hash = '#/' + r; };
  const reemplazar = (r) => { location.replace('#/' + r); };

  // La carta siempre está; el pedido y la confirmación se abren encima.
  function mostrar(nombre) {
    if (pantalla !== nombre) {
      const antes = pantalla;
      if (nombre === 'carta' && antes) despedir($('#pantalla-' + antes));
      ['carrito', 'confirmar'].forEach((n) => {
        const panel = $('#pantalla-' + n);
        panel.hidden = n !== nombre;
        panel.classList.toggle('entra', n === nombre && antes === 'carta');
      });
      const encima = nombre !== 'carta';
      $('#velo').hidden = !encima;
      $('#pantalla-carta').inert = encima;
      document.body.classList.toggle('con-panel', encima);
      pantalla = nombre;
      if (encima) {
        const aviso = $('.aviso');
        if (aviso) aviso.remove();
        $('#pantalla-' + nombre).scrollTop = 0;
        $('#pantalla-' + nombre + ' h1').focus({ preventScroll: true });
      } else if (antes) $('#nav-carrito').focus({ preventScroll: true });
    }
    if (nombre === 'carta') pintarCantidades();
    const n = unidades();
    $('#nav-cuenta').hidden = !n;
    $('#nav-cuenta').textContent = n;
    $('#nav-carrito').setAttribute('aria-label', n ? 'Tu pedido: ' + n + ', ' + soles(subtotal()) : 'Tu pedido');
  }

  function navegar() {
    const partes = location.hash.replace(/^#\/?/, '').split('/');
    ocultarHoja();

    if (partes[0] === 'carrito' || partes[0] === 'editar') {
      pintarCarrito();
      mostrar('carrito');
      if (partes[0] === 'editar') {
        const l = carrito[Number(partes[1])];
        if (l) abrirHoja(JSON.parse(JSON.stringify(l)), Number(partes[1]));
        else reemplazar('carrito');
      }
    } else if (partes[0] === 'confirmar') {
      if (!carrito.length || Object.keys(errores()).length) return reemplazar('carrito');
      pintarConfirmacion();
      mostrar('confirmar');
    } else {
      // Una bebida sugerida se abre sobre el carrito, sin volver a la carta.
      const sobreCarrito = partes[0] === 'plato' && pantalla === 'carrito' && hojaDesdeApp;
      if (!sobreCarrito) mostrar('carta');
      if (partes[0] === 'plato') {
        const p = PLATOS[partes[1]];
        if (p && !p.agotado) {
          abrirHoja({ id: p.id, tamano: p.tamanos ? 0 : null, eleccion: p.elige ? p.elige.opciones[0] : null, cremas: [], extras: [], nota: '', cantidad: 1 }, null);
        } else reemplazar('');
      }
    }
  }

  function cerrarHoja() {
    if (!hoja) return;
    const base = hoja.indice === null ? '' : 'carrito';
    if (hojaDesdeApp) { hojaDesdeApp = false; history.back(); } else reemplazar(base);
  }

  // ---------- Toques y teclado ----------
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button, a');
    if (ev.target.id === 'fondo') return cerrarHoja();
    if (ev.target.id === 'velo') return ir('');
    if (!b) return;
    const d = b.dataset;

    if (b.id === 'probar-abrir') {
      abrirPrueba();
    } else if (b.id === 'abrir-buscar') {
      abrirBuscador($('#buscador').hidden);
    } else if (b.id === 'cerrar-buscar') {
      abrirBuscador(false);
    } else if (b.id === 'ver-carta') {
      irALaCarta();
    } else if (d.slide !== undefined) {
      irASlide(Number(d.slide));
    } else if (d.cat !== undefined) {
      elegir(b);
    } else if (d.plato) {
      volverA = b; hojaDesdeApp = true; ir('plato/' + d.plato);
    } else if (d.editar) {
      hojaDesdeApp = true; ir('editar/' + d.editar);
    } else if (d.quitar) {
      carrito.splice(Number(d.quitar), 1);
      guardarCarrito(); pintarCarrito();
      $('#pantalla-carrito h1').focus({ preventScroll: true });
    } else if (d.cerrar !== undefined) {
      cerrarHoja();
    } else if (d.todas !== undefined) {
      const quitar = hoja.linea.cremas.length === LOCAL.cremas.length;
      document.querySelectorAll('#hoja input[name="h-crema"]').forEach((c) => { c.checked = !quitar; });
      actualizarHoja();
    } else if (d.menos !== undefined || d.mas !== undefined) {
      const cual = d.menos !== undefined ? d.menos : d.mas;
      const cambio = d.menos !== undefined ? -1 : 1;
      const l = cual === 'hoja' ? hoja.linea : carrito[Number(cual)];
      l.cantidad = Math.max(1, Math.min(MAX_POR_PLATO, l.cantidad + cambio));
      if (cual === 'hoja') return actualizarHoja();
      guardarCarrito(); pintarCarrito();
      const mismo = document.querySelector(`#lineas [data-${cambio < 0 ? 'menos' : 'mas'}="${cual}"]`);
      if (mismo && !mismo.disabled) mismo.focus({ preventScroll: true });
    } else if (b.id === 'enviar') {
      $('#enviado').hidden = false;
    } else if (b.id === 'otro-pedido') {
      carrito = [];
      guardarCarrito();
      $('#formulario').reset();
      mostrarErrores({});
      abrirBuscador(false);
      window.scrollTo(0, 0);
      ir('');
    }
  });

  $('#hoja').addEventListener('input', actualizarHoja);
  $('#hoja').addEventListener('submit', (ev) => {
    ev.preventDefault();
    actualizarHoja();
    const nueva = hoja.indice === null ? hoja.linea.id : null;
    const desde = ev.submitter && ev.submitter.getBoundingClientRect();
    if (hoja.indice === null) agregar(hoja.linea);
    else {
      carrito.splice(hoja.indice, 1);
      const igual = carrito.find((l) => firma(l) === firma(hoja.linea));
      if (igual) agregar(hoja.linea);
      else carrito.splice(hoja.indice, 0, hoja.linea);
    }
    guardarCarrito();
    cerrarHoja();
    if (nueva) setTimeout(() => celebrar(nueva, desde), 60);
  });

  $('#buscar').addEventListener('input', () => { filtrar(); window.scrollTo(0, 0); });
  $('#buscar').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ev.target.blur(); });

  $('#formulario').addEventListener('input', () => { mostrarErrores({}); pintarTotales(); });
  $('#formulario').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const e = errores();
    mostrarErrores(e);
    const primero = Object.keys(e)[0];
    if (primero) $('#' + primero).focus();
    else ir('confirmar');
  });

  document.addEventListener('keydown', (ev) => { if (ev.key !== 'Escape') return; if (hoja) cerrarHoja(); else if (pantalla !== 'carta') ir(''); });
  window.addEventListener('hashchange', navegar);

  iniciarPrueba();
  pintarCarta();
  navegar();
})();
