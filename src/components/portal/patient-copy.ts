import type { Locale } from "@/data/therapies";

export interface PatientShellCopy {
  myApp: string;
  yourPhysio: string;
  consult: string;
  nextVisit: string;
  bookVisit: string;
  activity7d: string;
  todayExercises: string;
  viewByZones: string;
  startGuided: string;
  routineDone: string;
  pending: (n: number, min: number) => string;
  activeAccess: string;
  daysLeft: (n: number) => string;
  myZones: string;
  myZonesHint: string;
  doneToday: string;
  all: string;
  openVideo: string;
  exAbbr: string;
  ringToday: string;
  // Dock / account sheet
  language: string;
  profile: string;
  logout: string;
  publicWeb: string;
  moreLabel: string;
  openAccount: string;
}

export const PATIENT_COPY: Record<Locale, PatientShellCopy> = {
  ca: {
    myApp: "La meva App",
    yourPhysio: "El teu fisioterapeuta",
    consult: "Consultar",
    nextVisit: "Propera cita a la clínica",
    bookVisit: "Demanar nova visita →",
    activity7d: "Activitat 7 dies",
    todayExercises: "Exercicis d'avui",
    viewByZones: "Veure per zones →",
    startGuided: "Començar rutina guiada",
    routineDone: "Rutina completada avui!",
    pending: (n, min) => `${n} pendents · ~${min} min`,
    activeAccess: "Accés actiu",
    daysLeft: (n) => `${n} dies restants`,
    myZones: "Les meves zones assignades",
    myZonesHint: "Toca una zona del cos per obrir els seus exercicis i nivells.",
    doneToday: "Completat avui",
    all: "Tot",
    openVideo: "Obrir vídeo i passos",
    exAbbr: "ex.",
    ringToday: "avui",
    language: "Idioma",
    profile: "El meu perfil",
    logout: "Tancar sessió",
    publicWeb: "Anar al web públic",
    moreLabel: "Més",
    openAccount: "Obrir compte, idioma i menú",
  },
  es: {
    myApp: "Mi App",
    yourPhysio: "Tu fisioterapeuta",
    consult: "Consultar",
    nextVisit: "Próxima cita en clínica",
    bookVisit: "Pedir nueva visita →",
    activity7d: "Actividad 7 días",
    todayExercises: "Ejercicios de hoy",
    viewByZones: "Ver por zonas →",
    startGuided: "Empezar rutina guiada",
    routineDone: "¡Rutina completada hoy!",
    pending: (n, min) => `${n} pendientes · ~${min} min`,
    activeAccess: "Acceso activo",
    daysLeft: (n) => `${n} días restantes`,
    myZones: "Mis zonas asignadas",
    myZonesHint: "Toca una zona corporal para abrir sus ejercicios y niveles.",
    doneToday: "Completado hoy",
    all: "Todo",
    openVideo: "Abrir vídeo y pasos",
    exAbbr: "ej.",
    ringToday: "hoy",
    language: "Idioma",
    profile: "Mi perfil",
    logout: "Cerrar sesión",
    publicWeb: "Ir a la web pública",
    moreLabel: "Más",
    openAccount: "Abrir cuenta, idioma y menú",
  },
  en: {
    myApp: "My App",
    yourPhysio: "Your physiotherapist",
    consult: "Ask",
    nextVisit: "Next clinic visit",
    bookVisit: "Book a new visit →",
    activity7d: "7-day activity",
    todayExercises: "Today's exercises",
    viewByZones: "View by zones →",
    startGuided: "Start guided routine",
    routineDone: "Routine completed today!",
    pending: (n, min) => `${n} left · ~${min} min`,
    activeAccess: "Active access",
    daysLeft: (n) => `${n} days left`,
    myZones: "My assigned zones",
    myZonesHint: "Tap a body zone to open its exercises and levels.",
    doneToday: "Done today",
    all: "All",
    openVideo: "Open video & steps",
    exAbbr: "ex.",
    ringToday: "today",
    language: "Language",
    profile: "My profile",
    logout: "Sign out",
    publicWeb: "Go to public website",
    moreLabel: "More",
    openAccount: "Open account, language and menu",
  },
  fr: {
    myApp: "Mon App",
    yourPhysio: "Votre kinésithérapeute",
    consult: "Consulter",
    nextVisit: "Prochain rendez-vous",
    bookVisit: "Prendre un nouveau RDV →",
    activity7d: "Activité 7 jours",
    todayExercises: "Exercices du jour",
    viewByZones: "Voir par zones →",
    startGuided: "Démarrer la routine guidée",
    routineDone: "Routine terminée aujourd'hui !",
    pending: (n, min) => `${n} restants · ~${min} min`,
    activeAccess: "Accès actif",
    daysLeft: (n) => `${n} jours restants`,
    myZones: "Mes zones assignées",
    myZonesHint: "Touchez une zone du corps pour ouvrir ses exercices et niveaux.",
    doneToday: "Fait aujourd'hui",
    all: "Tout",
    openVideo: "Ouvrir vidéo et étapes",
    exAbbr: "ex.",
    ringToday: "auj.",
    language: "Langue",
    profile: "Mon profil",
    logout: "Déconnexion",
    publicWeb: "Aller au site public",
    moreLabel: "Plus",
    openAccount: "Ouvrir compte, langue et menu",
  },
};
