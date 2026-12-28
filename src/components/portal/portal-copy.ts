import type { Locale } from "@/data/therapies";

export interface PortalCopy {
  brandSub: string;
  backWeb: string;
  loginTitle: string;
  loginSubtitle: string;
  userLabel: string;
  userPlaceholder: string;
  passwordLabel: string;
  showPassword: string;
  hidePassword: string;
  signInBtn: string;
  signingIn: string;
  helpTitle: string;
  helpBody: string;
  expiredTitle: string;
  expiredBody: string;
  inactiveBody: string;
  renewWhatsapp: string;
  renewCall: string;
  tryOtherAccount: string;
  myExercisesDropdown: string;
  allZones: string;
  logout: string;
  daysLeft: (d: number) => string;
  permanentAccess: string;
  welcome: (name: string) => string;
  overviewSubtitle: string;
  noZonesTitle: string;
  noZonesBody: string;
  openZone: string;
  exercisesCount: (n: number) => string;
  levelsLabel: string;
  levelPrefix: string;
  allLevels: string;
  noExercisesInLevel: string;
  therapistNote: string;
  dosageLabel: string;
  instructionsLabel: string;
  viewPdf: string;
  downloadPdf: string;
  closePdf: string;
  validUntil: string;
}

const CA: PortalCopy = {
  brandSub: "Àrea Privada d'Exercicis",
  backWeb: "Tornar al web",
  loginTitle: "Accés a la teva pauta d'exercicis",
  loginSubtitle: "Introdueix el codi d'usuari (o correu) i la contrasenya facilitada per CAT Centre.",
  userLabel: "Codi d'usuari o correu electrònic",
  userPlaceholder: "ex. pacient-demo",
  passwordLabel: "Contrasenya",
  showPassword: "Mostrar",
  hidePassword: "Amagar",
  signInBtn: "Entrar al portal",
  signingIn: "Verificant...",
  helpTitle: "Com funciona l'accés?",
  helpBody: "L'accés dels pacients té una durada de 2 mesos i mostra només les zones i exercicis assignats. L'equip CAT disposa de contrasenya fixa sense caducitat.",
  expiredTitle: "El teu accés ha caducat",
  expiredBody: "El període de 2 mesos per consultar els teus exercicis ha finalitzat. Per continuar amb la recuperació, contacta amb CAT Centre i t'assignarem una nova contrasenya.",
  inactiveBody: "El teu compte està temporalment donat de baixa. Contacta amb CAT Centre per reactivar l'accés.",
  renewWhatsapp: "Demanar renovació per WhatsApp",
  renewCall: "Trucar al 972 75 70 63",
  tryOtherAccount: "Entrar amb una nova contrasenya",
  myExercisesDropdown: "Els meus exercicis",
  allZones: "Totes les zones",
  logout: "Sortir",
  daysLeft: (d) => `${d} ${d === 1 ? "dia restant" : "dies restants"}`,
  permanentAccess: "Accés permanent · Equip CAT",
  welcome: (name) => `Hola, ${name}`,
  overviewSubtitle: "Selecciona una zona corporal al desplegable superior o a les targetes per obrir la pantalla amb tots els exercicis i els seus 5 nivells.",
  noZonesTitle: "Encara no tens exercicis assignats",
  noZonesBody: "El teu fisioterapeuta encara no ha activat la teva pauta. Si creus que és un error, contacta amb el centre.",
  openZone: "Obrir zona",
  exercisesCount: (n) => `${n} ${n === 1 ? "exercici" : "exercicis"}`,
  levelsLabel: "Nivells disponibles",
  levelPrefix: "Nivell",
  allLevels: "Tots (1–5)",
  noExercisesInLevel: "No hi ha exercicis assignats en aquest nivell.",
  therapistNote: "Indicació personal del fisioterapeuta",
  dosageLabel: "Pauta / Dosi",
  instructionsLabel: "Com realitzar l'exercici",
  viewPdf: "Veure PDF explicatiu",
  downloadPdf: "Descarregar PDF",
  closePdf: "Tancar",
  validUntil: "Vàlid fins al",
};

const ES: PortalCopy = {
  brandSub: "Área Privada de Ejercicios",
  backWeb: "Volver a la web",
  loginTitle: "Acceso a tu pauta de ejercicios",
  loginSubtitle: "Introduce tu código de usuario (o correo) y la contraseña entregada por CAT Centre.",
  userLabel: "Código de usuario o correo electrónico",
  userPlaceholder: "ej. pacient-demo",
  passwordLabel: "Contraseña",
  showPassword: "Mostrar",
  hidePassword: "Ocultar",
  signInBtn: "Entrar al portal",
  signingIn: "Verificando...",
  helpTitle: "¿Cómo funciona el acceso?",
  helpBody: "El acceso de pacientes dura 2 meses y muestra únicamente tus zonas y ejercicios asignados. El equipo CAT tiene contraseña fija sin caducidad.",
  expiredTitle: "Tu acceso ha caducado",
  expiredBody: "El periodo de 2 meses ha finalizado. Para seguir con tu recuperación, contacta con CAT Centre y te daremos una nueva contraseña.",
  inactiveBody: "Tu cuenta está temporalmente dada de baja. Contacta con CAT Centre para reactivarla.",
  renewWhatsapp: "Solicitar renovación por WhatsApp",
  renewCall: "Llamar al 972 75 70 63",
  tryOtherAccount: "Entrar con una nueva contraseña",
  myExercisesDropdown: "Mis ejercicios",
  allZones: "Todas las zonas",
  logout: "Salir",
  daysLeft: (d) => `${d} ${d === 1 ? "día restante" : "días restantes"}`,
  permanentAccess: "Acceso permanente · Equipo CAT",
  welcome: (name) => `Hola, ${name}`,
  overviewSubtitle: "Selecciona una zona corporal en el desplegable superior o en las tarjetas para abrir la pantalla con todos los ejercicios y sus 5 niveles.",
  noZonesTitle: "Aún no tienes ejercicios asignados",
  noZonesBody: "Tu fisioterapeuta todavía no ha activado tu pauta. Si crees que es un error, contacta con el centro.",
  openZone: "Abrir zona",
  exercisesCount: (n) => `${n} ${n === 1 ? "ejercicio" : "ejercicios"}`,
  levelsLabel: "Niveles disponibles",
  levelPrefix: "Nivel",
  allLevels: "Todos (1–5)",
  noExercisesInLevel: "No hay ejercicios asignados en este nivel.",
  therapistNote: "Indicación personal del fisioterapeuta",
  dosageLabel: "Pauta / Dosis",
  instructionsLabel: "Cómo realizar el ejercicio",
  viewPdf: "Ver PDF explicativo",
  downloadPdf: "Descargar PDF",
  closePdf: "Cerrar",
  validUntil: "Válido hasta el",
};

const EN: PortalCopy = {
  brandSub: "Private Exercise Area",
  backWeb: "Back to website",
  loginTitle: "Access your exercise program",
  loginSubtitle: "Enter your username code (or email) and the password provided by CAT Centre.",
  userLabel: "Username code or email",
  userPlaceholder: "e.g. pacient-demo",
  passwordLabel: "Password",
  showPassword: "Show",
  hidePassword: "Hide",
  signInBtn: "Sign in",
  signingIn: "Signing in...",
  helpTitle: "How does access work?",
  helpBody: "Patient access lasts 2 months and displays only your assigned zones and exercises. CAT staff accounts have permanent access.",
  expiredTitle: "Your access has expired",
  expiredBody: "Your 2-month period has ended. Please contact CAT Centre to renew your program and receive a new password.",
  inactiveBody: "Your account is currently paused. Contact CAT Centre to reactivate it.",
  renewWhatsapp: "Renew via WhatsApp",
  renewCall: "Call 972 75 70 63",
  tryOtherAccount: "Sign in with a new password",
  myExercisesDropdown: "My exercises",
  allZones: "All zones",
  logout: "Sign out",
  daysLeft: (d) => `${d} day${d === 1 ? "" : "s"} left`,
  permanentAccess: "Permanent access · CAT Team",
  welcome: (name) => `Hello, ${name}`,
  overviewSubtitle: "Pick a body zone from the dropdown or cards below to open its full screen with all 5 progression levels.",
  noZonesTitle: "No exercises assigned yet",
  noZonesBody: "Your physiotherapist has not activated exercises for your profile yet.",
  openZone: "Open zone",
  exercisesCount: (n) => `${n} exercise${n === 1 ? "" : "s"}`,
  levelsLabel: "Available levels",
  levelPrefix: "Level",
  allLevels: "All (1–5)",
  noExercisesInLevel: "No exercises assigned at this level.",
  therapistNote: "Personal physiotherapist note",
  dosageLabel: "Dosage",
  instructionsLabel: "Instructions",
  viewPdf: "View PDF guide",
  downloadPdf: "Download PDF",
  closePdf: "Close",
  validUntil: "Valid until",
};

const FR: PortalCopy = {
  brandSub: "Espace Privé Exercices",
  backWeb: "Retour au site",
  loginTitle: "Accéder à votre programme",
  loginSubtitle: "Saisissez votre identifiant (ou e-mail) et le mot de passe remis par CAT Centre.",
  userLabel: "Identifiant ou e-mail",
  userPlaceholder: "ex. pacient-demo",
  passwordLabel: "Mot de passe",
  showPassword: "Afficher",
  hidePassword: "Masquer",
  signInBtn: "Se connecter",
  signingIn: "Connexion...",
  helpTitle: "Comment fonctionne l'accès ?",
  helpBody: "L'accès patient dure 2 mois et n'affiche que vos exercices assignés. L'équipe CAT dispose d'un accès permanent.",
  expiredTitle: "Votre accès a expiré",
  expiredBody: "La période de 2 mois est terminée. Contactez CAT Centre pour renouveler votre accès et recevoir un nouveau mot de passe.",
  inactiveBody: "Votre compte est temporairement désactivé. Contactez CAT Centre.",
  renewWhatsapp: "Renouveler via WhatsApp",
  renewCall: "Appeler 972 75 70 63",
  tryOtherAccount: "Se connecter avec un nouveau mot de passe",
  myExercisesDropdown: "Mes exercices",
  allZones: "Toutes les zones",
  logout: "Déconnexion",
  daysLeft: (d) => `${d} jour${d === 1 ? "" : "s"} restant${d === 1 ? "" : "s"}`,
  permanentAccess: "Accès permanent · Équipe CAT",
  welcome: (name) => `Bonjour, ${name}`,
  overviewSubtitle: "Choisissez une zone corporelle dans le menu ou les cartes ci-dessous pour afficher les 5 niveaux.",
  noZonesTitle: "Aucun exercice assigné pour l'instant",
  noZonesBody: "Votre kinésithérapeute n'a pas encore activé votre programme.",
  openZone: "Ouvrir la zone",
  exercisesCount: (n) => `${n} exercice${n === 1 ? "" : "s"}`,
  levelsLabel: "Niveaux disponibles",
  levelPrefix: "Niveau",
  allLevels: "Tous (1–5)",
  noExercisesInLevel: "Aucun exercice assigné dans ce niveau.",
  therapistNote: "Note personnelle du kinésithérapeute",
  dosageLabel: "Posologie",
  instructionsLabel: "Instructions",
  viewPdf: "Voir le guide PDF",
  downloadPdf: "Télécharger PDF",
  closePdf: "Fermer",
  validUntil: "Valide jusqu'au",
};

const MAP: Record<Locale, PortalCopy> = { ca: CA, es: ES, en: EN, fr: FR };
export function getPortalCopy(locale: Locale): PortalCopy {
  return MAP[locale] ?? CA;
}
