export type CategoryKey =
  | 'Espermatobioscopía'
  | 'Capacitación espermática'
  | 'Criopreservación'
  | 'Criotermos'
  | 'Equipo de laboratorio'
  | 'Implementos'
  | 'Manual o cursos';

export interface CategoryItem {
  id: CategoryKey;
  label: string;
  shortLabel: string;
  iconName: 'microscope' | 'flask' | 'snowflake' | 'package' | 'cpu' | 'syringe';
  summary: string;
  includes: string[];
  defaultNote: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: CategoryKey;
  accentColor: 'red' | 'blue' | 'green';
  image: string;
  imageAlt: string;
  description: string;
  quoteNote: string;
  mercadoLibreUrl: string;
  specs: {
    application: string;
    principle: string;
    presentation: string;
    storage: string;
    workflow: string;
  };
}

export interface CommunityPost {
  id: string;
  topic: string;
  handle: string;
  title: string;
  excerpt: string;
  networkLabel: string;
  networkUrl: string;
  accent: 'blue' | 'green' | 'deep';
  iconName: 'graduation' | 'snowflake' | 'book';
}

export const CONTACT = {
  company: 'MegaFértil',
  whatsappNumber: '5212213588605',
  whatsappDisplay: '221 358 8605',
  phoneHref: 'tel:012227989200',
  phoneDisplay: '01 222 798 9200',
  email: 'ventas@megafertil.com',
  address: '16 Sur 3902 Int 102 B, Puebla, México',
  schedule: 'Lunes a viernes de 9:00 a 17:00 h · Sábados de 9:00 a 14:00 h',
  mercadoLibreUrl: 'https://www.mercadolibre.com.mx/',
  social: {
    facebook: 'https://www.facebook.com/',
    instagram: 'https://www.instagram.com/',
    linkedin: 'https://www.linkedin.com/',
  },
} as const;

export const ASSETS = {
  heroLab: '/src/assets/images/hero_lab_clinical_1797619636361.jpg',
  espermavit: '/src/assets/images/espermavit_bottle_1797619635698.jpg',
  espermacon: '/src/assets/images/espermacon_bottle_1797619635948.jpg',
  espermaform: '/src/assets/images/espermaform_bottle_1797619636754.jpg',
  manual: '/src/assets/images/manual_semen_humano_1797619637195.jpg',
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'Espermatobioscopía',
    label: 'Espermatobioscopía',
    shortLabel: 'Espermatobioscopía',
    iconName: 'microscope',
    summary:
      'Reactivos estandarizados y colorantes vitales para la evaluación confiable de vitalidad, concentración y morfología espermática.',
    includes: ['Espermavit (vitalidad)', 'Espermacon (concentración)', 'Espermaform (morfología)'],
    defaultNote: 'Solicito información y cotización de la línea de Espermatobioscopía.',
  },
  {
    id: 'Capacitación espermática',
    label: 'Capacitación Espermática',
    shortLabel: 'Capacitación Espermática',
    iconName: 'flask',
    summary:
      'Medios e insumos de grado clínico para la preparación y selección espermática en técnicas de reproducción asistida.',
    includes: ['Preparación de muestras', 'Protocolos de lavado', 'Asesoría para laboratorios'],
    defaultNote: 'Solicito cotización de insumos para capacitación espermática.',
  },
  {
    id: 'Criopreservación',
    label: 'Criopreservación',
    shortLabel: 'Criopreservación',
    iconName: 'snowflake',
    summary:
      'Soluciones crioprotectoras y consumibles especializados para el resguardo seguro de muestras biológicas a baja temperatura.',
    includes: ['Crioprotectores', 'Pajillas y criotubos', 'Insumos de almacenamiento'],
    defaultNote: 'Solicito cotización de insumos para criopreservación.',
  },
  {
    id: 'Criotermos',
    label: 'Criotermos',
    shortLabel: 'Criotermos',
    iconName: 'package',
    summary:
      'Termos criogénicos de nitrógeno líquido para almacenamiento prolongado y transporte controlado en clínicas de fertilidad.',
    includes: ['Almacenamiento de muestras', 'Control térmico seguro', 'Soporte y orientación técnica'],
    defaultNote: 'Solicito cotización y disponibilidad de criotermos.',
  },
  {
    id: 'Equipo de laboratorio',
    label: 'Equipo de Laboratorio',
    shortLabel: 'Equipo de Laboratorio',
    iconName: 'cpu',
    summary:
      'Equipamiento especializado para laboratorios de andrología y embriología enfocado en precisión operativa y durabilidad.',
    includes: ['Microscopía y conteo', 'Cámaras de lectura', 'Accesorios de diagnóstico'],
    defaultNote: 'Solicito cotización de equipo de laboratorio para andrología.',
  },
  {
    id: 'Implementos',
    label: 'Implementos',
    shortLabel: 'Implementos',
    iconName: 'syringe',
    summary:
      'Consumibles y accesorios complementarios indispensables para la rutina diaria en clínicas y laboratorios especializados.',
    includes: ['Pipetas y puntas', 'Portaobjetos y cubreobjetos', 'Material desechable clínico'],
    defaultNote: 'Solicito cotización de implementos y consumibles clínicos.',
  },
];

export const FEATURED_PRODUCTS: ProductItem[] = [
  {
    id: 'espermavit',
    name: 'Espermavit',
    category: 'Espermatobioscopía',
    accentColor: 'red',
    image: ASSETS.espermavit,
    imageAlt: 'Reactivo Espermavit de MegaFértil para vitalidad espermática',
    description:
      'Coloración vital de eosina-nigrosina formulada para evaluar con exactitud el porcentaje de vitalidad espermática.',
    quoteNote: 'Solicito cotización de Espermavit.',
    mercadoLibreUrl: CONTACT.mercadoLibreUrl,
    specs: {
      application: 'Evaluación del porcentaje de espermatozoides vivos y muertos en semen humano.',
      principle: 'Tinción vital diferencial basada en eosina-nigrosina sobre integridad de membrana.',
      presentation: 'Presentación de laboratorio bajo cotización directa o tienda oficial.',
      storage: 'Conservar bien cerrado, protegido de la luz directa y según ficha del lote.',
      workflow: 'Compatible con microscopía de campo claro en protocolos estandarizados.',
    },
  },
  {
    id: 'espermacon',
    name: 'Espermacon',
    category: 'Espermatobioscopía',
    accentColor: 'blue',
    image: ASSETS.espermacon,
    imageAlt: 'Reactivo Espermacon de MegaFértil para concentración espermática',
    description:
      'Solución acuosa estandarizada para la inmovilización y evaluación precisa de la concentración espermática.',
    quoteNote: 'Solicito cotización de Espermacon.',
    mercadoLibreUrl: CONTACT.mercadoLibreUrl,
    specs: {
      application: 'Determinación de la concentración espermática en cámaras de conteo.',
      principle: 'Dilución e inmovilización controlada para facilitar lecturas reproducibles.',
      presentation: 'Presentación clínica validada directamente con nuestro equipo de ventas.',
      storage: 'Almacenar en lugar fresco y seco manteniendo el envase herméticamente cerrado.',
      workflow: 'Reduce variabilidad entre operadores en laboratorios de andrología.',
    },
  },
  {
    id: 'espermaform',
    name: 'Espermaform',
    category: 'Espermatobioscopía',
    accentColor: 'green',
    image: ASSETS.espermaform,
    imageAlt: 'Reactivo Espermaform de MegaFértil para morfología espermática',
    description:
      'Colorante diferencial de alta definición diseñado para el análisis detallado de la morfología espermática.',
    quoteNote: 'Solicito cotización de Espermaform.',
    mercadoLibreUrl: CONTACT.mercadoLibreUrl,
    specs: {
      application: 'Evaluación morfológica detallada de cabeza, pieza media y cola.',
      principle: 'Coloración diferencial de alto contraste para lectura nítida al microscopio.',
      presentation: 'Disponible por pedido directo para clínicas y en Mercado Libre.',
      storage: 'Mantener en envase original protegido de cambios bruscos de temperatura.',
      workflow: 'Ideal para frotis de rutina y control de calidad interno en espermatobioscopía.',
    },
  },
];

export const INSTITUTIONAL_VALUES = [
  'Compromiso con la calidad',
  'Respeto y empatía',
  'Honestidad y compromiso',
  'Innovación',
  'Responsabilidad social',
] as const;

export const MANUAL_HIGHLIGHTS = [
  'Criterios estandarizados',
  'Talleres teórico-prácticos',
  'Control de calidad en laboratorio',
  'Envío del manual a todo México',
] as const;

export const COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'conteo',
    topic: 'Protocolo Clínico',
    handle: '@megafertil',
    title: 'Claves para estandarizar el conteo espermático en laboratorio',
    excerpt:
      'Recomendaciones de dilución, tiempo de lectura y control de temperatura con Espermacon para reducir variabilidad.',
    networkLabel: 'Seguir en Instagram',
    networkUrl: CONTACT.social.instagram,
    accent: 'blue',
    iconName: 'graduation',
  },
  {
    id: 'criotermos',
    topic: 'Criopreservación',
    handle: '@megafertil',
    title: 'Mantenimiento preventivo de criotermos y niveles de nitrógeno',
    excerpt:
      'Checklist semanal para clínicas de fertilidad que resguardan muestras biológicas de alto valor.',
    networkLabel: 'Seguir en Facebook',
    networkUrl: CONTACT.social.facebook,
    accent: 'green',
    iconName: 'snowflake',
  },
  {
    id: 'capacitacion',
    topic: 'Comunidad Académica',
    handle: '@megafertil',
    title: 'Nuevas fechas de capacitación en análisis seminal humano',
    excerpt:
      'Conoce los próximos seminarios dirigidos a embriólogos y personal técnico de nuevo ingreso.',
    networkLabel: 'Seguir en LinkedIn',
    networkUrl: CONTACT.social.linkedin,
    accent: 'deep',
    iconName: 'book',
  },
];

export const QUOTE_OPTIONS: { value: CategoryKey; label: string }[] = [
  { value: 'Espermatobioscopía', label: 'Espermatobioscopía (Espermavit, Espermacon, Espermaform)' },
  { value: 'Capacitación espermática', label: 'Capacitación Espermática' },
  { value: 'Criopreservación', label: 'Criopreservación' },
  { value: 'Criotermos', label: 'Criotermos' },
  { value: 'Equipo de laboratorio', label: 'Equipo de Laboratorio' },
  { value: 'Implementos', label: 'Implementos' },
  { value: 'Manual o cursos', label: 'Manual y Cursos especializados' },
];
