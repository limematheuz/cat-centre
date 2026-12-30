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
  // Sequential lock & notifications
  lockedLabel: string;
  lockedTitle: string;
  lockedBody: (prevTitle: string) => string;
  lockedLevelWarning: (prevLevel: number) => string;
  unlockedNext: (nextTitle: string) => string;
  allDoneToast: string;
  notificationsTitle: string;
  notificationsEmpty: string;
  langChanged: (lang: string) => string;
  painSavedToast: (score: number) => string;
  profileUpdatedToast: string;
  // Telemedicine + Health Tracker mobile widgets
  quickTrain: string;
  quickPain: string;
  quickVisits: string;
  quickPhysio: string;
  physioRole: string;
  callClinic: string;
  streakLabel: string;
  painLabel: string;
  durationLabel: string;
  statusDone: string;
  statusNext: string;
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
    lockedLabel: "Bloquejat",
    lockedTitle: "Completa abans l'exercici previ",
    lockedBody: (prevTitle) => `Has d'acabar «${prevTitle}» abans de passar a aquest entrenament.`,
    lockedLevelWarning: (prevLevel) => `Completa primer el Nivell ${prevLevel} abans d'avançar.`,
    unlockedNext: (nextTitle) => `Següent desbloquejat: ${nextTitle}`,
    allDoneToast: "Rutina d'avui completada! Molt bona feina.",
    notificationsTitle: "Notificacions",
    notificationsEmpty: "Tot al dia. No tens avisos pendents.",
    langChanged: (lang) => `Idioma canviat a ${lang}`,
    painSavedToast: (score) => `Registre de molèstia (${score}/10) enviat al teu fisioterapeuta.`,
    profileUpdatedToast: "Perfil actualitzat correctament.",
    quickTrain: "Entrenar",
    quickPain: "Dolor EVA",
    quickVisits: "Cites",
    quickPhysio: "El meu Fisio",
    physioRole: "Fisioterapeuta · CAT Centre",
    callClinic: "Trucar",
    streakLabel: "Ratxa",
    painLabel: "Dolor EVA",
    durationLabel: "Durada",
    statusDone: "Completat",
    statusNext: "En curs",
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
    lockedLabel: "Bloqueado",
    lockedTitle: "Completa antes el entrenamiento previo",
    lockedBody: (prevTitle) => `Debes completar «${prevTitle}» antes de pasar a este entrenamiento.`,
    lockedLevelWarning: (prevLevel) => `Completa primero el Nivel ${prevLevel} antes de avanzar.`,
    unlockedNext: (nextTitle) => `Siguiente desbloqueado: ${nextTitle}`,
    allDoneToast: "¡Rutina de hoy completada! Buen trabajo.",
    notificationsTitle: "Notificaciones",
    notificationsEmpty: "Todo al día. No tienes avisos pendientes.",
    langChanged: (lang) => `Idioma cambiado a ${lang}`,
    painSavedToast: (score) => `Registro de molestia (${score}/10) enviado a tu fisioterapeuta.`,
    profileUpdatedToast: "Perfil actualizado correctamente.",
    quickTrain: "Entrenar",
    quickPain: "Dolor EVA",
    quickVisits: "Citas",
    quickPhysio: "Mi Fisio",
    physioRole: "Fisioterapeuta · CAT Centre",
    callClinic: "Llamar",
    streakLabel: "Racha",
    painLabel: "Dolor EVA",
    durationLabel: "Duración",
    statusDone: "Completado",
    statusNext: "En curso",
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
    lockedLabel: "Locked",
    lockedTitle: "Complete the previous exercise first",
    lockedBody: (prevTitle) => `Finish «${prevTitle}» before moving to this workout.`,
    lockedLevelWarning: (prevLevel) => `Complete Level ${prevLevel} before moving ahead.`,
    unlockedNext: (nextTitle) => `Next unlocked: ${nextTitle}`,
    allDoneToast: "Today's routine completed! Great job.",
    notificationsTitle: "Notifications",
    notificationsEmpty: "All caught up. No pending alerts.",
    langChanged: (lang) => `Language changed to ${lang}`,
    painSavedToast: (score) => `Pain check-in (${score}/10) shared with your physiotherapist.`,
    profileUpdatedToast: "Profile updated successfully.",
    quickTrain: "Train",
    quickPain: "Pain VAS",
    quickVisits: "Visits",
    quickPhysio: "My Physio",
    physioRole: "Physiotherapist · CAT Centre",
    callClinic: "Call",
    streakLabel: "Streak",
    painLabel: "Pain VAS",
    durationLabel: "Duration",
    statusDone: "Completed",
    statusNext: "Up next",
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
    lockedLabel: "Verrouillé",
    lockedTitle: "Terminez d'abord l'exercice précédent",
    lockedBody: (prevTitle) => `Terminez «${prevTitle}» avant de passer à cet entraînement.`,
    lockedLevelWarning: (prevLevel) => `Terminez d'abord le Niveau ${prevLevel} avant d'avancer.`,
    unlockedNext: (nextTitle) => `Suivant débloqué : ${nextTitle}`,
    allDoneToast: "Routine du jour terminée ! Bravo.",
    notificationsTitle: "Notifications",
    notificationsEmpty: "Tout est à jour. Aucun avis en attente.",
    langChanged: (lang) => `Langue changée en ${lang}`,
    painSavedToast: (score) => `Suivi de gêne (${score}/10) envoyé à votre kiné.`,
    profileUpdatedToast: "Profil mis à jour avec succès.",
    quickTrain: "S'entraîner",
    quickPain: "Douleur",
    quickVisits: "RDV",
    quickPhysio: "Mon Kiné",
    physioRole: "Kinésithérapeute · CAT Centre",
    callClinic: "Appeler",
    streakLabel: "Série",
    painLabel: "Douleur",
    durationLabel: "Durée",
    statusDone: "Terminé",
    statusNext: "À faire",
  },
};
