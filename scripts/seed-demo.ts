/**
 * Script reproducible para poblar (--seed) y limpiar (--clean) datos demo con imágenes reales en Firestore.
 * Usa el token de Firebase CLI (~/.config/configstore/firebase-tools.json) vía Firestore REST API
 * para que sea ejecutable en cualquier momento sin credenciales manuales adicionales.
 *
 * Uso:
 *   npm run demo:seed   (o npx tsx scripts/seed-demo.ts --seed)
 *   npm run demo:clean  (o npx tsx scripts/seed-demo.ts --clean)
 */

import 'dotenv/config';
import { getAccessToken } from './db-client';

const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || 'gen-lang-client-0601258149';
const DATABASE_ID = process.env.VITE_FIREBASE_DATABASE_ID || 'ai-studio-fb5ef2e1-c472-43e5-bb6a-51f1141b0793';
const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents`;
const OPERATOR_UID = process.env.VITE_OPERATOR_UID || 'CAF2NiDiLpWDwN4AbOwI2OpvoAf2';

function toFirestoreValue(val: any): any {
  if (val === null || val === undefined) return { nullValue: null };
  if (val instanceof Date) return { timestampValue: val.toISOString() };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((item) => toFirestoreValue(item)) } };
  }
  if (typeof val === 'object') {
    const fields: Record<string, any> = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function toFirestoreDoc(data: Record<string, any>) {
  const fields: Record<string, any> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) fields[k] = toFirestoreValue(v);
  }
  return { fields };
}

async function upsertDoc(collectionPath: string, docId: string, data: Record<string, any>, token: string) {
  const url = `${BASE_URL}/${collectionPath}/${encodeURIComponent(docId)}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(toFirestoreDoc(data)),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Error upsert ${collectionPath}/${docId}: ${res.status} ${errText}`);
  }
}

async function deleteDocByName(fullName: string, token: string) {
  const url = `https://firestore.googleapis.com/v1/${fullName}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok && res.status !== 404) {
    const errText = await res.text();
    throw new Error(`Error delete ${fullName}: ${res.status} ${errText}`);
  }
}

async function listCollectionDocs(collectionName: string, token: string): Promise<Array<{ name: string; fields?: any }>> {
  const docs: Array<{ name: string; fields?: any }> = [];
  let pageToken = '';
  do {
    const qp = pageToken ? `?pageSize=200&pageToken=${encodeURIComponent(pageToken)}` : '?pageSize=200';
    const res = await fetch(`${BASE_URL}/${collectionName}${qp}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) break;
    const json: any = await res.json();
    if (Array.isArray(json.documents)) docs.push(...json.documents);
    pageToken = json.nextPageToken || '';
  } while (pageToken);
  return docs;
}

function daysFromNow(days: number, hour = 10): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. COMUNIDADES DEMO (4 Nodos Insulares)
// ─────────────────────────────────────────────────────────────────────────────
const DEMO_COMUNIDADES = [
  {
    id: 'demo_finca_guayadeque',
    nombre: 'Finca Guayadeque Viva',
    slug: 'demo_finca_guayadeque',
    descripcion: 'Proyecto agroecológico en barranco con bancales regenerativos, banco de semillas canarias y talleres de bioconstrucción en piedra seca.',
    tipo: 'finca',
    esPublica: true,
    requiereAprobacion: true,
    capacidad: 18,
    tags: ['Permacultura', 'Agua', 'Semillas', 'Bioconstrucción'],
    bannerUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80',
    ubicacion: { municipio: 'Agüimes', region: 'Gran Canaria', pais: 'España' },
    enabledModules: ['tablon', 'calendario', 'miembros', 'proyectos', 'tareas', 'soberania'],
    adminUids: ['demo_persona_1', OPERATOR_UID],
    createdBy: 'demo_persona_1',
    isDemo: true,
  },
  {
    id: 'demo_ecoaldea_anaga',
    nombre: 'Ecoaldea Bosque de Anaga',
    slug: 'demo_ecoaldea_anaga',
    descripcion: 'Comunidad de convivencia rural rodeada de laurisilva con gobernanza sociocrática, cocina colectiva y espacio de coliving remoto.',
    tipo: 'ecoaldea',
    esPublica: true,
    requiereAprobacion: true,
    capacidad: 24,
    tags: ['Sociocracia', 'Coliving', 'Agroecología', 'Cuidados'],
    bannerUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=400&q=80',
    ubicacion: { municipio: 'Taganana', region: 'Tenerife', pais: 'España' },
    enabledModules: ['tablon', 'calendario', 'miembros', 'proyectos', 'tareas', 'gobernanza', 'actas'],
    adminUids: ['demo_persona_2', OPERATOR_UID],
    createdBy: 'demo_persona_2',
    isDemo: true,
  },
  {
    id: 'demo_casa_timanfaya',
    nombre: 'Casa Volcánica Timanfaya',
    slug: 'demo_casa_timanfaya',
    descripcion: 'Espacio de soberanía energética, arquitectura bioclimática en picón volcánico y residencias creativas frente al Atlántico.',
    tipo: 'cohousing',
    esPublica: true,
    requiereAprobacion: false,
    capacidad: 12,
    tags: ['Energía Solar', 'Arte', 'Arquitectura', 'Autonomía'],
    bannerUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=400&q=80',
    ubicacion: { municipio: 'Tinajo', region: 'Lanzarote', pais: 'España' },
    enabledModules: ['tablon', 'calendario', 'miembros', 'proyectos', 'soberania'],
    adminUids: ['demo_persona_4', OPERATOR_UID],
    createdBy: 'demo_persona_4',
    isDemo: true,
  },
  {
    id: 'demo_taller_garajonay',
    nombre: 'Taller Nómada Garajonay',
    slug: 'demo_taller_garajonay',
    descripcion: 'Red abierta de tecnologías libres, luthería artesanal, música y encuentros itinerantes entre barrancos de La Gomera.',
    tipo: 'nomada',
    esPublica: true,
    requiereAprobacion: false,
    capacidad: 16,
    tags: ['Tecnologías Libres', 'Música', 'Oficios', 'Facilitación'],
    bannerUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=400&q=80',
    ubicacion: { municipio: 'Vallehermoso', region: 'La Gomera', pais: 'España' },
    enabledModules: ['tablon', 'calendario', 'miembros', 'tareas'],
    adminUids: ['demo_persona_5', OPERATOR_UID],
    createdBy: 'demo_persona_5',
    isDemo: true,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 2. PERSONAS MIXTAS (3 con Manual Galáctico / HD completo + 3 Exprés T-112)
// ─────────────────────────────────────────────────────────────────────────────
const DEMO_PERSONAS = [
  // ── Persona 1: Con Manual Galáctico Completo ──
  {
    userId: 'demo_persona_1',
    nombre: 'Mateo Solís',
    headline: 'Bioconstrucción y domos',
    membershipType: 'custodian' as const,
    rol: 'admin' as const,
    communityId: 'demo_finca_guayadeque',
    hasFullManual: true,
    lugar: 'Agüimes, Gran Canaria',
    fechaNacimiento: '1992-05-18',
    hora: '14:30',
    genero: 'masculino',
    photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    rol_comunidad: 'Coordino las cuadrillas de bioconstrucción y energía solar en el barranco.',
    ofrendas: ['Bioconstrucción', 'Carpintería', 'Energía solar'],
    saberes: ['Piedra seca', 'Sistemas solares', 'Permacultura'],
    necesidades: ['Facilitación S3', 'Banco de semillas'],
    tipo_hd: 'Proyector',
    autoridad_hd: 'Emocional',
    perfil_hd: '3/5',
    elemento: 'Tierra',
    puertas: [20, 34, 10, 57, 1, 8, 28, 38],
    canales: ['20-34 Carisma', '10-57 Perfeccionamiento'],
    arquetipo: 'Constructor y Guía Práctico',
    dimensiones: { escucha: 82, accion: 74, estructura: 68, cuidado: 88 },
    resumenManual: {
      secciones: {
        adn_astral: {
          narrativa: 'Sol en Tauro con Luna en Escorpio y Ascendente en Virgo. Una naturaleza perseverante y pragmática que aterriza visiones etéreas en estructuras sólidas de piedra y madera.',
        },
        anatomia_poder: {
          narrativa: 'Proyector 3/5 Emocional. Tu talento reside en observar los procesos energéticos y guiar las cuadrillas hacia la eficiencia orgánica sin quemar recursos vitales.',
        },
        espejo_tribu: {
          narrativa: 'En tribu operas como el sostén de los cimientos materiales. Tu palabra aporta orden y certidumbre cuando el caos constructivo abruma al colectivo.',
        },
        sintonia_cnv: {
          narrativa: 'Te comunicas mejor desde la invitación explícita y los acuerdos claros. Cuando sientes prisa, recuerda hacer una pausa y esperar la ola emocional.',
        },
        mantenimiento_crisis: {
          narrativa: 'Ante la sobrecarga de trabajo físico o conflictos en obra, retirarte a caminar en soledad por el barranco restaura tu centro sacral.',
        },
      },
    },
  },
  // ── Persona 2: Con Manual Galáctico Completo ──
  {
    userId: 'demo_persona_2',
    nombre: 'Elena Morales',
    headline: 'Guardiana de semillas y salud',
    membershipType: 'resident' as const,
    rol: 'admin' as const,
    communityId: 'demo_ecoaldea_anaga',
    hasFullManual: true,
    lugar: 'Taganana, Tenerife',
    fechaNacimiento: '1988-11-04',
    hora: '08:15',
    genero: 'femenino',
    photoURL: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    rol_comunidad: 'Cuido el banco de semillas locales y los botiquines de herboristería comunitaria.',
    ofrendas: ['Herboristería', 'Semillas locales', 'Cocina colectiva'],
    saberes: ['Agroecología', 'Medicina natural', 'Permacultura'],
    necesidades: ['Carpintería', 'Diseño web'],
    tipo_hd: 'Generador',
    autoridad_hd: 'Sacral',
    perfil_hd: '2/4',
    elemento: 'Agua',
    puertas: [34, 57, 29, 46, 50, 27],
    canales: ['29-46 Descubrimiento', '27-50 Preservación'],
    arquetipo: 'Guardiana y Sanadora de Ecosistemas',
    dimensiones: { escucha: 92, accion: 65, estructura: 78, cuidado: 95 },
    resumenManual: {
      secciones: {
        adn_astral: {
          narrativa: 'Sol en Escorpio con Luna en Virgo y Ascendente en Sagitario. Capacidad regeneradora profunda ligada al conocimiento de las plantas medicinales canarias.',
        },
        anatomia_poder: {
          narrativa: 'Generador 2/4 con centro Sacral definido y canal de Preservación 27-50. Tu energía vital florece cuidando la nutrición comunitaria y los ritmos de la tierra.',
        },
        espejo_tribu: {
          narrativa: 'Aportas cohesión afectiva y memoria biológica. La comunidad recurre a ti para sanar tensiones y elegir momentos de siembra y poda.',
        },
        sintonia_cnv: {
          narrativa: 'Expresas tus límites desde la corporalidad. Un no sacral honesto protege la salud del círculo.',
        },
        mantenimiento_crisis: {
          narrativa: 'El contacto con el bosque de laurisilva y el silencio vegetal limpia la fatiga acumulada en reuniones prolongadas.',
        },
      },
    },
  },
  // ── Persona 3: Perfil Exprés (Onboarding rápido T-112, sin fecha natal) ──
  {
    userId: 'demo_persona_3',
    nombre: 'Yeray Betancort',
    headline: 'Aguas, riego y sociocracia',
    membershipType: 'resident' as const,
    rol: 'miembro' as const,
    communityId: 'demo_finca_guayadeque',
    hasFullManual: false,
    lugar: 'Gran Canaria',
    genero: 'masculino',
    photoURL: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    rol_comunidad: 'Diseño sistemas de captación de niebla, riego por goteo y círculos de consentimiento.',
    ofrendas: ['Captación de agua', 'Riego eficiente', 'Gobernanza S3'],
    saberes: ['Hidrología rural', 'Tecnologías libres', 'Sociocracia'],
    necesidades: ['Bioconstrucción', 'Música en vivo'],
    elemento: 'Aire',
  },
  // ── Persona 4: Con Manual Galáctico Completo ──
  {
    userId: 'demo_persona_4',
    nombre: 'Naira Cabrera',
    headline: 'Energía solar y arquitectura',
    membershipType: 'volunteer' as const,
    rol: 'admin' as const,
    communityId: 'demo_casa_timanfaya',
    hasFullManual: true,
    lugar: 'Tinajo, Lanzarote',
    fechaNacimiento: '1991-07-12',
    hora: '11:20',
    genero: 'femenino',
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    rol_comunidad: 'Acompaño instalaciones fotovoltaicas aisladas y diseño bioclimático en tierra volcánica.',
    ofrendas: ['Energía solar', 'Arquitectura bioclimática', 'Diseño gráfico'],
    saberes: ['Fotovoltaica', 'Construcción con cal', 'Facilitación'],
    necesidades: ['Semillas resistentes', 'Red de coliving'],
    tipo_hd: 'Manifestador',
    autoridad_hd: 'Esplénica',
    perfil_hd: '5/1',
    elemento: 'Fuego',
    puertas: [20, 57, 12, 22, 21, 45],
    canales: ['12-22 Apertura', '21-45 Dinero / Síntesis'],
    arquetipo: 'Iniciadora Visionaria',
    dimensiones: { escucha: 70, accion: 94, estructura: 75, cuidado: 68 },
    resumenManual: {
      secciones: {
        adn_astral: {
          narrativa: 'Sol en Cáncer con Luna en Leo y Ascendente en Libra. Fuerza creadora que armoniza tecnología fotovoltaica con belleza estética volcánica.',
        },
        anatomia_poder: {
          narrativa: 'Manifestador 5/1 con Autoridad Esplénica. Tu impulso intuitivo abre caminos pioneros para que la comunidad alcance autonomía energética real.',
        },
        espejo_tribu: {
          narrativa: 'Abres puertas y despiertas proyectos dormidos informando a los círculos antes de ejecutar cada avance estratégico.',
        },
        sintonia_cnv: {
          narrativa: 'Recuerda avisar antes de iniciar acciones de gran escala para reducir resistencias del colectivo.',
        },
        mantenimiento_crisis: {
          narrativa: 'El viento del océano y la contemplación del malpaís volcánico despejan la sobrecarga sensorial.',
        },
      },
    },
  },
  // ── Persona 5: Perfil Exprés (Onboarding rápido T-112, sin fecha natal) ──
  {
    userId: 'demo_persona_5',
    nombre: 'Guayre Delgado',
    headline: 'Facilitación y luthería libre',
    membershipType: 'collaborator' as const,
    rol: 'admin' as const,
    communityId: 'demo_taller_garajonay',
    hasFullManual: false,
    lugar: 'La Gomera',
    genero: 'masculino',
    photoURL: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    rol_comunidad: 'Facilito círculos de escucha y construyo instrumentos con maderas recuperadas.',
    ofrendas: ['Facilitación de círculos', 'Luthería', 'Tecnologías libres'],
    saberes: ['Mediación', 'Carpintería fina', 'Música tradicional'],
    necesidades: ['Transporte interinsular', 'Permacultura'],
    elemento: 'Aire',
  },
  // ── Persona 6: Perfil Exprés (Onboarding rápido T-112, sin fecha natal) ──
  {
    userId: 'demo_persona_6',
    nombre: 'Haridian Tacoronte',
    headline: 'Diseño agroforestal y cabras',
    membershipType: 'volunteer' as const,
    rol: 'miembro' as const,
    communityId: 'demo_ecoaldea_anaga',
    hasFullManual: false,
    lugar: 'Fuerteventura',
    genero: 'femenino',
    photoURL: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    rol_comunidad: 'Apoyo el manejo holístico de ganado menor y la regeneración de gavias.',
    ofrendas: ['Pastoreo regenerativo', 'Quesería artesanal', 'Manejo de rebaños'],
    saberes: ['Quesería', 'Poda tradicional', 'Botánica de secano'],
    necesidades: ['Riego por goteo', 'Semillas locales'],
    elemento: 'Tierra',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 3. COLECCIONES OPERACIONALES POR NODO
// ─────────────────────────────────────────────────────────────────────────────
const DEMO_EVENTOS = [
  {
    id: 'demo_evt_minga_guayadeque',
    titulo: 'Minga de Stonewall & Acequias',
    descripcion: 'Jornada colectiva de restauración de bancales de piedra seca y limpieza de acequias con almuerzo comunitario.',
    tipo: 'tarea_comunal',
    inicio: daysFromNow(3, 9),
    fin: daysFromNow(3, 15),
    todoElDia: false,
    responsable_uid: 'demo_persona_1',
    participantes: ['demo_persona_1', 'demo_persona_3'],
    communityId: 'demo_finca_guayadeque',
    imageUrl: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=80',
    creadoPor: 'demo_persona_1',
    isDemo: true,
  },
  {
    id: 'demo_evt_circulo_anaga',
    titulo: 'Círculo de Sociocracia 3.0',
    descripcion: 'Taller práctico de toma de decisiones por consentimiento y diseño de roles vivos para comunidades.',
    tipo: 'reunion',
    inicio: daysFromNow(7, 17),
    fin: daysFromNow(7, 20),
    todoElDia: false,
    responsable_uid: 'demo_persona_2',
    participantes: ['demo_persona_2', 'demo_persona_6'],
    communityId: 'demo_ecoaldea_anaga',
    imageUrl: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=900&q=80',
    creadoPor: 'demo_persona_2',
    isDemo: true,
  },
  {
    id: 'demo_evt_solar_lanzarote',
    titulo: 'Montaje de Baterías de Litio Solar',
    descripcion: 'Taller abierto para instalar acumuladores solares y monitorización con microcontroladores abiertos.',
    tipo: 'taller',
    inicio: daysFromNow(12, 10),
    fin: daysFromNow(12, 16),
    todoElDia: false,
    responsable_uid: 'demo_persona_4',
    participantes: ['demo_persona_4'],
    communityId: 'demo_casa_timanfaya',
    imageUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=900&q=80',
    creadoPor: 'demo_persona_4',
    isDemo: true,
  },
  {
    id: 'demo_evt_musica_gomera',
    titulo: 'Encuentro de Tambor y Luthería',
    descripcion: 'Compartir saberes de afinación de tambor gomero, chácaras y cantos comunitarios de barranco.',
    tipo: 'celebracion',
    inicio: daysFromNow(15, 18),
    fin: daysFromNow(15, 23),
    todoElDia: false,
    responsable_uid: 'demo_persona_5',
    participantes: ['demo_persona_5'],
    communityId: 'demo_taller_garajonay',
    imageUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=900&q=80',
    creadoPor: 'demo_persona_5',
    isDemo: true,
  },
];

const DEMO_RESIDENCIAS = [
  {
    id: 'demo_res_cueva_guayadeque',
    titulo: 'Cueva Bioclimática del Risco',
    descripcion: 'Alojamiento tradicional en casa cueva con temperatura constante todo el año, escritorio y vistas al barranco.',
    tipo: 'stewardship' as const,
    duracion: '1 a 3 meses',
    nodoSlug: 'demo_finca_guayadeque',
    nodoNombre: 'Finca Guayadeque Viva',
    isla: 'Gran Canaria',
    municipio: 'Agüimes',
    plazas: 2,
    plazasOcupadas: 0,
    ofrece: ['Cueva bioclimática', 'Alimentos de bancales', 'Talleres bioconstrucción'],
    busca: ['Apoyo en huerto y mantenimiento', 'Conocimientos de permacultura'],
    requisitos: 'Participación en 2 turnos de huerto o mantenimiento semanal.',
    normas_convivencia: 'Espacio libre de ruidos después de las 22h. Cuidado del agua.',
    communityId: 'demo_finca_guayadeque',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
    anfitrion_uid: 'demo_persona_1',
    activo: true,
    isDemo: true,
  },
  {
    id: 'demo_res_laurisilva_anaga',
    titulo: 'Cabaña de Madera entre Helechos',
    descripcion: 'Espacio de retiro y coliving inmerso en el bosque con conexión de fibra óptica comunitaria.',
    tipo: 'coliving' as const,
    duracion: '2 a 8 semanas',
    nodoSlug: 'demo_ecoaldea_anaga',
    nodoNombre: 'Ecoaldea Bosque de Anaga',
    isla: 'Tenerife',
    municipio: 'Taganana',
    plazas: 1,
    plazasOcupadas: 0,
    ofrece: ['Cabaña entre helechos', 'Fibra óptica comunitaria', 'Cocina colectiva agroecológica'],
    busca: ['Colaboración en cocina comunitaria', 'Mantenimiento y compostaje'],
    requisitos: 'Apoyo en cocina colectiva y turnos de compostaje.',
    normas_convivencia: 'Comida 100% agroecológica y respeto a los animales del bosque.',
    communityId: 'demo_ecoaldea_anaga',
    imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80',
    anfitrion_uid: 'demo_persona_2',
    activo: true,
    isDemo: true,
  },
  {
    id: 'demo_res_estudio_timanfaya',
    titulo: 'Estudio Solar de Picón Volcánico',
    descripcion: 'Domo geodésico con energía 100% solar, cocina independiente y vistas a las lavas de Timanfaya.',
    tipo: 'volunteer' as const,
    duracion: '1 mes',
    nodoSlug: 'demo_casa_timanfaya',
    nodoNombre: 'Casa Volcánica Timanfaya',
    isla: 'Lanzarote',
    municipio: 'Tinajo',
    plazas: 2,
    plazasOcupadas: 1,
    ofrece: ['Domo geodésico solar', 'Espacio de cocreación y laboratorio', 'Compostera volcánica'],
    busca: ['Sistemas solares fotovoltaicos', 'Arquitectura con picón', 'Investigación en soberanía'],
    requisitos: 'Residencia orientada a artistas, programadores o investigadores de soberanía.',
    normas_convivencia: 'Separación estricta de residuos orgánicos para compostera volcánica.',
    communityId: 'demo_casa_timanfaya',
    imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    anfitrion_uid: 'demo_persona_4',
    activo: true,
    isDemo: true,
  },
];

const DEMO_POSTS = [
  {
    id: 'demo_post_1',
    communityId: 'demo_finca_guayadeque',
    autor_uid: 'demo_persona_1',
    tipo: 'oferta',
    titulo: 'Herramientas de cantería y hormigonera disponibles',
    descripcion: 'Tenemos 2 martillos de labra y una hormigonera eléctrica libres durante las próximas dos semanas.',
    categoria: 'recurso',
    estado: 'activo',
    respuestas_count: 1,
    isDemo: true,
  },
  {
    id: 'demo_post_2',
    communityId: 'demo_ecoaldea_anaga',
    autor_uid: 'demo_persona_2',
    tipo: 'necesidad',
    titulo: 'Buscamos voluntario/a para poda de frutales tradicionales',
    descripcion: 'Tenemos 15 ciruelos y perales que requieren poda de rejuvenecimiento antes de la primavera.',
    categoria: 'habilidad',
    estado: 'activo',
    respuestas_count: 2,
    isDemo: true,
  },
];

const DEMO_PROYECTOS = [
  {
    id: 'demo_proy_acequias',
    titulo: 'Rehabilitación del Tramo Alto de la Acequia',
    descripcion: 'Impermeabilización natural con mortero de cal y piedra de toba para recuperar el caudal perdido.',
    lider_uid: 'demo_persona_3',
    colaboradores_uid: ['demo_persona_1', 'demo_persona_3'],
    habilidadesNecesarias: ['Cantería', 'Topografía', 'Trabajo físico'],
    estado: 'en_marcha',
    fechaInicio: '2026-11-01',
    communityId: 'demo_finca_guayadeque',
    isDemo: true,
  },
  {
    id: 'demo_proy_semillas',
    titulo: 'Banco Comunitario de Semillas de Anaga',
    descripcion: 'Catalogación, germinación y distribución de papas antiguas y legumbres canarias tradicionales.',
    lider_uid: 'demo_persona_2',
    colaboradores_uid: ['demo_persona_2', 'demo_persona_6'],
    habilidadesNecesarias: ['Botánica', 'Archivística', 'Agroecología'],
    estado: 'en_marcha',
    fechaInicio: '2026-10-15',
    communityId: 'demo_ecoaldea_anaga',
    isDemo: true,
  },
];

const DEMO_TAREAS = [
  {
    id: 'demo_tarea_1',
    titulo: 'Limpieza del desarenador de la acequia',
    descripcion: 'Retirar sedimentos acumulados tras las lluvias de la semana pasada.',
    asignadaA: 'demo_persona_3',
    creadaPor: 'demo_persona_1',
    estado: 'en_progreso',
    communityId: 'demo_finca_guayadeque',
    prioridad: 'alta',
    isDemo: true,
  },
  {
    id: 'demo_tarea_2',
    titulo: 'Secado y envasado de semillas de tomate de vereda',
    descripcion: 'Etiquetar frascos con variedad, fecha de cosecha y porcentaje de viabilidad.',
    asignadaA: 'demo_persona_6',
    creadaPor: 'demo_persona_2',
    estado: 'pendiente',
    communityId: 'demo_ecoaldea_anaga',
    prioridad: 'media',
    isDemo: true,
  },
  {
    id: 'demo_tarea_3',
    titulo: 'Revisión de conexiones de inversor solar',
    descripcion: 'Apretar bornes y medir rendimiento pico al mediodía.',
    asignadaA: 'demo_persona_4',
    creadaPor: 'demo_persona_4',
    estado: 'completada',
    communityId: 'demo_casa_timanfaya',
    prioridad: 'normal',
    isDemo: true,
  },
];

const DEMO_PROPUESTAS = [
  {
    id: 'demo_prop_agua',
    title: 'Adquisición de Tanque Flexible de 15.000L',
    purpose: 'Asegurar la reserva de riego para el verano en bancales comunitarios sin depender de pozos externos.',
    description: 'Proponemos destinar 650€ del fondo común para comprar un depósito flexible e instalarlo en la cota alta.',
    authorId: 'demo_persona_1',
    communityId: 'demo_finca_guayadeque',
    status: 'en_objeciones',
    responsibleIds: ['demo_persona_1', 'demo_persona_3'],
    activeObjectionsCount: 1,
    totalResponsesCount: 3,
    version: 1,
    isDemo: true,
  },
  {
    id: 'demo_prop_residencia',
    title: 'Protocolo de Acogida de Artistas en Residencia',
    purpose: 'Fijar criterios sociocráticos para residencias culturales de más de un mes en la ecoaldea.',
    description: 'Borrador consensuado de aportes mínimos, talleres abiertos al pueblo y uso de zonas comunes.',
    authorId: 'demo_persona_2',
    communityId: 'demo_ecoaldea_anaga',
    status: 'acordada',
    responsibleIds: ['demo_persona_2'],
    activeObjectionsCount: 0,
    totalResponsesCount: 4,
    version: 2,
    isDemo: true,
  },
];

const DEMO_ACTAS = [
  {
    id: 'demo_acta_1',
    titulo: 'Asamblea Mensual de Noviembre — Finca Guayadeque',
    facilitador: 'Yeray Betancort',
    participantes: ['Mateo Solís', 'Yeray Betancort'],
    contexto: 'Revisión del presupuesto de otoño, avance de obras de bancales y rotación de cuadrillas.',
    decisiones: [
      'Aprobada la compra de tubería de goteo de 16mm.',
      'Yeray asume la coordinación del círculo de agua hasta febrero.',
    ],
    creadaPor: 'demo_persona_1',
    communityId: 'demo_finca_guayadeque',
    isDemo: true,
  },
];

const DEMO_SERVICIOS = [
  {
    id: 'demo_srv_1',
    providerId: 'demo_persona_1',
    title: 'Taller práctico de talla de madera y piedra seca',
    description: 'Acompañamiento individual o a grupos reducidos para dominar el uso de cinceles y niveles de agua.',
    type: 'talento',
    category: 'Oficios',
    communityId: 'demo_finca_guayadeque',
    isActive: true,
    isDemo: true,
  },
  {
    id: 'demo_srv_2',
    providerId: 'demo_persona_2',
    title: 'Kit de tinturas de plantas medicinales canarias',
    description: 'Preparados de hipérico, eucalipto y caléndula cultivados sin químicos en el macizo de Anaga.',
    type: 'recurso',
    category: 'Salud',
    communityId: 'demo_ecoaldea_anaga',
    isActive: true,
    isDemo: true,
  },
];

const DEMO_ACUERDOS = [
  {
    id: 'demo_acuerdo_1',
    servicioId: 'demo_srv_1',
    providerId: 'demo_persona_1',
    solicitanteId: 'demo_persona_2',
    communityId: 'demo_finca_guayadeque',
    status: 'en_curso',
    exchangeType: 'tiempo',
    terms: '4 horas de carpintería a cambio de 4 horas de diseño de huerto botánico.',
    isDemo: true,
  },
];

const DEMO_INVITACIONES = [
  {
    id: 'demo_inv_guayadeque',
    communityId: 'demo_finca_guayadeque',
    creadoPor: 'demo_persona_1',
    tipo: 'permanente',
    usosActuales: 4,
    activo: true,
    isDemo: true,
  },
  {
    id: 'demo_inv_anaga',
    communityId: 'demo_ecoaldea_anaga',
    creadoPor: 'demo_persona_2',
    tipo: 'permanente',
    usosActuales: 7,
    activo: true,
    isDemo: true,
  },
];

const DEMO_ANUNCIOS = [
  {
    id: 'demo_announcement_1',
    title: 'Bienvenida a la Red Viva Canarias v0.16.0',
    body: 'Estrenamos mensajería 1-a-1, centro de notificaciones en tiempo real y perfiles modulares por tarjetas. ¡Explora las sinergias entre islas!',
    type: 'feature',
    channel: 'both',
    createdBy: 'system',
    authorName: 'Equipo Kanarii',
    isDemo: true,
  },
  {
    id: 'demo_announcement_2',
    title: 'Actualización en Reglas de Gobernanza S3',
    body: 'La integración de propuestas ahora permite adjuntar notas de consentimiento y enlaces directos a las actas correspondientes.',
    type: 'update',
    channel: 'notifications',
    createdBy: 'system',
    authorName: 'Círculo de Gobernanza',
    isDemo: true,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// RUN SEED
// ─────────────────────────────────────────────────────────────────────────────
async function runSeed(token: string) {
  const now = new Date();
  console.log(`🌱 Poblando datos demo completos en ${PROJECT_ID} (${DATABASE_ID})...`);

  // 1. Comunidades
  for (const c of DEMO_COMUNIDADES) {
    await upsertDoc('comunidades', c.id, { ...c, creadoEn: now, updatedAt: now }, token);
  }
  console.log(`   ✅ ${DEMO_COMUNIDADES.length} nodos/comunidades creados.`);

  // 1.1 Membresías y permisos de admin para el operador/usuario actual en todos los nodos demo
  for (const c of DEMO_COMUNIDADES) {
    await upsertDoc(
      'community_members',
      `${c.id}_${OPERATOR_UID}`,
      {
        userId: OPERATOR_UID,
        communityId: c.id,
        nombre: 'Monzón (Admin)',
        displayName: 'Monzón (Admin)',
        email: 'romensuarezr@gmail.com',
        rol: 'admin',
        membershipType: 'custodian',
        headline: 'Custodio de Plataforma & Admin',
        antiguedad_anos: 1,
        estado: 'activo',
        isDemo: true,
        creadoEn: now,
        updatedAt: now,
      },
      token
    );
  }

  // Asegurar que el usuario operador sea admin global y pertenezca a todos los nodos
  await upsertDoc(
    'users',
    OPERATOR_UID,
    {
      role: 'admin',
      communityIds: [
        'arteara',
        'demo_finca_guayadeque',
        'demo_ecoaldea_anaga',
        'demo_casa_timanfaya',
        'demo_taller_garajonay',
      ],
      updatedAt: now,
    },
    token
  );
  console.log(`   ✅ Usuario operador (${OPERATOR_UID}) asignado como admin y custodio en los 4 nodos demo.`);

  // 2. Personas (profiles, fichas, community_members, users)
  for (const p of DEMO_PERSONAS) {
    const isFull = p.hasFullManual;
    const profilePayload: Record<string, any> = {
      userId: p.userId,
      nombre: p.nombre,
      headline: p.headline,
      communityId: p.communityId,
      photoURL: p.photoURL,
      estado: 'completo',
      isDemo: true,
      datosPersona: {
        nombre: p.nombre,
        headline: p.headline,
        fechaNacimiento: isFull ? p.fechaNacimiento : '',
        hora: isFull ? p.hora : '',
        genero: p.genero,
        lugar: p.lugar,
        rol_comunidad: p.rol_comunidad,
        saberes: p.saberes.join(', '),
        antiguedad_anos: 3,
        tension: '',
        communityId: p.communityId,
      },
      datosOnboarding: {
        nombre: p.nombre,
        headline: p.headline,
        fechaNacimiento: isFull ? p.fechaNacimiento : '',
        hora: isFull ? p.hora : '',
        genero: p.genero,
        lugar: p.lugar,
        rol_comunidad: p.rol_comunidad,
        saberes: p.saberes.join(', '),
        antiguedad_anos: 3,
        tension: '',
        communityId: p.communityId,
      },
      triada: {
        ofrendas: p.ofrendas,
        saberes: p.saberes,
        necesidades: p.necesidades,
      },
      datosBrutos: isFull
        ? {
            carta_astral_completa: {
              posiciones: [
                { planeta: 'Sol', signo_nombre: p.elemento === 'Tierra' ? 'Tauro' : p.elemento === 'Fuego' ? 'Cáncer' : 'Escorpio' },
                { planeta: 'Luna', signo_nombre: 'Virgo' },
                { planeta: 'Ascendente', signo_nombre: 'Virgo' },
                { planeta: 'Mercurio', signo_nombre: 'Tauro' },
                { planeta: 'Venus', signo_nombre: 'Piscis' },
                { planeta: 'Marte', signo_nombre: 'Capricornio' },
              ],
              modalidad_dominante: 'Fija',
              elemento_dominante: p.elemento,
            },
            diseno_humano: {
              tipo: p.tipo_hd,
              autoridad: p.autoridad_hd,
              perfil: p.perfil_hd,
              puertas_activas: p.puertas || [],
              canales: p.canales || [],
            },
          }
        : {
            carta_astral_completa: { posiciones: [], modalidad_dominante: '', elemento_dominante: p.elemento },
            diseno_humano: { puertas_activas: [] },
          },
      createdAt: now,
      updatedAt: now,
    };

    if (isFull) {
      profilePayload.perfilVisual = {
        arquetipo: p.arquetipo,
        descripcion_arquetipo: (p.resumenManual?.secciones?.adn_astral?.narrativa || '').slice(0, 150),
        dimensiones: p.dimensiones,
      };
      profilePayload.dimensiones = p.dimensiones;
      profilePayload.resumenManual = p.resumenManual;
      profilePayload.manualGenerado = Object.values(p.resumenManual?.secciones || {})
        .map((s: any) => s.narrativa)
        .join('\n\n');
    }

    await upsertDoc('users', p.userId, {
      uid: p.userId,
      displayName: p.nombre,
      email: `${p.userId}@kanarii.demo`,
      photoURL: p.photoURL,
      role: 'member',
      communityIds: [p.communityId],
      isDemo: true,
      createdAt: now,
    }, token);

    await upsertDoc('profiles', p.userId, profilePayload, token);
    await upsertDoc('fichas', p.userId, profilePayload, token);
    await upsertDoc(
      'community_members',
      `${p.communityId}_${p.userId}`,
      {
        userId: p.userId,
        communityId: p.communityId,
        nombre: p.nombre,
        displayName: p.nombre,
        photoURL: p.photoURL,
        headline: p.headline,
        rol_comunidad: p.rol_comunidad,
        membershipType: p.membershipType,
        rol: p.rol,
        tipo_hd: isFull ? p.tipo_hd : undefined,
        elemento_dominante: p.elemento,
        autoridad_hd: isFull ? p.autoridad_hd : undefined,
        antiguedad_anos: 3,
        estado: 'activo',
        isDemo: true,
        creadoEn: now,
        updatedAt: now,
      },
      token
    );
  }
  console.log(`   ✅ ${DEMO_PERSONAS.length} personas mixtas creadas (3 con Manual Galáctico + 3 Exprés).`);

  // 3. Eventos y Residencias
  for (const ev of DEMO_EVENTOS) {
    await upsertDoc('eventos', ev.id, { ...ev, creadoEn: now, updatedAt: now }, token);
  }
  console.log(`   ✅ ${DEMO_EVENTOS.length} eventos demo creados.`);

  for (const res of DEMO_RESIDENCIAS) {
    await upsertDoc('residencias', res.id, { ...res, creadoEn: now, updatedAt: now }, token);
  }
  console.log(`   ✅ ${DEMO_RESIDENCIAS.length} residencias demo creadas.`);

  // 4. Posts y Tablón
  for (const post of DEMO_POSTS) {
    await upsertDoc('posts', post.id, { ...post, creadoEn: now, actualizadoEn: now }, token);
    // Respuesta de ejemplo
    await upsertDoc(`posts/${post.id}/respuestas`, `resp_${post.id}_1`, {
      texto: '¡Gran iniciativa! Cuenta con mi apoyo para la coordinación.',
      autor_uid: 'demo_persona_3',
      creadoEn: now,
      isDemo: true,
    }, token);
  }
  console.log(`   ✅ ${DEMO_POSTS.length} posts del tablón creados con respuestas.`);

  // 5. Proyectos y Tareas
  for (const proy of DEMO_PROYECTOS) {
    await upsertDoc('proyectos', proy.id, { ...proy, creadoEn: now, updatedAt: now }, token);
  }
  for (const tarea of DEMO_TAREAS) {
    await upsertDoc('tareas', tarea.id, { ...tarea, createdAt: now, updatedAt: now }, token);
  }
  console.log(`   ✅ ${DEMO_PROYECTOS.length} proyectos y ${DEMO_TAREAS.length} tareas Kanban creados.`);

  // 6. Gobernanza: Propuestas y Actas
  for (const prop of DEMO_PROPUESTAS) {
    await upsertDoc('propuestas', prop.id, { ...prop, createdAt: now, updatedAt: now }, token);
  }
  for (const acta of DEMO_ACTAS) {
    await upsertDoc('actas', acta.id, { ...acta, fecha: now, createdAt: now, updatedAt: now }, token);
  }
  console.log(`   ✅ ${DEMO_PROPUESTAS.length} propuestas S3 y ${DEMO_ACTAS.length} actas de asamblea creadas.`);

  // 7. Servicios y Acuerdos de Trueque
  for (const srv of DEMO_SERVICIOS) {
    await upsertDoc('servicios', srv.id, { ...srv, creadoEn: now, actualizadoEn: now }, token);
  }
  for (const ac of DEMO_ACUERDOS) {
    await upsertDoc('acuerdos', ac.id, { ...ac, creadoEn: now, actualizadoEn: now }, token);
  }
  console.log(`   ✅ ${DEMO_SERVICIOS.length} servicios de soberanía y ${DEMO_ACUERDOS.length} acuerdos creados.`);

  // 8. Invitaciones y Conexiones
  for (const inv of DEMO_INVITACIONES) {
    await upsertDoc('invitaciones', inv.id, { ...inv, creadoEn: now }, token);
  }
  // Conexiones mutuas
  const connPairs = [
    { a: 'demo_persona_1', b: 'demo_persona_2', id: 'demo_persona_1_demo_persona_2' },
    { a: 'demo_persona_1', b: 'demo_persona_3', id: 'demo_persona_1_demo_persona_3' },
    { a: 'demo_persona_2', b: 'demo_persona_4', id: 'demo_persona_2_demo_persona_4' },
  ];
  for (const cp of connPairs) {
    await upsertDoc('connections', cp.id, {
      id: cp.id,
      senderId: cp.a,
      receiverId: cp.b,
      status: 'connected',
      connectedAt: now,
      createdAt: now,
      updatedAt: now,
      isDemo: true,
    }, token);
  }
  console.log(`   ✅ ${DEMO_INVITACIONES.length} invitaciones y ${connPairs.length} conexiones demo creadas.`);

  // 9. Anuncios Globales de Plataforma
  for (const an of DEMO_ANUNCIOS) {
    await upsertDoc('system_announcements', an.id, { ...an, createdAt: now }, token);
  }
  console.log(`   ✅ ${DEMO_ANUNCIOS.length} anuncios globales del sistema creados.`);

  // 10. Conversación y Mensajes Demo
  const pairId = 'demo_persona_1_demo_persona_2';
  await upsertDoc('conversations', pairId, {
    pairId,
    participants: ['demo_persona_1', 'demo_persona_2'],
    participantProfiles: {
      demo_persona_1: { displayName: 'Mateo Solís', headline: 'Bioconstrucción y domos' },
      demo_persona_2: { displayName: 'Elena Morales', headline: 'Guardiana de semillas y salud' },
    },
    lastMessage: 'Hola Elena, ¿tienen disponibilidad de semillas de millo para la finca?',
    lastMessageSenderId: 'demo_persona_1',
    unreadCount: { demo_persona_1: 0, demo_persona_2: 1 },
    createdAt: now,
    updatedAt: now,
    isDemo: true,
  }, token);

  await upsertDoc(`conversations/${pairId}/messages`, 'demo_msg_1', {
    conversationId: pairId,
    senderId: 'demo_persona_1',
    senderName: 'Mateo Solís',
    text: 'Hola Elena, ¿tienen disponibilidad de semillas de millo para la finca?',
    createdAt: now,
    isDemo: true,
  }, token);

  console.log('   ✅ Conversación y mensajes 1-a-1 demo creados.');
  console.log('🎉 Seed demo completo y operativo en todas las dimensiones.');
}

// ─────────────────────────────────────────────────────────────────────────────
// RUN CLEAN
// ─────────────────────────────────────────────────────────────────────────────
async function runClean(token: string) {
  console.log(`🧹 Limpiando datos demo de ${PROJECT_ID} (${DATABASE_ID})...`);
  const collections = [
    'comunidades',
    'profiles',
    'fichas',
    'community_members',
    'users',
    'eventos',
    'residencias',
    'posts',
    'proyectos',
    'tareas',
    'propuestas',
    'actas',
    'servicios',
    'acuerdos',
    'invitaciones',
    'connections',
    'system_announcements',
    'conversations',
  ];
  let deletedCount = 0;

  for (const col of collections) {
    try {
      const docs = await listCollectionDocs(col, token);
      for (const d of docs) {
        const docId = d.name.split('/').pop() || '';
        if (col === 'users' && docId === OPERATOR_UID) continue;
        const isDemoFlag = d.fields?.isDemo?.booleanValue === true;
        if (isDemoFlag || docId.startsWith('demo_')) {
          await deleteDocByName(d.name, token);
          deletedCount++;
        }
      }
    } catch (e) {
      // Ignorar colecciones vacías o no existentes
    }
  }

  console.log(`✅ Limpieza completada: ${deletedCount} documentos demo eliminados.`);
}

async function main() {
  const shouldClean = process.argv.includes('--clean');
  const shouldSeed = process.argv.includes('--seed') || !shouldClean;
  const token = getAccessToken();

  if (shouldClean) {
    await runClean(token);
  }
  if (shouldSeed && !process.argv.includes('--clean')) {
    await runSeed(token);
  }
}

main().catch((err) => {
  console.error('❌ Error en seed-demo:', err);
  process.exit(1);
});
