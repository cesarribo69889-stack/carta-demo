// ============================================================
//  DATOS DE LA DEMO: este es el archivo que se edita por local.
//  Los precios van en soles. Ejemplo: 8.5 es S/ 8.50
// ============================================================

// Nombre del producto. Cámbialo solo aquí cuando decidan el nombre final.
const APP_NAME = 'RestControl';

const LOCAL = {
  nombre: 'Salchi Bravaza',
  lema: 'Salchipapas, hamburguesas y broaster',
  horario: 'Todos los días, de 12 m. a 11:30 p. m.',
  zona: 'Comas',

  // WhatsApp que recibe los pedidos: 51 + el celular, sin espacios.
  // Ejemplo: '51987654321'. Si está vacío, WhatsApp pregunta a quién enviarlo.
  whatsapp: '',

  costoDelivery: 4,
  pagos: ['Yape', 'Plin', 'Efectivo'],

  cremas: ['Mayonesa', 'Kétchup', 'Mostaza', 'Ají', 'Aceituna', 'Tártara'],
  extras: [
    { nombre: 'Huevo frito', precio: 1.5 },
    { nombre: 'Queso', precio: 2.5 },
    { nombre: 'Tocino', precio: 3 },
  ],
};

// dibujo: papas, hamburguesa, pollo, brasa, arroz, anticucho, ceviche, causa, sopa o vaso
// liquido: color de la bebida en el dibujo del vaso
// cremas / extras: true si el plato permite elegirlos
// agotado: true para que se vea pero no se pueda pedir
const CARTA = [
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
      {
        id: 'salchi-broaster', nombre: 'Salchibroaster', dibujo: 'pollo',
        descripcion: 'Papas, hot dog y una presa de pollo broaster.',
        precio: 17, cremas: true, extras: true,
      },
      {
        id: 'choripapa', nombre: 'Choripapa', dibujo: 'papas',
        descripcion: 'Papas fritas con chorizo parrillero.',
        precio: 14, cremas: true, extras: true, agotado: true,
      },
    ],
  },
  {
    categoria: 'Hamburguesas',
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
    ],
  },
  {
    categoria: 'Broaster',
    platos: [
      {
        id: 'broaster-octavo', nombre: '1/8 de broaster', dibujo: 'pollo',
        descripcion: 'Con papas fritas y ensalada.',
        precio: 12, cremas: true,
      },
      {
        id: 'broaster-cuarto', nombre: '1/4 de broaster', dibujo: 'pollo',
        descripcion: 'Con papas fritas y ensalada.',
        precio: 19, cremas: true,
      },
    ],
  },
  {
    categoria: 'Bebidas',
    platos: [
      {
        id: 'chicha', nombre: 'Chicha morada', dibujo: 'vaso',
        descripcion: 'Hecha en casa.',
        tamanos: [
          { nombre: 'Vaso', precio: 3.5 },
          { nombre: 'Jarra de 1 litro', precio: 11 },
        ],
      },
      {
        id: 'maracuya', nombre: 'Maracuyá', dibujo: 'vaso', liquido: '#ffb020',
        descripcion: 'Bien helada.',
        tamanos: [
          { nombre: 'Vaso', precio: 3.5 },
          { nombre: 'Jarra de 1 litro', precio: 11 },
        ],
      },
      {
        id: 'gaseosa', nombre: 'Gaseosa personal', dibujo: 'vaso', liquido: '#6b2f1c',
        descripcion: 'Botella de 500 ml.',
        precio: 3.5,
      },
    ],
  },
];
