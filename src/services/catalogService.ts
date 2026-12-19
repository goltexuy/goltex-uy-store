// ./src/services/catalogService.ts

export type JerseyCategory =
  | 'todos'
  | 'futbol-uruguayo'
  | 'selecciones'
  | 'clubes-europeos'
  | 'retro';

export type JerseySize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type JerseyVersion = 'Hincha (Stadium)' | 'Jugador (Authentic)';

export interface JerseyVisualSpec {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pattern: 'solid' | 'vertical-stripes' | 'hoops' | 'sash' | 'collar-trim';
  crestLabel: string;
  stars?: number;
}

export interface ProductQuestion {
  id: string;
  question: string;
  answer: string;
  date: string;
}

export interface JerseyProduct {
  id: string;
  slug: string;
  title: string;
  team: string;
  league: string;
  category: Exclude<JerseyCategory, 'todos'>;
  season: string;
  brand: string;
  version: JerseyVersion;
  price: number;
  costPrice?: number;
  originalPrice?: number;
  installments: number;
  interestFree: boolean;
  freeShipping: boolean;
  isFull: boolean;
  rating: number;
  reviewCount: number;
  soldCount: number;
  imageUrl?: string;
  images?: string[];
  visualSpec: JerseyVisualSpec;
  sizesStock: Record<JerseySize, number>;
  featured?: boolean;
  dealOfDay?: boolean;
  description: string;
  specs: { label: string; value: string }[];
  questions: ProductQuestion[];
}

export interface HeroBannerSlide {
  id: string;
  kicker: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  filterCategory: JerseyCategory;
  imageUrl: string;
  accentColor: string;
}

export const URUGUAY_DEPARTMENTS: string[] = [
  'Montevideo',
  'Canelones',
  'Maldonado',
  'Colonia',
  'San José',
  'Salto',
  'Paysandú',
  'Rivera',
  'Tacuarembó',
  'Soriano',
  'Rocha',
  'Lavalleja',
  'Florida',
  'Flores',
  'Durazno',
  'Cerro Largo',
  'Treinta y Tres',
  'Río Negro',
  'Artigas',
];

export const CATEGORY_LABELS: Record<JerseyCategory, string> = {
  todos: 'Todas las camisetas',
  'futbol-uruguayo': 'Fútbol Uruguayo',
  selecciones: 'Selecciones',
  'clubes-europeos': 'Clubes Europeos',
  retro: 'Retro y Colección',
};

export const ALL_SIZES: JerseySize[] = ['S', 'M', 'L', 'XL', 'XXL'];

export const SIZE_GUIDE_ROWS = [
  { size: 'S', chest: '49 cm', length: '70 cm', height: '1,65 - 1,73 m' },
  { size: 'M', chest: '52 cm', length: '73 cm', height: '1,73 - 1,80 m' },
  { size: 'L', chest: '55 cm', length: '76 cm', height: '1,80 - 1,87 m' },
  { size: 'XL', chest: '59 cm', length: '79 cm', height: '1,87 - 1,94 m' },
  { size: 'XXL', chest: '63 cm', length: '82 cm', height: '+1,94 m' },
];

export const PERSONALIZATION_FEE = 490;

export const HERO_SLIDES: HeroBannerSlide[] = [
  {
    id: 'slide-celeste',
    kicker: 'GOLTEX.uy — Tienda online de camisetas de fútbol en Uruguay',
    headline: 'CAMISETAS DE FÚTBOL · HASTA 25% OFF',
    subheadline: 'Versión Jugador, Hincha y Retro con terminaciones de primera. No son licenciadas: te mostramos fotos y video reales antes de pagar.',
    ctaLabel: 'Ver ofertas de hoy',
    filterCategory: 'todos',
    imageUrl: '/images/hero_jerseys_campaign_1797284933633.jpg',
    accentColor: '#24B3F0',
  },
  {
    id: 'slide-uruguayo',
    kicker: 'GOLTEX.uy · Campeonato Uruguayo y La Celeste',
    headline: 'FÚTBOL URUGUAYO: URUGUAY, PEÑAROL Y NACIONAL',
    subheadline: 'Stock inmediato en Montevideo · Envío a los 19 departamentos por DAC',
    ctaLabel: 'Explorar Fútbol Uruguayo',
    filterCategory: 'futbol-uruguayo',
    imageUrl: '/images/banner_futbol_uruguayo_1797294648396.jpg',
    accentColor: '#24B3F0',
  },
  {
    id: 'slide-europa',
    kicker: 'GOLTEX.uy · Champions League y Ligas Top',
    headline: 'CLUBES EUROPEOS TEMPORADA ACTUAL',
    subheadline: 'Real Madrid, Barcelona, Liverpool y Manchester City · Personalización de dorsal disponible',
    ctaLabel: 'Ver Clubes Europeos',
    filterCategory: 'clubes-europeos',
    imageUrl: '/images/banner_clubes_europeos_1797294649514.jpg',
    accentColor: '#24B3F0',
  },
];

export const JERSEY_CATALOG: JerseyProduct[] = [
  {
    id: 'uy-celeste-2026',
    slug: 'camiseta-seleccion-uruguay-celeste-oficial',
    title: 'Camiseta Selección Uruguay Titular Celeste Oficial 4 Estrellas',
    team: 'Selección Uruguay',
    league: 'Selecciones CONMEBOL',
    category: 'futbol-uruguayo',
    season: '2026',
    brand: 'Nike',
    version: 'Hincha (Stadium)',
    price: 4290,
    originalPrice: 5190,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.9,
    reviewCount: 418,
    soldCount: 1240,
    imageUrl: '/images/jersey_uruguay_celeste_1797284934686.jpg',
    visualSpec: {
      primaryColor: '#5DA9E9',
      secondaryColor: '#111827',
      accentColor: '#D4AF37',
      pattern: 'collar-trim',
      crestLabel: 'AUF',
      stars: 4,
    },
    sizesStock: { S: 9, M: 14, L: 18, XL: 8, XXL: 4 },
    featured: true,
    dealOfDay: true,
    description:
      'Camiseta oficial celeste de la Selección Uruguaya confeccionada en tejido microperforado de secado rápido Dri-FIT. Incluye escudo bordado con las cuatro estrellas doradas, cuello en V con ribete negro y dorado y corte regular pensado tanto para la tribuna como para jugar.',
    specs: [
      { label: 'Equipo', value: 'Selección de Uruguay' },
      { label: 'Tipo de camiseta', value: 'Titular — Versión Hincha' },
      { label: 'Material', value: '100% Poliéster reciclado respirable' },
      { label: 'Escudo', value: 'Bordado en hilo dorado de alta definición' },
      { label: 'Garantía', value: '30 días con cambio de talle gratis' },
    ],
    questions: [
      {
        id: 'q1',
        question: '¿Tienen stock en talle L para retirar o recibir mañana en Montevideo?',
        answer: 'Hola! Sí, tenemos stock inmediato en depósito Full Montevideo en talle L. Comprando hoy te llega gratis mañana.',
        date: 'Hace 2 días',
      },
      {
        id: 'q2',
        question: '¿Se puede estampar con el 15 de Valverde?',
        answer: 'Sí, activá la opción de personalización arriba del botón comprar e indicá VALVERDE y el número 15.',
        date: 'Hace 5 días',
      },
    ],
  },
  {
    id: 'penarol-titular-2026',
    slug: 'camiseta-penarol-titular-aurinegra-oficial',
    title: 'Camiseta Peñarol Titular 2026 Oficial Aurinegra Bastones Clásicos',
    team: 'CA Peñarol',
    league: 'Campeonato Uruguayo',
    category: 'futbol-uruguayo',
    season: '2026',
    brand: 'Puma',
    version: 'Hincha (Stadium)',
    price: 3890,
    originalPrice: 4590,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.9,
    reviewCount: 312,
    soldCount: 980,
    imageUrl: '/images/jersey_penarol_aurinegra_1797284933440.jpg',
    visualSpec: {
      primaryColor: '#F5B800',
      secondaryColor: '#141414',
      accentColor: '#F5B800',
      pattern: 'vertical-stripes',
      crestLabel: 'CAP',
      stars: 5,
    },
    sizesStock: { S: 6, M: 11, L: 15, XL: 7, XXL: 3 },
    featured: true,
    dealOfDay: true,
    description:
      'Camiseta oficial titular del Club Atlético Peñarol con bastones verticales aurinegros tradicionales, cuello polo deportivo en negro y tecnología dryCELL que absorbe la humedad durante los 90 minutos.',
    specs: [
      { label: 'Equipo', value: 'Club Atlético Peñarol' },
      { label: 'Tipo de camiseta', value: 'Titular — Versión Hincha' },
      { label: 'Tecnología', value: 'dryCELL respirable' },
      { label: 'Cuello', value: 'Tipo polo en V reforzado' },
      { label: 'Garantía', value: 'Producto oficial con holograma' },
    ],
    questions: [
      {
        id: 'q3',
        question: '¿El calce es ajustado o normal?',
        answer: 'La versión Hincha tiene calce regular tradicional. Podés chequear las medidas en centímetros en la tabla de talles.',
        date: 'Hace 3 días',
      },
    ],
  },
  {
    id: 'nacional-titular-2026',
    slug: 'camiseta-nacional-titular-blanca-tricolor',
    title: 'Camiseta Nacional Titular 2026 Oficial Blanca Detalles Tricolores',
    team: 'Club Nacional de Football',
    league: 'Campeonato Uruguayo',
    category: 'futbol-uruguayo',
    season: '2026',
    brand: 'Umbro',
    version: 'Hincha (Stadium)',
    price: 3890,
    originalPrice: 4490,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.8,
    reviewCount: 289,
    soldCount: 895,
    imageUrl: '/images/jersey_nacional_tricolor_1797284933708.jpg',
    visualSpec: {
      primaryColor: '#FFFFFF',
      secondaryColor: '#0E2A66',
      accentColor: '#D62828',
      pattern: 'collar-trim',
      crestLabel: 'CNdF',
      stars: 3,
    },
    sizesStock: { S: 8, M: 16, L: 12, XL: 9, XXL: 5 },
    featured: true,
    dealOfDay: true,
    description:
      'Camiseta titular oficial del Club Nacional de Football en blanco puro con vivos azul marino y rojo en cuello en V y puños. Tejido liviano jacquard con excelente ventilación lateral y escudo tricolor bordado en el pecho.',
    specs: [
      { label: 'Equipo', value: 'Club Nacional de Football' },
      { label: 'Tipo de camiseta', value: 'Titular — Versión Hincha' },
      { label: 'Material', value: 'Microfibra jacquard respirable' },
      { label: 'Cuello', value: 'En V con ribete azul y rojo' },
      { label: 'Garantía', value: '30 días con cambio de talle gratis' },
    ],
    questions: [
      {
        id: 'q4',
        question: '¿Hacen envíos a Maldonado y en cuánto llega?',
        answer: 'Sí! Al contar con Envío Full llega a Maldonado en 24 a 48 hs hábiles sin costo adicional.',
        date: 'Hace 1 día',
      },
    ],
  },
  {
    id: 'real-madrid-home-2026',
    slug: 'camiseta-real-madrid-local-blanca-authentic',
    title: 'Camiseta Real Madrid Local 25/26 Versión Jugador Blanca y Oro',
    team: 'Real Madrid CF',
    league: 'LaLiga / Champions League',
    category: 'clubes-europeos',
    season: '2025/26',
    brand: 'Adidas',
    version: 'Jugador (Authentic)',
    price: 4990,
    originalPrice: 6290,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.9,
    reviewCount: 254,
    soldCount: 740,
    imageUrl: '/images/jersey_real_madrid_blanca_1797284935429.jpg',
    visualSpec: {
      primaryColor: '#FAFAFA',
      secondaryColor: '#1E293B',
      accentColor: '#C9A227',
      pattern: 'collar-trim',
      crestLabel: 'RMCF',
    },
    sizesStock: { S: 5, M: 10, L: 9, XL: 6, XXL: 2 },
    featured: true,
    dealOfDay: true,
    description:
      'Camiseta oficial Real Madrid versión Jugador (HEAT.RDY) en blanco inmaculado con detalles dorados y tiras negras en hombros. Corte atlético ultraliviano con escudo termosellado de competición europea.',
    specs: [
      { label: 'Equipo', value: 'Real Madrid CF' },
      { label: 'Versión', value: 'Jugador (Authentic HEAT.RDY)' },
      { label: 'Calce', value: 'Slim Fit deportivo' },
      { label: 'Escudo', value: 'Termosellado liviano' },
      { label: 'Origen', value: 'Importada oficial' },
    ],
    questions: [
      {
        id: 'q5',
        question: '¿Al ser versión Jugador conviene pedir un talle más?',
        answer: 'Sí, la versión Jugador es ligeramente más entallada. Si dudás entre dos talles, te recomendamos elegir el más grande.',
        date: 'Hace 4 días',
      },
    ],
  },
  {
    id: 'argentina-home-3estrellas',
    slug: 'camiseta-seleccion-argentina-titular-3-estrellas',
    title: 'Camiseta Selección Argentina Titular Albiceleste 3 Estrellas Oficial',
    team: 'Selección Argentina',
    league: 'Selecciones CONMEBOL',
    category: 'selecciones',
    season: '2026',
    brand: 'Adidas',
    version: 'Hincha (Stadium)',
    price: 4390,
    originalPrice: 5290,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.9,
    reviewCount: 376,
    soldCount: 1120,
    imageUrl: '/images/jersey_argentina_albiceleste_1797284935808.jpg',
    visualSpec: {
      primaryColor: '#67B7E1',
      secondaryColor: '#FFFFFF',
      accentColor: '#D4AF37',
      pattern: 'vertical-stripes',
      crestLabel: 'AFA',
      stars: 3,
    },
    sizesStock: { S: 7, M: 13, L: 16, XL: 10, XXL: 4 },
    featured: true,
    dealOfDay: true,
    description:
      'Camiseta albiceleste oficial con detalles en oro brillante y tres estrellas bordadas sobre el escudo. Tecnología AEROREADY para máximo confort y ventilación en todo momento.',
    specs: [
      { label: 'Equipo', value: 'Selección Argentina' },
      { label: 'Tipo de camiseta', value: 'Titular — Versión Hincha' },
      { label: 'Tecnología', value: 'AEROREADY secado rápido' },
      { label: 'Detalles', value: 'Escudo y 3 estrellas bordadas en oro' },
    ],
    questions: [
      {
        id: 'q6',
        question: '¿Viene con el parche dorado de campeón en el pecho?',
        answer: 'Sí, incluye la confección oficial con detalles dorados y se puede personalizar con nombre y número.',
        date: 'Hace 6 días',
      },
    ],
  },
  {
    id: 'barcelona-home-2026',
    slug: 'camiseta-fc-barcelona-titular-blaugrana',
    title: 'Camiseta FC Barcelona Titular 25/26 Blaugrana Oficial Stadium',
    team: 'FC Barcelona',
    league: 'LaLiga / Champions League',
    category: 'clubes-europeos',
    season: '2025/26',
    brand: 'Nike',
    version: 'Hincha (Stadium)',
    price: 4490,
    originalPrice: 5190,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.8,
    reviewCount: 184,
    soldCount: 510,
    visualSpec: {
      primaryColor: '#004D98',
      secondaryColor: '#A50044',
      accentColor: '#EDBB00',
      pattern: 'vertical-stripes',
      crestLabel: 'FCB',
    },
    sizesStock: { S: 6, M: 9, L: 11, XL: 6, XXL: 2 },
    description:
      'Clásica camiseta blaugrana del FC Barcelona con bastones azul profundo y grana, detalles dorados inspirados en la historia culé y tejido Dri-FIT ultraliviano.',
    specs: [
      { label: 'Equipo', value: 'FC Barcelona' },
      { label: 'Tipo de camiseta', value: 'Titular — Stadium' },
      { label: 'Material', value: 'Poliéster Dri-FIT respirable' },
      { label: 'Escudo', value: 'Bordado oficial' },
    ],
    questions: [],
  },
  {
    id: 'liverpool-home-2026',
    slug: 'camiseta-liverpool-fc-titular-roja-anfield',
    title: 'Camiseta Liverpool FC Titular 25/26 Roja Edición Premier League',
    team: 'Liverpool FC',
    league: 'Premier League',
    category: 'clubes-europeos',
    season: '2025/26',
    brand: 'Nike',
    version: 'Hincha (Stadium)',
    price: 4390,
    originalPrice: 4990,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.9,
    reviewCount: 142,
    soldCount: 430,
    visualSpec: {
      primaryColor: '#C8102E',
      secondaryColor: '#FFFFFF',
      accentColor: '#F6EB61',
      pattern: 'collar-trim',
      crestLabel: 'LFC',
    },
    sizesStock: { S: 4, M: 8, L: 10, XL: 7, XXL: 3 },
    description:
      'Camiseta roja intensa de Liverpool FC con sutil textura tejida y vivos blancos y amarillos. Muy buscada en Uruguay por los hinchas que siguen a Darwin Núñez en Anfield.',
    specs: [
      { label: 'Equipo', value: 'Liverpool FC' },
      { label: 'Liga', value: 'Premier League' },
      { label: 'Versión', value: 'Hincha (Stadium)' },
      { label: 'Material', value: '100% Poliéster técnico' },
    ],
    questions: [],
  },
  {
    id: 'mancity-home-2026',
    slug: 'camiseta-manchester-city-titular-celeste',
    title: 'Camiseta Manchester City Local 25/26 Celeste Oficial dryCELL',
    team: 'Manchester City',
    league: 'Premier League',
    category: 'clubes-europeos',
    season: '2025/26',
    brand: 'Puma',
    version: 'Hincha (Stadium)',
    price: 4190,
    installments: 10,
    interestFree: true,
    freeShipping: true,
    isFull: false,
    rating: 4.7,
    reviewCount: 98,
    soldCount: 285,
    visualSpec: {
      primaryColor: '#6CABDD',
      secondaryColor: '#1C2C5B',
      accentColor: '#FFFFFF',
      pattern: 'collar-trim',
      crestLabel: 'MCFC',
    },
    sizesStock: { S: 5, M: 7, L: 9, XL: 5, XXL: 0 },
    description:
      'Camiseta celeste del Manchester City con detalles en azul marino en cuello y puños. Tejido de malla ultraliviano pensado para uso diario o partidos.',
    specs: [
      { label: 'Equipo', value: 'Manchester City' },
      { label: 'Liga', value: 'Premier League' },
      { label: 'Tecnología', value: 'dryCELL' },
    ],
    questions: [],
  },
  {
    id: 'brasil-canarinha-2026',
    slug: 'camiseta-seleccion-brasil-titular-amarilla',
    title: 'Camiseta Selección Brasil Titular Canarinha 5 Estrellas Oficial',
    team: 'Selección Brasil',
    league: 'Selecciones CONMEBOL',
    category: 'selecciones',
    season: '2026',
    brand: 'Nike',
    version: 'Hincha (Stadium)',
    price: 4190,
    originalPrice: 4890,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.8,
    reviewCount: 165,
    soldCount: 490,
    visualSpec: {
      primaryColor: '#FFDF00',
      secondaryColor: '#009C3B',
      accentColor: '#002776',
      pattern: 'collar-trim',
      crestLabel: 'CBF',
      stars: 5,
    },
    sizesStock: { S: 7, M: 10, L: 12, XL: 6, XXL: 3 },
    description:
      'Icónica camiseta amarilla de Brasil con cuello y puños verde esmeralda y escudo central con cinco estrellas bordadas.',
    specs: [
      { label: 'Equipo', value: 'Selección de Brasil' },
      { label: 'Versión', value: 'Hincha (Stadium)' },
      { label: 'Material', value: 'Poliéster Dri-FIT' },
    ],
    questions: [],
  },
  {
    id: 'espana-roja-2026',
    slug: 'camiseta-seleccion-espana-titular-roja',
    title: 'Camiseta Selección España Titular Roja Campeona de Europa',
    team: 'Selección España',
    league: 'Selecciones UEFA',
    category: 'selecciones',
    season: '2026',
    brand: 'Adidas',
    version: 'Jugador (Authentic)',
    price: 4790,
    originalPrice: 5490,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.9,
    reviewCount: 121,
    soldCount: 360,
    visualSpec: {
      primaryColor: '#AA151B',
      secondaryColor: '#F1BF00',
      accentColor: '#1E3A8A',
      pattern: 'collar-trim',
      crestLabel: 'RFEF',
      stars: 1,
    },
    sizesStock: { S: 4, M: 8, L: 8, XL: 5, XXL: 2 },
    description:
      'Camiseta oficial de La Roja en versión Jugador con detalles amarillos vibrantes en hombros y costados y tela de alto rendimiento.',
    specs: [
      { label: 'Equipo', value: 'Selección de España' },
      { label: 'Versión', value: 'Jugador (Authentic)' },
      { label: 'Material', value: 'HEAT.RDY respirable' },
    ],
    questions: [],
  },
  {
    id: 'milan-rossonera-retro',
    slug: 'camiseta-ac-milan-retro-coleccion-2007',
    title: 'Camiseta AC Milan Retro Colección 2007 Rossonera Clásica',
    team: 'AC Milan',
    league: 'Colección Retro Europa',
    category: 'retro',
    season: '2006/07',
    brand: 'Edición Archivo',
    version: 'Hincha (Stadium)',
    price: 3590,
    originalPrice: 4190,
    installments: 10,
    interestFree: true,
    freeShipping: true,
    isFull: false,
    rating: 4.9,
    reviewCount: 158,
    soldCount: 410,
    visualSpec: {
      primaryColor: '#C8102E',
      secondaryColor: '#111111',
      accentColor: '#FFFFFF',
      pattern: 'vertical-stripes',
      crestLabel: 'ACM',
    },
    sizesStock: { S: 3, M: 6, L: 9, XL: 5, XXL: 2 },
    description:
      'Edición coleccionable inspirada en el histórico título europeo de 2007. Franjas rojas y negras definidas, cuello retro y corte holgado clásico.',
    specs: [
      { label: 'Equipo', value: 'AC Milan' },
      { label: 'Edición', value: 'Retro Colección 2007' },
      { label: 'Calce', value: 'Clásico holgado' },
    ],
    questions: [],
  },
  {
    id: 'uruguay-retro-1950',
    slug: 'camiseta-uruguay-retro-maracana-1950-algodon',
    title: 'Camiseta Uruguay Retro Maracaná 1950 Edición Colección Cuello Cordón',
    team: 'Selección Uruguay Retro',
    league: 'Colección Retro Uruguay',
    category: 'retro',
    season: '1950',
    brand: 'Archivo Celeste',
    version: 'Hincha (Stadium)',
    price: 3290,
    originalPrice: 3890,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 5.0,
    reviewCount: 231,
    soldCount: 685,
    visualSpec: {
      primaryColor: '#4E9CD7',
      secondaryColor: '#F4F1EA',
      accentColor: '#D4AF37',
      pattern: 'solid',
      crestLabel: '1950',
      stars: 4,
    },
    sizesStock: { S: 6, M: 12, L: 14, XL: 8, XXL: 4 },
    featured: true,
    description:
      'Homenaje a la gesta de Maracaná 1950 en piqué de algodón peinado premium, cuello blanco tradicional con acordonado y escudo clásico bordado.',
    specs: [
      { label: 'Edición', value: 'Homenaje Maracaná 1950' },
      { label: 'Material', value: 'Piqué de algodón peinado 240g' },
      { label: 'Escudo', value: 'Bordado vintage de época' },
    ],
    questions: [],
  },
];

export const PAYMENT_METHODS_UY = [
  {
    title: 'Hasta 12 cuotas sin recargo',
    subtitle: 'OCA, Visa, Mastercard, Scotiabank, Itaú y Santander',
    detail: 'Pagá en pesos uruguayos ($U) con cualquier tarjeta emitida en Uruguay.',
  },
  {
    title: 'Tarjetas de débito',
    subtitle: 'BROU, Itaú, Santander, BBVA y Prex',
    detail: 'Acreditación instantánea con devolución de IVA aplicable según promoción vigente.',
  },
  {
    title: 'Efectivo en redes de cobranza',
    subtitle: 'Abitab y RedPagos en todo el país',
    detail: 'Generás el código al finalizar la compra y pagás en la sucursal más cercana.',
  },
  {
    title: 'Compra Protegida',
    subtitle: '30 días para cambiar de talle sin costo',
    detail: 'Si la camiseta no te queda como esperabas, el cambio o devolución es gratis.',
  },
];
