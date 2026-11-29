export type NodeModuleId =
  | 'tablon'
  | 'calendario'
  | 'miembros'
  | 'proyectos'
  | 'tareas'
  | 'gobernanza'
  | 'actas'
  | 'soberania';

export interface Comunidad {
  id: string; // Slug (ej: 'arteara')
  nombre: string;
  slug: string;
  descripcion: string;
  logoUrl?: string;
  bannerUrl?: string;
  creadoEn: any;
  manifiesto?: string;
  esPublica?: boolean;
  requiereAprobacion?: boolean;
  adminUids?: string[];
  plan?: 'free' | 'pro';
  tags?: string[];
  ubicacion?: {
    municipio: string;
    region: string;
    pais: string;
    lat?: number;
    lng?: number;
  };
  tipo?: 'finca' | 'ecoaldea' | 'cohousing' | 'urbano' | 'nomada' | 'otro';
  capacidad?: number;
  enabledModules?: string[];
}

export interface AppUser {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'admin' | 'member' | 'user';
  hasConsented?: boolean;
  hasFicha?: boolean;
  communityIds: string[];
  communityId?: string | null; // Compatibilidad: computed del primero
  hasSeenOnboarding?: boolean;
}

export interface Invitacion {
  id?: string;
  communityId: string;
  creadoPor: string;
  tipo: 'permanente' | 'caduca' | 'unico_uso';
  expiraEn?: any;
  usosMaximos?: number;
  usosActuales: number;
  activo: boolean;
  creadoEn: any;
}

export const InvitacionError = {
  INEXISTENTE: 'INVITACION_INEXISTENTE',
  INACTIVA: 'INVITACION_INACTIVA',
  CADUCADA: 'INVITACION_CADUCADA',
  AGOTADA: 'INVITACION_AGOTADA',
} as const;

export type InvitacionErrorType = typeof InvitacionError[keyof typeof InvitacionError];

export interface SolicitudAcceso {
  id?: string;
  communityId: string;
  solicitante_uid: string;
  mensaje: string;
  estado: 'pendiente' | 'aprobada' | 'rechazada';
  creadoEn: any;
  resueltoPor?: string;
  resueltoEn?: any;
  motivoRechazo?: string;
  detalleRechazo?: string;
}

export interface Evento {
  id?: string;
  titulo: string;
  descripcion: string;
  tipo: 'reunion' | 'tarea_comunal' | 'visita' | 'celebracion' | 'otro';
  inicio: any; // Timestamp
  fin: any;    // Timestamp
  todoElDia: boolean;
  responsable_uid: string;
  participantes: string[];
  communityId: string;
  vinculado_a?: { tipo: 'proyecto' | 'acta'; id: string };
  imageUrl?: string;
  creadoEn: any;
  creadoPor: string;
}

export interface Post {
  id?: string;
  tipo: 'necesidad' | 'oferta';
  titulo: string;
  descripcion: string;
  categoria: 'habilidad' | 'recurso' | 'espacio' | 'apoyo_emocional' | 'otro';
  estado: 'activo' | 'en_proceso' | 'resuelto';
  autor_uid: string;
  communityId: string;
  respuestas_count: number;
  creadoEn: any;
  actualizadoEn: any;
}

export interface Respuesta {
  id?: string;
  texto: string;
  autor_uid: string;
  creadoEn: any;
}

export type MembershipType = 'custodian' | 'resident' | 'volunteer' | 'collaborator';
export const HEADLINE_MAX_LENGTH = 45;

export interface DatosOnboarding {
  nombre: string;
  fechaNacimiento: string;
  hora: string;
  lugar: string;
  genero: string;
  saberes: string;
  headline?: string;
  rol_comunidad: string;
  antiguedad_anos: number | string;
  tension: string;
  communityId: string;
  hora_aproximada?: boolean;
  latitud?: number;
  longitud?: number;
  timezone?: string;
  rol?: "propietario" | "miembro" | "voluntario";
  fechaLlegada?: string;
  fechaSalida?: string;
  habilidadesVoluntario?: string;
  plataformaOrigen?: string;
  instagram?: string;
  linkedin?: string;
  website?: string;
  phone?: string;
  email?: string;
  telegram?: string;
}

export interface TriadaComunitaria {
  ofrendas: string[];    // Lo que doy a la comunidad
  saberes: string[];     // Conocimientos y habilidades (migrado desde saberes: string)
  necesidades: string[]; // Lo que necesito de la comunidad
}

export interface AstroPosicion {
  planeta: string;
  signo_nombre: string;
}

export interface CartaAstralCompleta {
  posiciones: AstroPosicion[];
  modalidad_dominante: string;
  elemento_dominante: string;
}

export interface DisenoHumanoCanalDetalle {
  nombre: string;
  puertas: number[];
}

export type DisenoHumanoCanal = string | DisenoHumanoCanalDetalle;

export interface DisenoHumanoDatos {
  tipo: string;
  autoridad: string;
  perfil: string;
  canales?: DisenoHumanoCanal[];
  puertas_activas?: Array<number | string>;
}

export interface FichaDatosBrutos {
  carta_astral_completa?: CartaAstralCompleta;
  diseno_humano?: DisenoHumanoDatos;
  [key: string]: any;
}

export interface FichaDatosPersona extends Omit<Partial<DatosOnboarding>, 'antiguedad_anos' | 'rol'> {
  nombre: string;
  fechaNacimiento: string;
  hora: string;
  genero: string;
  saberes: string;
  rol_comunidad: string;
  headline?: string;
  antiguedad_anos: number;
  tension: string;
  lugar: string;
  latitud?: number;
  longitud?: number;
  timezone?: string;
  rol?: string;
  fechaLlegada?: string;
  fechaSalida?: string;
  habilidadesVoluntario?: string;
  plataformaOrigen?: string;
  hora_aproximada?: boolean;
  instagram?: string;
  linkedin?: string;
  website?: string;
  phone?: string;
  email?: string;
  telegram?: string;
  [key: string]: any;
}

export interface FichaPerfilVisual {
  arquetipo?: string;
  descripcion_arquetipo?: string;
  fortalezas?: string[];
  sombras?: string[];
  aportaComunidad?: string[];
  necesitaComunidad?: string[];
  rol_sociocratico?: 'Coordinador' | 'Secretario' | 'Facilitador' | string;
  justificacion_rol?: string;
  dimensiones?: {
    escucha: number;
    accion: number;
    estructura: number;
    cuidado: number;
  };
  // Metadatos de trazabilidad i18n
  generatedAt?: any;
  model?: string;
  promptVersion?: string;
  locale?: 'es' | 'en';
}

export interface FichaConfiguracion {
  visible?: boolean;
  compartirDatosPersona?: boolean;
  compartirManual?: boolean;
  [key: string]: any;
}

export type AudienciaPrivacidad = 'comunidad' | 'administradores' | 'yo';

export interface PrivacidadContacto {
  instagram: AudienciaPrivacidad;
  linkedin: AudienciaPrivacidad;
  website: AudienciaPrivacidad;
  phone: AudienciaPrivacidad;
  email: AudienciaPrivacidad;
  telegram: AudienciaPrivacidad;
}

export const PRIVACIDAD_CONTACTO_DEFAULT: PrivacidadContacto = {
  instagram: 'comunidad',
  linkedin: 'comunidad',
  website: 'comunidad',
  phone: 'administradores',
  email: 'administradores',
  telegram: 'comunidad',
};

export interface ConfigPrivacidad {
  disenoHumano: boolean;
  arquetipo: boolean;
  kinMaya: boolean;
  manualCompleto: boolean;
  datosAstrologicos: boolean;
  instagram?: boolean;
  linkedin?: boolean;
  website?: boolean;
  phone?: boolean;
  email?: boolean;
  telegram?: boolean;
  contacto?: Partial<PrivacidadContacto>;
}

export const PRIVACIDAD_DEFAULT: ConfigPrivacidad = {
  disenoHumano: false,
  arquetipo: true,
  kinMaya: true,
  manualCompleto: false,
  datosAstrologicos: false,
  instagram: true,
  linkedin: true,
  website: true,
  phone: false,
  email: false,
  telegram: true,
  contacto: PRIVACIDAD_CONTACTO_DEFAULT,
};

export interface Ficha {
  id?: string;
  userId: string;
  datosOnboarding: DatosOnboarding;
  triada?: TriadaComunitaria;
  manualGenerado?: string;
  manualMarkdown?: string;
  fechaGeneracion?: any;
  versionesAnteriores?: any[];
  isSeedData?: boolean;
  creadoEn?: any;
  createdAt?: any;
  updatedAt?: any;
  estado?: string;
  datosBrutos?: FichaDatosBrutos;
  datosPersona?: FichaDatosPersona;
  /** @deprecated Usar perfilVisualByLocale para soporte multilingüe estructurado con fallback a legacy */
  perfilVisual?: FichaPerfilVisual;
  perfilVisualByLocale?: {
    es?: FichaPerfilVisual;
    en?: FichaPerfilVisual;
  };
  configuracion?: FichaConfiguracion;
  communityId?: string | null;
  nombre?: string;
  dimensiones?: {
    escucha: number;
    accion: number;
    estructura: number;
    cuidado: number;
  };
  versionManual?: number;
  proximaRevision?: any;
  resumenManual?: any;
  resumenManualHash?: string;
  privacidad?: ConfigPrivacidad;
}

export function getTriadaFromFicha(ficha: Ficha | null | undefined): TriadaComunitaria {
  if (!ficha) {
    return {
      ofrendas: [],
      saberes: [],
      necesidades: []
    };
  }
  if (ficha.triada) {
    return {
      ofrendas: ficha.triada.ofrendas || [],
      saberes: ficha.triada.saberes || [],
      necesidades: ficha.triada.necesidades || []
    };
  }

  // Fallback / Migración on-read para datos legacy
  const saberesLegacy = ficha.datosOnboarding?.saberes || '';
  const saberesArray = saberesLegacy
    .split(/[,\n]+/)
    .map(s => s.trim())
    .filter(Boolean);

  return {
    ofrendas: [],
    saberes: saberesArray,
    necesidades: []
  };
}

export interface CommunityMember {
  id?: string;
  userId: string;
  communityId: string | null;
  nombre: string;
  tipo_hd?: string;
  elemento_dominante?: string;
  autoridad_hd?: string;
  antiguedad_anos?: number;
  rol_comunidad?: string;
  headline?: string;
  membershipType?: MembershipType;
  /** @deprecated Usar membershipType */
  rolComunitario?: string;
  rol?: string; // RBAC: 'admin' | 'miembro' | 'visitante'
  estado?: string;
  creadoEn?: any;
  updatedAt?: any;
  // Campos de perfil visual (copiados del perfil del usuario para evitar joins)
  photoURL?: string;
  displayName?: string;
  email?: string;
  // Arquetipo de rol comunitario (Sprint 3)
  arquetipo_s3?: 'Enlazador' | 'Guardián' | 'Creador' | 'Facilitador' | 'Tejedor' | 'Representante' | string;
  unreadNotifCount?: number;
}

export interface Tarea {
  id?: string;
  titulo: string;
  descripcion?: string;
  asignadaA?: string;
  creadaPor: string;
  estado: 'pendiente' | 'en_progreso' | 'completada' | 'archivada';
  estadoPrevio?: 'pendiente' | 'en_progreso' | 'completada';
  fechaLimite?: any;
  createdAt?: any;
  updatedAt?: any;
  proyectoId?: string;
  communityId: string;
  prioridad?: 'alta' | 'media' | 'normal' | 'baja' | string;
}

export interface Acta {
  id?: string;
  titulo: string;
  fecha: any;
  facilitador: string;
  participantes: string[];
  contexto: string;
  decisiones: string[];
  tareasDerivadas?: string[];
  proximaReunion?: any;
  creadaPor: string;
  createdAt?: any;
  updatedAt?: any;
  lastEditedBy?: string;
  communityId: string;
}

export interface Proyecto {
  id?: string;
  titulo: string;
  descripcion: string;
  lider_uid: string; // uid del miembro que lo lidera
  colaboradores_uid: string[];
  solicitudes_uid?: string[]; // Para marcar solicitudes como pendientes
  habilidadesNecesarias: string[]; // tags libres
  estado: "en_marcha" | "buscando_colaboradores" | "completado" | "pausado";
  fechaInicio?: string; // YYYY-MM-DD
  fechaFin?: string;
  communityId: string;
  creadoEn?: any; // timestamp
  updatedAt?: any;
}

// --- MARKETPLACE DE SOBERANÍA ---

export interface Servicio {
  id?: string;
  providerId: string;
  title: string;
  description: string;
  type: 'talento' | 'recurso';
  category: string;
  location?: string;
  availability?: string;
  communityId: string;
  isActive: boolean;
  creadoEn: any;
  actualizadoEn: any;
}

export interface AcuerdoHistorialEntry {
  fecha: any;
  autorId: string;
  tipo: 'propuesta' | 'contraoferta' | 'aceptacion' | 'cancelacion';
  terminos: {
    exchangeType?: string;
    terms: string;
    fechaPropuesta?: Date | null;
  };
}

export interface Acuerdo {
  id?: string;
  servicioId: string;
  providerId: string;
  solicitanteId: string;
  communityId: string;
  status: 'pendiente' | 'contraoferta' | 'en_curso' | 'completada' | 'cancelada';
  exchangeType?: 'tiempo' | 'especie' | 'economico' | 'regalo';
  terms: string;
  fechaPropuesta?: Date | null;
  linkedEventId?: string | null;
  feedback?: {
    gratitud: string;
    oportunidadMejora: string;
    creadoEn: any;
  };
  historial?: AcuerdoHistorialEntry[];
  creadoEn: any;
  actualizadoEn: any;
  solicitanteLastSeenAt?: any; // Timestamp | null — para sistema leído/no leído
}

export interface Propuesta {
  id?: string;
  title: string;
  description: string;
  purpose: string;
  authorId: string;
  communityId: string;
  status: 'borrador' | 'abierta' | 'en_objeciones' | 'integrando' | 'acordada' | 'descartada';
  responsibleIds: string[];
  activeObjectionsCount: number;
  totalResponsesCount: number;
  deadline?: any;
  reviewDate?: any;
  userPositions?: Record<string, PropuestaRespuesta['type']>;
  version: number;
  integrationNote?: string;
  createdAt: any;
  updatedAt: any;
}

export interface PropuestaRespuesta {
  id?: string;
  memberId: string;
  type: 'consentimiento' | 'preocupacion' | 'duda' | 'objecion';
  content?: string;
  status?: 'pendiente' | 'aclarada' | 'integrada' | 'retirada';
  createdAt: any;
  updatedAt: any;
}

export interface PropuestaHilo {
  id?: string;
  relatedResponseId: string;
  authorId: string;
  content: string;
  createdAt: any;
  relatedMemberId?: string; // userId del emisor de la duda
  hiloType?: 'duda' | 'objecion';
}

export interface FeedbackSalida {
  id?: string;
  userId: string;
  nombreUsuario: string;
  communityId: string;
  motivo: string;
  comentario?: string;
  fecha?: any;
}

export interface PresenciaParticipante {
  uid: string;
  nombre: string;
  photoURL?: string;
  entradaEn: any;
}

export interface NotificacionKanarii {
  id: string;
  tipo: 'mencion_tablon' | 'propuesta_nueva' | 'tarea_asignada' | 'conexion_sinergia' | 'sistema' | 'mensaje_directo';
  referenciaId: string; // id del post, propuesta o tarea
  leida: boolean;
  creadaAt: any; // Timestamp de Firestore
  meta?: {
    autorNombre: string;
    excerpt: string; // Primeras palabras del elemento
    url?: string;
  };
}

export interface UserNotification {
  id: string;
  userId: string;
  senderId?: string;
  senderName?: string;
  senderPhotoURL?: string;
  type: 'connection_request' | 'connection_accepted' | 'mention' | 'task_assigned' | 'proposal_update' | 'system';
  title?: string;
  body: string;
  linkUrl?: string;
  leida: boolean;
  createdAt: any;
  meta?: Record<string, any>;
}

export interface SystemAnnouncement {
  id: string;
  title: string;
  body: string;
  type?: 'update' | 'maintenance' | 'feature' | 'info';
  channel?: 'notifications' | 'messages' | 'both';
  linkUrl?: string;
  createdAt: any;
  expiresAt?: any;
  createdBy?: string;
  authorName?: string;
  isDemo?: boolean;
}

export interface AnnouncementUserState {
  id: string; // announcementId
  isRead: boolean;
  readAt?: any;
}

export interface DirectConversation {
  id: string; // pairId (ej: 'uid1_uid2' ordenado)
  pairId: string;
  participants: [string, string];
  participantProfiles?: Record<string, {
    displayName?: string;
    photoURL?: string;
    headline?: string;
  }>;
  lastMessage?: string;
  lastMessageSenderId?: string;
  unreadCount?: Record<string, number>;
  updatedAt: any;
  createdAt?: any;
  isDemo?: boolean;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName?: string;
  senderPhotoURL?: string;
  text: string;
  createdAt: any;
  isDemo?: boolean;
}

