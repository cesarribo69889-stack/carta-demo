// Pollería de ejemplo: el local y los precios son inventados.
// Sirve para mostrarla en cualquier pollería que todavía no dio su carta.
const APP_NAME = 'RestControl';

const LOCAL = {
  id: 'polleria',
  nombre: 'Brasa Bravaza',
  lema: 'Pollo a la brasa, chaufa y parrillas',
  horario: 'Todos los días, de 12 m. a 11:30 p. m.',
  whatsapp: '',
  costoDelivery: 5,
  pagos: ['Yape', 'Plin', 'Efectivo'],
  cremas: ['Mayonesa', 'Kétchup', 'Mostaza', 'Ají de la casa', 'Vinagreta', 'Aceituna'],
  extras: [
    { nombre: 'Porción de papas', precio: 10 },
    { nombre: 'Porción de ensalada', precio: 8 },
    { nombre: 'Plátano frito', precio: 5 },
  ],
  colores: { noche: '#231208', amarillo: '#ffc21a', rosa: '#d8341a', verde: '#f79a3a', accion: '#b3300f' },
};

const CARTA = [
  {
    categoria: 'A la brasa',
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
        id: 'mostrito', nombre: 'Mostrito', dibujo: 'brasa',
        descripcion: '1/4 de pollo con chaufa y papas fritas.',
        precio: 27, cremas: true, extras: true,
      },
    ],
  },
  {
    categoria: 'Combos',
    platos: [
      {
        id: 'combo-personal', nombre: 'Combo personal', dibujo: 'brasa',
        descripcion: '1/4 de pollo, papas, ensalada y gaseosa de 500 ml.',
        precio: 25.9, cremas: true, extras: true,
      },
      {
        id: 'combo-duo', nombre: 'Combo dúo', dibujo: 'brasa',
        descripcion: '1/2 pollo, papas, ensalada y 2 gaseosas de 500 ml.',
        precio: 47.9, cremas: true, extras: true,
      },
      {
        id: 'combo-familiar', nombre: 'Combo familiar', dibujo: 'brasa',
        descripcion: '1 pollo, papas, ensalada y gaseosa de 1.5 litros.',
        precio: 84.9, cremas: true, extras: true,
      },
    ],
  },
  {
    categoria: 'Chaufa y parrilla',
    platos: [
      {
        id: 'chaufa-pollo', nombre: 'Chaufa de pollo', dibujo: 'arroz',
        descripcion: 'Arroz chaufa con pollo, huevo y cebollita china.',
        tamanos: [{ nombre: 'Personal', precio: 16 }, { nombre: 'Familiar', precio: 34 }],
      },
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
        tamanos: [{ nombre: 'Vaso', precio: 4 }, { nombre: 'Jarra de 1 litro', precio: 13 }],
      },
      {
        id: 'gaseosa', nombre: 'Gaseosa', dibujo: 'vaso', liquido: '#6b2f1c',
        descripcion: 'Escribe el sabor en la nota.',
        tamanos: [{ nombre: '500 ml', precio: 4 }, { nombre: '1.5 litros', precio: 12 }],
      },
    ],
  },
];
