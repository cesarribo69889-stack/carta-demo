// ============================================================
//  DEMO GENERAL: una sola carta con de todo, para mostrarla en
//  cualquier negocio de comida. Los platos y los rangos de precios salen
//  del diagnóstico de negocios de Comas e Independencia (carpeta prospeccion).
//  Los precios van en soles. Ejemplo: 8.5 es S/ 8.50
// ============================================================

// Nombre del producto. Cámbialo solo aquí cuando decidan el nombre final.
const APP_NAME = 'RestControl';

const LOCAL = {
  nombre: 'Tu Negocio',
  // true muestra el botón para probar la carta con otro nombre y color.
  // Solo cambia en ese celular: no se publica ni se envía a nadie.
  probar: true,
  lema: 'Tu carta en el celular y los pedidos a tu WhatsApp',
  portada: 'fotos/portada.webp',
  creditos: 'creditos.html', // página con los autores de las fotos
  horario: 'Todos los días, de 12 m. a 11:30 p. m.',
  pie: 'Platos y precios de ejemplo.',

  // WhatsApp que recibe los pedidos: 51 + el celular, sin espacios.
  // Ejemplo: '51987654321'. Si está vacío, WhatsApp pregunta a quién enviarlo.
  whatsapp: '',

  // Formas de pedir. Con ?mesa=5 en el enlace, el pedido sale para la mesa 5.
  modos: ['delivery', 'recojo', 'mesa'],
  costoDelivery: 5,
  pagos: ['Yape', 'Plin', 'Efectivo'],

  // Lo que se ofrece en el carrito si todavía no pidió nada de esto.
  sugerir: { titulo: '¿Algo para tomar?', platos: ['chicha', 'limonada', 'gaseosa'] },

  cremas: ['Mayonesa', 'Kétchup', 'Mostaza', 'Ají', 'Aceituna', 'Tártara'],
  extras: [
    { nombre: 'Huevo frito', precio: 2 },
    { nombre: 'Queso', precio: 2.5 },
    { nombre: 'Porción de papas', precio: 8 },
  ],
};

// incluye: lista corta de lo que trae, se ve en la tarjeta (sin ella sale la descripción)
// foto: true usa fotos/<id>.webp y fotos/<id>-mini.webp. Sin foto, se ve el dibujo.
// recomendado: true para que salga arriba, en Recomendados
// dibujo: papas, hamburguesa, pollo, brasa, arroz, anticucho, ceviche, causa, sopa o vaso
// liquido: color de la bebida en el dibujo del vaso
// elige: { titulo, opciones } cuando el cliente tiene que escoger algo sin costo
// cremas / extras: true si el plato permite elegirlos
// agotado: true para que se vea pero no se pueda pedir
const CARTA = [
  {
    categoria: 'Pollos y parrilla',
    platos: [
      {
        id: 'brasa', nombre: 'Pollo a la brasa', dibujo: 'brasa', foto: true, recomendado: true,
        incluye: ['Papas', 'Ensalada', 'Cremas'],
        descripcion: 'Con papas fritas, ensalada y cremas.',
        tamanos: [
          { nombre: '1/4 de pollo', precio: 23 },
          { nombre: '1/2 pollo', precio: 42 },
          { nombre: '1 pollo entero', precio: 76 },
        ],
        cremas: true, extras: true,
      },
      {
        id: 'combo-familiar', nombre: 'Combo familiar', dibujo: 'brasa', foto: true,
        incluye: ['1 pollo', 'Papas', 'Ensalada', 'Gaseosa 1.5 L'],
        descripcion: '1 pollo, papas, ensalada y gaseosa de 1.5 litros.',
        precio: 82, cremas: true, extras: true,
      },
      {
        id: 'parrilla', nombre: 'Parrilla para dos', dibujo: 'anticucho', foto: true,
        incluye: ['Pollo', 'Costillas', 'Carne', 'Papa dorada'],
        descripcion: 'Pollo, costillas, carne y papa dorada.',
        precio: 62, cremas: true, extras: true, agotado: true,
      },
    ],
  },
  {
    categoria: 'Hamburguesas y alitas',
    platos: [
      {
        id: 'burger-clasica', nombre: 'Hamburguesa clásica', dibujo: 'hamburguesa', foto: true, recomendado: true,
        incluye: ['Carne', 'Lechuga', 'Tomate', 'Pepinillos', 'Papas'],
        descripcion: 'Carne, lechuga, tomate y pepinillos, con papas.',
        precio: 18, cremas: true, extras: true,
      },
      {
        id: 'burger-royal', nombre: 'Hamburguesa royal', dibujo: 'hamburguesa', foto: true,
        incluye: ['Carne', 'Huevo', 'Queso', 'Lechuga', 'Tomate', 'Papas'],
        descripcion: 'Carne, huevo, queso, lechuga y tomate, con papas.',
        precio: 22, cremas: true, extras: true,
      },
      {
        id: 'alitas', nombre: 'Alitas', dibujo: 'pollo', foto: true, recomendado: true,
        descripcion: 'Bañadas en la salsa que elijas.',
        tamanos: [{ nombre: '6 alitas', precio: 22 }, { nombre: '12 alitas', precio: 39 }],
        elige: { titulo: 'Salsa', opciones: ['BBQ', 'Acevichada', 'Miel y mostaza'] },
        extras: true,
      },
    ],
  },
  {
    categoria: 'Salchipapas',
    platos: [
      {
        id: 'salchi-clasica', nombre: 'Salchipapa clásica', dibujo: 'papas', foto: true,
        descripcion: 'Papas fritas con bastante hot dog.',
        tamanos: [{ nombre: 'Personal', precio: 14 }, { nombre: 'Familiar', precio: 28 }],
        cremas: true, extras: true,
      },
      {
        id: 'salchi-pobre', nombre: 'Salchipapa a lo pobre', dibujo: 'papas', foto: true, recomendado: true,
        incluye: ['Papas', 'Hot dog', 'Chorizo', 'Huevo frito'],
        descripcion: 'Papas, hot dog, chorizo y huevo frito.',
        tamanos: [{ nombre: 'Personal', precio: 20 }, { nombre: 'Familiar', precio: 36 }],
        cremas: true, extras: true,
      },
    ],
  },
  {
    categoria: 'Chifa',
    platos: [
      {
        id: 'chaufa', nombre: 'Arroz chaufa', dibujo: 'arroz', foto: true,
        incluye: ['Huevo', 'Cebollita china'],
        descripcion: 'Arroz al wok con huevo y cebollita china.',
        precio: 14,
        elige: { titulo: 'Sale con', opciones: ['Wantán frito', 'Sopa'] },
      },
      {
        id: 'combinado', nombre: 'Combinado', dibujo: 'arroz', foto: true, recomendado: true,
        incluye: ['Tallarín saltado', 'Chaufa', 'Pollo'],
        descripcion: 'Tallarín saltado con chaufa y pollo.',
        precio: 16,
        elige: { titulo: 'Sale con', opciones: ['Wantán frito', 'Sopa'] },
      },
      {
        id: 'lomo', nombre: 'Lomo saltado', dibujo: 'arroz', foto: true, recomendado: true,
        descripcion: 'Con papas fritas y arroz.',
        precio: 18, extras: true,
      },
    ],
  },
  {
    categoria: 'Ceviches',
    platos: [
      {
        id: 'ceviche', nombre: 'Ceviche de pescado', dibujo: 'ceviche', foto: true, recomendado: true,
        incluye: ['Camote', 'Choclo', 'Cebolla morada'],
        descripcion: 'Con camote, choclo y cebolla morada.',
        tamanos: [{ nombre: 'Personal', precio: 18 }, { nombre: 'Grande', precio: 23 }],
        elige: { titulo: 'Picante', opciones: ['Sin ají', 'Poco', 'Picante'] },
      },
      {
        id: 'causa', nombre: 'Causa rellena', dibujo: 'causa', foto: true,
        incluye: ['Relleno', 'Huevo', 'Aceituna'],
        descripcion: 'Papa amarilla con relleno, huevo y aceituna.',
        precio: 10,
      },
    ],
  },
  {
    categoria: 'Bebidas',
    platos: [
      {
        id: 'chicha', nombre: 'Chicha morada', dibujo: 'vaso', foto: true,
        descripcion: 'Hecha en casa.',
        tamanos: [{ nombre: 'Vaso', precio: 3 }, { nombre: '1 litro', precio: 7 }],
      },
      {
        id: 'limonada', nombre: 'Limonada', dibujo: 'vaso', liquido: '#ffe27a', foto: true,
        descripcion: 'Bien helada.',
        precio: 7,
      },
      {
        id: 'gaseosa', nombre: 'Gaseosa', dibujo: 'vaso', liquido: '#6b2f1c', foto: true,
        descripcion: 'Elige el sabor.',
        tamanos: [{ nombre: '600 ml', precio: 5 }, { nombre: '1.5 litros', precio: 12 }],
        elige: { titulo: 'Sabor', opciones: ['Inca Kola', 'Coca-Cola'] },
      },
    ],
  },
];
