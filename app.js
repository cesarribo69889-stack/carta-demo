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
    Rojo: { noche: '#1b1512', amarillo: '#ffc02e', accion: '#c2271b' },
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
    if (!LOCAL.colores) return;
    const raiz = document.documentElement.style;
    Object.keys(LOCAL.colores).forEach((c) => raiz.setProperty('--' + c, LOCAL.colores[c]));
    const n = parseInt(LOCAL.colores.noche.slice(1), 16);
    raiz.setProperty('--noche-rgb', [n >> 16, (n >> 8) & 255, n & 255].join(', '));
    $('meta[name="theme-color"]').content = LOCAL.colores.noche;
  }

  function abrirPrueba(abierta) {
    $('#probar-form').hidden = !abierta;
    $('#probar-abrir').hidden = abierta;
    $('#probar-abrir').setAttribute('aria-expanded', String(abierta));
    (abierta ? $('#probar-nombre') : $('#probar-abrir')).focus({ preventScroll: true });
  }

  function iniciarPrueba() {
    if (!LOCAL.probar) return;
    leerPrueba();
    $('#probar').hidden = false;
    $('#probar-nombre').value = prueba.nombre;
    $('#probar-colores').innerHTML = Object.keys(COLORES).map((c) => `
      <label class="opcion"><input type="radio" name="color" value="${c}"${c === prueba.color ? ' checked' : ''}>
      <span><i style="background: ${COLORES[c].accion}"></i>${c}</span></label>`).join('');
    $('#probar-form').addEventListener('input', () => {
      // Sin asteriscos: en WhatsApp sirven para las negritas.
      prueba = {
        nombre: $('#probar-nombre').value.replace(/[*\s]+/g, ' ').trim(),
        color: $('#probar-form').elements.color.value,
      };
      try { localStorage.setItem(CLAVE_PRUEBA, JSON.stringify(prueba)); } catch (e) { /* modo privado */ }
      pintarMarca();
    });
    $('#probar-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      abrirPrueba(false);
      window.scrollTo(0, 0);
    });
  }

  // ---------- Pantalla 1: carta ----------
  function pintarCarta() {
    pintarMarca();
    $('#local-lema').textContent = LOCAL.lema;
    if (LOCAL.portada) {
      $('#portada-foto').src = LOCAL.portada;
      $('#portada-foto').hidden = false;
      $('.portada').classList.add('con-foto');
    }
    const datos = [LOCAL.horario];
    if (MODOS.includes('mesa')) datos.push('Pide desde tu mesa');
    if (MODOS.includes('delivery') && LOCAL.costoDelivery !== null) datos.push('Delivery ' + soles(centimos(LOCAL.costoDelivery)));
    if (MODOS.includes('recojo')) datos.push('Recojo gratis');
    if (LOCAL.pagos.length) datos.push(LOCAL.pagos.join(', '));
    $('#datos-local').innerHTML = datos.filter(Boolean).map((d) => `<li>${esc(d)}</li>`).join('');
    $('#cinta').textContent = MESA ? 'Mesa ' + MESA : LOCAL.cinta || 'Carta de demostración';
    $('#pie').textContent = 'Carta digital hecha con ' + APP_NAME + '. ' + (LOCAL.pie || 'Local y precios de ejemplo.');
    if (LOCAL.creditos) $('#pie').insertAdjacentHTML('beforeend', ` <a href="${esc(LOCAL.creditos)}">Autores de las fotos</a>`);
    $('#buscador').hidden = Object.keys(PLATOS).length < 12;

    const recomendados = Object.values(PLATOS).filter((p) => p.recomendado && p.foto && !p.agotado);
    $('#recomendados').hidden = !recomendados.length;
    $('#lista-recomendados').innerHTML = recomendados.map((p) => `<li><button type="button" class="tarjeta" data-plato="${esc(p.id)}">
      <img src="${foto(p)}" width="800" height="600" alt="">
      <span class="plato-nombre">${esc(p.nombre)}</span>
      <span class="plato-precio">${precioDesde(p)}</span></button></li>`).join('');

    $('#categorias').innerHTML = CARTA.map((c, i) =>
      `<button type="button" data-cat="${i}"${i ? '' : ' aria-current="true"'}>${esc(c.categoria)}</button>`).join('');

    $('#platos').innerHTML = CARTA.map((c, i) => `
      <section class="seccion" id="seccion-${i}" aria-labelledby="titulo-${i}">
        <h2 id="titulo-${i}">${esc(c.categoria)}</h2>
        <ul>${c.platos.map(htmlPlato).join('')}</ul>
      </section>`).join('');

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

  function htmlPlato(p) {
    return `<li data-busca="${esc(sinTildes(p.nombre + ' ' + (p.descripcion || '')))}"><button type="button" class="plato" data-plato="${esc(p.id)}"${p.agotado ? ' disabled' : ''}>
      <span class="plato-texto">
        <span class="plato-nombre">${esc(p.nombre)}</span>
        ${p.descripcion ? `<span class="plato-desc">${esc(p.descripcion)}</span>` : ''}
        <span class="plato-precio">${precioDesde(p)}</span>
      </span>
      <span class="plato-foto">${htmlImagen(p)}${p.agotado ? '<span class="agotado">Agotado</span>' : '<span class="mas"></span>'}</span>
    </button></li>`;
  }

  // En los platos que ya están en el pedido, el + se cambia por la cantidad.
  function pintarCantidades() {
    document.querySelectorAll('.plato[data-plato]').forEach((b) => {
      const mas = b.querySelector('.mas');
      if (!mas) return;
      const n = carrito.filter((l) => l.id === b.dataset.plato).reduce((s, l) => s + l.cantidad, 0);
      mas.classList.toggle('con-numero', n > 0);
      mas.innerHTML = n ? n + '<span class="solo-lector"> en tu pedido</span>' : '';
    });
  }

  // ---------- Buscador ----------
  const sinTildes = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let buscando = false;

  function buscar() {
    const palabras = sinTildes($('#buscar').value).split(/\s+/).filter(Boolean);
    buscando = palabras.length > 0;
    let hay = 0;
    CARTA.forEach((c, i) => {
      const seccion = $('#seccion-' + i);
      const categoria = sinTildes(c.categoria);
      let enSeccion = 0;
      seccion.querySelectorAll('li').forEach((li) => {
        const si = palabras.every((p) => (categoria + ' ' + li.dataset.busca).includes(p));
        li.hidden = !si;
        if (si) enSeccion += 1;
      });
      seccion.hidden = !enSeccion;
      hay += enSeccion;
    });
    $('#recomendados').hidden = buscando || !$('#lista-recomendados').children.length;
    $('#categorias').hidden = buscando;
    $('#sin-resultados').textContent = hay ? '' : 'No hay platos con “' + $('#buscar').value.trim() + '”. Prueba con otra palabra.';
    $('#sin-resultados').hidden = hay > 0;
  }

  function marcarCategoria() {
    if ($('#pantalla-carta').hidden || buscando) return;
    let actual = 0;
    CARTA.forEach((c, i) => {
      if ($('#seccion-' + i).getBoundingClientRect().top < 120) actual = i;
    });
    const alFinal = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (alFinal && window.scrollY > 0) actual = CARTA.length - 1;
    document.querySelectorAll('#categorias button').forEach((b, i) => {
      const activa = i === actual;
      if (activa === (b.getAttribute('aria-current') === 'true')) return;
      if (activa) {
        b.setAttribute('aria-current', 'true');
        const nav = $('#categorias');
        nav.scrollLeft = b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2;
      } else b.removeAttribute('aria-current');
    });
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
  let scrollCarta = 0;
  let hojaDesdeApp = false;

  const ir = (r) => { location.hash = '#/' + r; };
  const reemplazar = (r) => { location.replace('#/' + r); };

  function mostrar(nombre) {
    if (pantalla !== nombre) {
      ['carta', 'carrito', 'confirmar'].forEach((n) => { $('#pantalla-' + n).hidden = n !== nombre; });
      const primera = pantalla === null;
      pantalla = nombre;
      window.scrollTo(0, nombre === 'carta' ? scrollCarta : 0);
      if (!primera) $('#pantalla-' + nombre + ' h1').focus({ preventScroll: true });
    }
    if (nombre === 'carta') pintarCantidades();
    const n = unidades();
    const boton = $('#ver-pedido');
    boton.hidden = nombre !== 'carta' || !n;
    boton.innerHTML = `<span>Ver pedido (${n})</span><span>${soles(subtotal())}</span>`;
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
    if (!b) return;
    const d = b.dataset;

    if (b.id === 'probar-abrir') {
      abrirPrueba(true);
    } else if (d.cat !== undefined) {
      $('#seccion-' + d.cat).scrollIntoView();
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
      $('#buscar').value = '';
      buscar();
      scrollCarta = 0;
      ir('');
    }
  });

  $('#hoja').addEventListener('input', actualizarHoja);
  $('#hoja').addEventListener('submit', (ev) => {
    ev.preventDefault();
    actualizarHoja();
    if (hoja.indice === null) agregar(hoja.linea);
    else {
      carrito.splice(hoja.indice, 1);
      const igual = carrito.find((l) => firma(l) === firma(hoja.linea));
      if (igual) agregar(hoja.linea);
      else carrito.splice(hoja.indice, 0, hoja.linea);
    }
    guardarCarrito();
    cerrarHoja();
  });

  $('#buscar').addEventListener('input', buscar);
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

  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') cerrarHoja(); });
  window.addEventListener('scroll', () => {
    if (pantalla === 'carta' && !$('#pantalla-carta').hidden && !hoja) scrollCarta = window.scrollY;
    marcarCategoria();
  }, { passive: true });
  window.addEventListener('hashchange', navegar);

  iniciarPrueba();
  pintarCarta();
  navegar();
})();
