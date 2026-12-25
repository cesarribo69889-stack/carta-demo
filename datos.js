// ============================================================
//  DEMO GENERAL: una sola carta con de todo, para mostrarla en
//  cualquier negocio de comida. Platos y precios de ejemplo.
//  Los precios van en soles. Ejemplo: 8.5 es S/ 8.50
// ============================================================

// Nombre del producto. Cámbialo solo aquí cuando decidan el nombre final.
const APP_NAME = 'RestControl';

const LOCAL = {
  nombre: 'Tu Negocio',
  lema: 'Aquí va tu carta, con tus platos y tus precios',
  horario: 'Todos los días, de 12 m. a 11:30 p. m.',
  pie: 'Platos y precios de ejemplo.',

  // WhatsApp que recibe los pedidos: 51 + el celular, sin espacios.
  // Ejemplo: '51987654321'. Si está vacío, WhatsApp pregunta a quién enviarlo.
  whatsapp: '',

  costoDelivery: 5,
  pagos: ['Yape', 'Plin', 'Efectivo'],

  cremas: ['Mayonesa', 'Kétchup', 'Mostaza', 'Ají', 'Aceituna', 'Tártara'],
  extras: [
    { nombre: 'Huevo frito', precio: 2 },
    { nombre: 'Queso', precio: 2.5 },
    { nombre: 'Porción de papas', precio: 8 },
  ],
};

// dibujo: papas, hamburguesa, pollo, brasa, arroz, anticucho, ceviche, causa, sopa o vaso
// liquido: color de la bebida en el dibujo del vaso
// cremas / extras: true si el plato permite elegirlos
// agotado: true para que se vea pero no se pueda pedir
const CARTA = [
  {
    categoria: 'Pollo a la brasa',
    platos: [
      {
        id: 'brasa', nombre: 'Pollo a la brasa', dibujo: 'brasa',
        descripcion: 'Con papas fritas, ensalada y cremas.',
        tamanos: [
          { nombre: '1/8 de pollo', precio: 13 },
          { nombre: '1/4 de pollo', precio: 23 },
          { nombre: '1/2 pollo', precio: 42 },
          { nombre: '1 pollo entero', precio: 76 },
        ],
        cremas: true, extras: true,
      },
      {
        id: 'combo-familiar', nombre: 'Combo familiar', dibujo: 'brasa',
        descripcion: '1 pollo, papas, ensalada y gaseosa de 1.5 litros.',
        precio: 84.9, cremas: true, extras: true,
      },
      {
        id: 'mostrito', nombre: 'Mostrito', dibujo: 'brasa',
        descripcion: '1/4 de pollo con chaufa y papas fritas.',
        precio: 27, cremas: true, extras: true,
      },
    ],
  },
  {
    categoria: 'Salchipapas',
    platos: [
      {
        id: 'salchi-clasica', nombre: 'Salchipapa clásica', dibujo: 'papas',
        descripcion: 'Papas fritas, hot dog y ensalada.',
        tamanos: [
          { nombre: 'Personal', precio: 9 },
          { nombre: 'Mediana', precio: 13 },
          { nombre: 'Familiar', precio: 24 },
        ],
        cremas: true, extras: true,
      },
      {
        id: 'salchi-pobre', nombre: 'Salchipapa a lo pobre', dibujo: 'papas',
        descripcion: 'Con huevo frito y plátano frito.',
        tamanos: [
          { nombre: 'Personal', precio: 14 },
          { nombre: 'Familiar', precio: 32 },
        ],
        cremas: true, extras: true,
      },
    ],
  },
  {
    categoria: 'Hamburguesas y broaster',
    platos: [
      {
        id: 'burger-clasica', nombre: 'Hamburguesa clásica', dibujo: 'hamburguesa',
        descripcion: 'Carne, lechuga, tomate y papas al hilo.',
        precio: 9.5, cremas: true, extras: true,
      },
      {
        id: 'burger-royal', nombre: 'Hamburguesa royal', dibujo: 'hamburguesa',
        descripcion: 'Carne, huevo, queso y papas al hilo.',
        precio: 13, cremas: true, extras: true,
      },
      {
        id: 'broaster', nombre: 'Pollo broaster', dibujo: 'pollo',
        descripcion: 'Con papas fritas y ensalada.',
        tamanos: [{ nombre: '1/8 de pollo', precio: 12 }, { nombre: '1/4 de pollo', precio: 19 }],
        cremas: true, extras: true,
      },
    ],
  },
  {
    categoria: 'Ceviches',
    platos: [
      {
        id: 'ceviche', nombre: 'Ceviche de pescado', dibujo: 'ceviche',
        descripcion: 'Con camote, choclo y cancha.',
        tamanos: [{ nombre: 'Personal', precio: 22 }, { nombre: 'Fuente', precio: 45 }],
      },
      {
        id: 'causa', nombre: 'Causa de pollo', dibujo: 'causa',
        descripcion: 'Papa amarilla, pollo y mayonesa.',
        precio: 10,
      },
      {
        id: 'chilcano', nombre: 'Chilcano', dibujo: 'sopa',
        descripcion: 'Caldo de pescado con cancha.',
        precio: 7,
      },
    ],
  },
  {
    categoria: 'Criollos y chifa',
    platos: [
      {
        id: 'lomo', nombre: 'Lomo saltado', dibujo: 'arroz',
        descripcion: 'Con papas fritas y arroz.',
        precio: 24, extras: true,
      },
      {
        id: 'chaufa', nombre: 'Chaufa de pollo', dibujo: 'arroz',
        descripcion: 'Arroz chaufa con pollo, huevo y cebollita china.',
        tamanos: [{ nombre: 'Personal', precio: 16 }, { nombre: 'Familiar', precio: 34 }],
      },
      {
        id: 'sopa-criolla', nombre: 'Sopa criolla', dibujo: 'sopa',
        descripcion: 'Fideos, carne, leche y huevo.',
        precio: 15,
      },
    ],
  },
  {
    categoria: 'Parrilla',
    platos: [
      {
        id: 'anticuchos', nombre: 'Anticuchos', dibujo: 'anticucho',
        descripcion: '2 palitos con papa dorada y choclo.',
        precio: 20, cremas: true,
      },
      {
        id: 'parrilla', nombre: 'Parrilla para dos', dibujo: 'anticucho',
        descripcion: 'Pollo, chuleta, chorizo, anticucho y papas.',
        precio: 62, cremas: true, extras: true, agotado: true,
      },
    ],
  },
  {
    categoria: 'Bebidas',
    platos: [
      {
        id: 'chicha', nombre: 'Chicha morada', dibujo: 'vaso',
        descripcion: 'Hecha en casa.',
        tamanos: [{ nombre: 'Vaso', precio: 3.5 }, { nombre: 'Jarra de 1 litro', precio: 12 }],
      },
      {
        id: 'maracuya', nombre: 'Maracuyá', dibujo: 'vaso', liquido: '#ffb020',
        descripcion: 'Bien helada.',
        tamanos: [{ nombre: 'Vaso', precio: 3.5 }, { nombre: 'Jarra de 1 litro', precio: 12 }],
      },
      {
        id: 'gaseosa', nombre: 'Gaseosa', dibujo: 'vaso', liquido: '#6b2f1c',
        descripcion: 'Escribe el sabor en la nota.',
        tamanos: [{ nombre: '500 ml', precio: 4 }, { nombre: '1.5 litros', precio: 12 }],
      },
    ],
  },
];
