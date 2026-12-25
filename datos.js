// ============================================================
//  DEMO GENERAL: una sola carta con de todo, para mostrarla en
//  cualquier negocio de comida. Platos y precios de ejemplo.
//  Los precios van en soles. Ejemplo: 8.5 es S/ 8.50
// ============================================================

// Nombre del producto. Cámbialo solo aquí cuando decidan el nombre final.
const APP_NAME = 'RestControl';

const LOCAL = {
  nombre: 'Tu Negocio',
  lema: 'Tu carta en el celular y los pedidos a tu WhatsApp',
  portada: 'fotos/portada.webp',
  creditos: 'creditos.html', // página con los autores de las fotos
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

// foto: true usa fotos/<id>.webp y fotos/<id>-mini.webp. Sin foto, se ve el dibujo.
// recomendado: true para que salga arriba, en Recomendados
// dibujo: papas, hamburguesa, pollo, brasa, arroz, anticucho, ceviche, causa, sopa o vaso
// liquido: color de la bebida en el dibujo del vaso
// cremas / extras: true si el plato permite elegirlos
// agotado: true para que se vea pero no se pueda pedir
const CARTA = [
  {
    categoria: 'Pollo a la brasa',
    platos: [
      {
        id: 'brasa', nombre: 'Pollo a la brasa', dibujo: 'brasa', foto: true, recomendado: true,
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
        id: 'combo-familiar', nombre: 'Combo familiar', dibujo: 'brasa', foto: true,
        descripcion: '1 pollo, papas, ensalada y gaseosa de 1.5 litros.',
        precio: 84.9, cremas: true, extras: true,
      },
      {
        id: 'pollo-arroz', nombre: 'Cuarto de pollo con arroz', dibujo: 'brasa', foto: true,
        descripcion: 'Con arroz, papas fritas, ensalada y cremas.',
        precio: 25, cremas: true, extras: true,
      },
    ],
  },
  {
    categoria: 'Salchipapas',
    platos: [
      {
        id: 'salchi-clasica', nombre: 'Salchipapa clásica', dibujo: 'papas', foto: true,
        descripcion: 'Papas fritas con bastante hot dog.',
        tamanos: [
          { nombre: 'Personal', precio: 9 },
          { nombre: 'Mediana', precio: 13 },
          { nombre: 'Familiar', precio: 24 },
        ],
        cremas: true, extras: true,
      },
      {
        id: 'salchi-pobre', nombre: 'Salchipapa a lo pobre', dibujo: 'papas', foto: true, recomendado: true,
        descripcion: 'Papas, hot dog, chorizo y huevo frito.',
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
        id: 'burger-clasica', nombre: 'Hamburguesa clásica', dibujo: 'hamburguesa', foto: true, recomendado: true,
        descripcion: 'Carne, lechuga, tomate y pepinillos, con papas.',
        precio: 9.5, cremas: true, extras: true,
      },
      {
        id: 'burger-royal', nombre: 'Hamburguesa royal', dibujo: 'hamburguesa', foto: true,
        descripcion: 'Carne, huevo, queso, lechuga y tomate, con papas.',
        precio: 13, cremas: true, extras: true,
      },
      {
        id: 'broaster', nombre: 'Pollo broaster', dibujo: 'pollo', foto: true,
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
        id: 'ceviche', nombre: 'Ceviche de pescado', dibujo: 'ceviche', foto: true, recomendado: true,
        descripcion: 'Con camote, choclo y cebolla morada.',
        tamanos: [{ nombre: 'Personal', precio: 22 }, { nombre: 'Fuente', precio: 45 }],
      },
      {
        id: 'causa', nombre: 'Causa rellena', dibujo: 'causa', foto: true,
        descripcion: 'Papa amarilla con relleno, huevo y aceituna.',
        precio: 10,
      },
      {
        id: 'parihuela', nombre: 'Parihuela', dibujo: 'sopa', foto: true,
        descripcion: 'Sopa de pescado y mariscos, bien concentrada.',
        precio: 28,
      },
    ],
  },
  {
    categoria: 'Criollos y chifa',
    platos: [
      {
        id: 'lomo', nombre: 'Lomo saltado', dibujo: 'arroz', foto: true, recomendado: true,
        descripcion: 'Con papas fritas y arroz.',
        precio: 24, extras: true,
      },
      {
        id: 'chaufa', nombre: 'Arroz chaufa', dibujo: 'arroz', foto: true,
        descripcion: 'Arroz al wok con huevo y cebollita china.',
        tamanos: [{ nombre: 'Personal', precio: 16 }, { nombre: 'Familiar', precio: 34 }],
      },
      {
        id: 'caldo', nombre: 'Caldo de gallina', dibujo: 'sopa', foto: true,
        descripcion: 'Con fideos, papa y cebollita china.',
        precio: 15,
      },
    ],
  },
  {
    categoria: 'Parrilla',
    platos: [
      {
        id: 'anticuchos', nombre: 'Anticuchos', dibujo: 'anticucho', foto: true, recomendado: true,
        descripcion: '2 palitos con papa dorada y choclo.',
        precio: 20, cremas: true,
      },
      {
        id: 'parrilla', nombre: 'Parrilla para dos', dibujo: 'anticucho', foto: true,
        descripcion: 'Pollo, costillas, carne y papa dorada.',
        precio: 62, cremas: true, extras: true, agotado: true,
      },
    ],
  },
  {
    categoria: 'Bebidas',
    platos: [
      {
        id: 'chicha', nombre: 'Chicha morada', dibujo: 'vaso', foto: true,
        descripcion: 'Hecha en casa.',
        tamanos: [{ nombre: 'Vaso', precio: 3.5 }, { nombre: 'Jarra de 1 litro', precio: 12 }],
      },
      {
        id: 'maracuya', nombre: 'Maracuyá', dibujo: 'vaso', liquido: '#ffb020', foto: true,
        descripcion: 'Bien helada.',
        tamanos: [{ nombre: 'Vaso', precio: 3.5 }, { nombre: 'Jarra de 1 litro', precio: 12 }],
      },
      {
        id: 'gaseosa', nombre: 'Gaseosa', dibujo: 'vaso', liquido: '#6b2f1c', foto: true,
        descripcion: 'Escribe el sabor en la nota.',
        tamanos: [{ nombre: '500 ml', precio: 4 }, { nombre: '1.5 litros', precio: 12 }],
      },
    ],
  },
];
