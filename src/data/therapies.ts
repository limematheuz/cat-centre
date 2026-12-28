export type Locale = "ca" | "es" | "en" | "fr";

export interface LocalizedText {
  ca: string;
  es: string;
  en: string;
  fr: string;
}

export interface TherapyItem {
  slug: string;
  image: string;
  title: LocalizedText;
  shortTag: LocalizedText;
  summary: LocalizedText;
  longDescription: LocalizedText;
  benefits: Record<Locale, string[]>;
  techniques: Record<Locale, string[]>;
}

export const THERAPIES: TherapyItem[] = [
  {
    slug: "fisioterapia",
    image: "/images/therapy-fisioterapia.webp",
    title: {
      ca: "Fisioteràpia",
      es: "Fisioterapia",
      en: "Physiotherapy",
      fr: "Kinésithérapie",
    },
    shortTag: {
      ca: "Rehabilitació funcional",
      es: "Rehabilitación funcional",
      en: "Functional rehab",
      fr: "Rééducation fonctionnelle",
    },
    summary: {
      ca: "Rehabilita, recupera i reeduca la normalitat del cos amb tractament manual i tecnologia.",
      es: "Rehabilita, recupera y reeduca la normalidad del cuerpo con terapia manual y tecnología.",
      en: "Rehabilitates, restores, and re-educates healthy movement through hands-on therapy.",
      fr: "Rééduque et restaure la mobilité du corps grâce à la thérapie manuelle.",
    },
    longDescription: {
      ca: "Avaluem l'origen exacte de la dolència mitjançant tests clínics específics i apliquem teràpia manual, mobilitzacions articulars, drenatge limfàtic manual (DLM), fibrolisi diacutània (ganxos), kinesiotaping, electroteràpia i mecanoteràpia.",
      es: "Evaluamos el origen exacto de la dolencia mediante tests clínicos específicos y aplicamos terapia manual, movilizaciones articulares, drenaje linfático manual (DLM), fibrólisis diacutánea (ganchos), kinesiotaping, electroterapia y mecanoterapia.",
      en: "We assess the true root of pain using targeted clinical tests, then combine manual therapy, joint mobilization, lymphatic drainage, myofascial hooks, kinesiotaping, electrotherapy, and progressive exercise.",
      fr: "Nous identifions l'origine précise de la douleur via des tests cliniques ciblés, puis associons thérapie manuelle, mobilisations articulaires, drainage lymphatique, crochets, kinesiotaping et électrothérapie.",
    },
    benefits: {
      ca: [
        "Recuperació de lesions musculars, articulars i esportives",
        "Alleujament de dolor cervical, dorsal i lumbar",
        "Millora de la mobilitat i prevenció de recaigudes",
        "Pautes d'exercicis al portal privat CAT Centre",
      ],
      es: [
        "Recuperación de lesiones musculares, articulares y deportivas",
        "Alivio del dolor cervical, dorsal y lumbar",
        "Mejora de la movilidad y prevención de recaídas",
        "Pautas de ejercicios en el portal privado CAT Centre",
      ],
      en: [
        "Recovery from muscular, joint, and sports injuries",
        "Relief for neck, mid-back, and lower-back pain",
        "Improved mobility and relapse prevention",
        "Guided exercise plans in your private patient portal",
      ],
      fr: [
        "Récupération des blessures musculaires, articulaires et sportives",
        "Soulagement des douleurs cervicales, dorsales et lombaires",
        "Gain de mobilité et prévention des récidives",
        "Programmes d'exercices sur le portail privé CAT Centre",
      ],
    },
    techniques: {
      ca: ["Massatge terapèutic", "Mobilitzacions articulars", "Drenatge limfàtic manual", "Ganxos / Fibrolisi", "Kinesiotaping", "Electroteràpia"],
      es: ["Masaje terapéutico", "Movilizaciones articulares", "Drenaje linfático manual", "Ganchos / Fibrólisis", "Kinesiotaping", "Electroterapia"],
      en: ["Therapeutic massage", "Joint mobilization", "Manual lymphatic drainage", "Myofascial hooks", "Kinesiotaping", "Electrotherapy"],
      fr: ["Massage thérapeutique", "Mobilisations articulaires", "Drainage lymphatique", "Crochets / Fibrolyse", "Kinesiotaping", "Électrothérapie"],
    },
  },
  {
    slug: "osteopatia",
    image: "/images/therapy-osteopatia.webp",
    title: {
      ca: "Osteopatia",
      es: "Osteopatía",
      en: "Osteopathy",
      fr: "Ostéopathie",
    },
    shortTag: {
      ca: "Estructural · Visceral · Cranial",
      es: "Estructural · Visceral · Craneal",
      en: "Structural · Visceral · Cranial",
      fr: "Structurelle · Viscérale · Crânienne",
    },
    summary: {
      ca: "Donem moviment allà on està restringit per activar la capacitat natural d'autocuració.",
      es: "Devolvemos movimiento donde está restringido para activar la autorregulación natural.",
      en: "Restoring movement where tissues are restricted to support the body's natural recovery.",
      fr: "Redonner du mouvement aux zones restreintes pour activer les mécanismes d'autorégulation.",
    },
    longDescription: {
      ca: "«La vida és moviment.» L'osteopatia diagnostica i tracta les restriccions de mobilitat dels teixits del cos humà. Treballem les tres branques clàssiques: osteopatia estructural, osteopatia visceral i osteopatia cranial, amb una visió global de cada persona.",
      es: "«La vida es movimiento.» La osteopatía diagnostica y trata las restricciones de movilidad de los tejidos. Trabajamos sus tres ramas clásicas: estructural, visceral y craneal, con una visión global de cada paciente.",
      en: "“Life is movement.” Osteopathy diagnoses and treats tissue mobility restrictions across all three classic branches: structural, visceral, and cranial osteopathy, treating each patient as a whole.",
      fr: "« La vie est mouvement. » L'ostéopathie traite les restrictions tissulaires à travers ses trois approches : structurelle, viscérale et crânienne.",
    },
    benefits: {
      ca: [
        "Visió global de columna, vísceres i sistema nerviós",
        "Tractament de ciàtiques, migranyes, vertígens i bloquejos",
        "Abordatge precís respectant la sensibilitat de cada pacient",
      ],
      es: [
        "Visión global de columna, vísceras y sistema nervioso",
        "Tratamiento de ciáticas, migrañas, vértigos y bloqueos",
        "Abordaje preciso respetando la sensibilidad de cada paciente",
      ],
      en: [
        "Whole-body assessment of spine, viscera, and nervous system",
        "Care for sciatica, migraines, tension dizziness, and stiffness",
        "Gentle, precise manual approach adapted to each patient",
      ],
      fr: [
        "Approche globale du rachis, des viscères et du système nerveux",
        "Prise en charge de la sciatique, migraines et blocages",
        "Techniques précises et adaptées à chaque patient",
      ],
    },
    techniques: {
      ca: ["Osteopatia estructural", "Osteopatia visceral", "Osteopatia cranial", "Diagnòstic global"],
      es: ["Osteopatía estructural", "Osteopatía visceral", "Osteopatía craneal", "Diagnóstico global"],
      en: ["Structural osteopathy", "Visceral osteopathy", "Cranial osteopathy", "Global assessment"],
      fr: ["Ostéopathie structurelle", "Ostéopathie viscérale", "Ostéopathie crânienne", "Bilan global"],
    },
  },
  {
    slug: "rpg",
    image: "/images/therapy-rpg.webp",
    title: {
      ca: "RPG · Reeducació Postural Global",
      es: "RPG · Reeducación Postural Global",
      en: "RPG · Global Postural Re-education",
      fr: "RPG · Rééducation Posturale Globale",
    },
    shortTag: {
      ca: "Cadenes musculars",
      es: "Cadenas musculares",
      en: "Muscle chains",
      fr: "Chaînes musculaires",
    },
    summary: {
      ca: "Corregeix la postura des dels peus fins al cap treballant cadenes musculars globals.",
      es: "Corrige la postura de pies a cabeza trabajando cadenas musculares globales.",
      en: "Corrects posture from head to toe by balancing complete muscle chains.",
      fr: "Corrige la posture des pieds à la tête en équilibrant les chaînes musculaires.",
    },
    longDescription: {
      ca: "Comencem amb un estudi postural detallat per detectar descompensacions i el veritable origen del dolor. A partir d'aquí dissenyem postures actives i respiració correctiva que elastifiquen la musculatura tensa i tonifiquen la feble.",
      es: "Empezamos con un estudio postural detallado para detectar descompensaciones y el origen real del dolor. Diseñamos posturas activas y respiración correctiva para elastificar lo tenso y tonificar lo débil.",
      en: "We begin with a detailed postural assessment to uncover compensations and the root cause of discomfort, then guide active postures and breathing that lengthen tight chains and strengthen weak links.",
      fr: "Un bilan postural complet permet d'identifier les compensations et d'adapter des postures actives associées à la respiration corrective.",
    },
    benefits: {
      ca: ["Correcció d'escoliosi, cifosi i hiperlordosi", "Protecció de la columna vertebral i hèrnies discals", "Millora ergonòmica duradora a casa i a la feina"],
      es: ["Corrección de escoliosis, cifosis e hiperlordosis", "Protección de la columna vertebral y hernias discales", "Mejora ergonómica duradera en casa y trabajo"],
      en: ["Support for scoliosis, kyphosis, and postural imbalances", "Spinal unloading for disc-related pain", "Long-term ergonomic improvement"],
      fr: ["Accompagnement des scolioses et déséquilibres posturaux", "Décompression vertébrale et discale", "Amélioration ergonomique durable"],
    },
    techniques: {
      ca: ["Estudi postural complet", "Postures actives RPG", "Respiració correctiva", "Alliberament miofascial"],
      es: ["Estudio postural completo", "Posturas activas RPG", "Respiración correctiva", "Liberación miofascial"],
      en: ["Full postural screening", "Active RPG postures", "Corrective breathing", "Myofascial release"],
      fr: ["Bilan postural complet", "Postures actives RPG", "Respiration corrective", "Libération myofasciale"],
    },
  },
  {
    slug: "pnie",
    image: "/images/therapy-pnie.webp",
    title: {
      ca: "PNIE · Psiconeuroimmunologia",
      es: "PNIE · Psiconeuroinmunología",
      en: "PNIE · Psychoneuroimmunology",
      fr: "PNIE · Psychoneuro-immunologie",
    },
    shortTag: {
      ca: "Salut integrativa",
      es: "Salud integrativa",
      en: "Integrative health",
      fr: "Santé intégrative",
    },
    summary: {
      ca: "Desbloqueja processos fisiològics integrant son, emocions, nutrició, moviment i estrès.",
      es: "Desbloquea procesos fisiológicos integrando sueño, emociones, nutrición, movimiento y estrés.",
      en: "Unlocks chronic imbalances by connecting sleep, emotions, nutrition, movement, and stress.",
      fr: "Rééquilibre les systèmes nerveux, digestif, immunitaire et hormonal via le mode de vie.",
    },
    longDescription: {
      ca: "La PNIE relaciona els sistemes nerviós, immunitari, digestiu i hormonal. Abordem 5 pilars fonamentals: descans nocturn, gestió emocional, alimentació real, moviment conscient i gestió del dolor crònic.",
      es: "La PNIE conecta los sistemas nervioso, inmunitario, digestivo y hormonal. Trabajamos 5 pilares: sueño, gestión emocional, alimentación real, movimiento y dolor crónico.",
      en: "PNIE connects the nervous, immune, digestive, and endocrine systems through five core pillars: sleep, emotional regulation, nutrition, movement, and chronic pain management.",
      fr: "La PNIE relie le système nerveux, immunitaire, digestif et hormonal autour de 5 piliers : sommeil, émotions, alimentation, mouvement et douleur.",
    },
    benefits: {
      ca: ["Estrès, insomni, ansietat i fatiga persistent", "Inflamació digestiva, acidesa i restrenyiment", "Teràpia coadjuvant compatible amb tractaments mèdics"],
      es: ["Estrés, insomnio, ansiedad y fatiga persistente", "Inflamación digestiva, acidez y estreñimiento", "Terapia coadyuvante compatible con tratamientos médicos"],
      en: ["Support for stress, insomnia, and persistent fatigue", "Digestive balance and systemic inflammation relief", "Complementary approach alongside medical care"],
      fr: ["Gestion du stress, sommeil et fatigue chronique", "Confort digestif et réduction de l'inflammation", "Approche complémentaire à la médecine conventionnelle"],
    },
    techniques: {
      ca: ["Avaluació integrativa", "Reeducació nutricional", "Higiene del son", "Regulació de l'estrès"],
      es: ["Evaluación integrativa", "Reeducación nutricional", "Higiene del sueño", "Regulación del estrés"],
      en: ["Integrative evaluation", "Nutritional guidance", "Sleep hygiene", "Stress regulation"],
      fr: ["Évaluation intégrative", "Conseil nutritionnel", "Hygiène du sommeil", "Gestion du stress"],
    },
  },
  {
    slug: "entrenador-personal",
    image: "/images/therapy-entrenador-personal.webp",
    title: {
      ca: "Entrenador Personal",
      es: "Entrenador Personal",
      en: "Personal Trainer",
      fr: "Coach Personnel",
    },
    shortTag: {
      ca: "Força i readaptació",
      es: "Fuerza y readaptación",
      en: "Strength & conditioning",
      fr: "Force et réathlétisation",
    },
    summary: {
      ca: "Programació individualitzada de força, equilibri, resistència i recuperació funcional.",
      es: "Programación individualizada de fuerza, equilibrio, resistencia y readaptación funcional.",
      en: "Personalized strength, balance, endurance, and functional return-to-activity plans.",
      fr: "Programmation sur mesure de force, équilibre, endurance et réathlétisation.",
    },
    longDescription: {
      ca: "Treballem de forma funcional adaptada al teu estat físic i objectius: millorar la força, recuperar seguretat després d'una lesió, optimitzar el rendiment esportiu o guanyar energia en el dia a dia.",
      es: "Trabajamos de forma funcional adaptada a tu estado físico y objetivos: ganar fuerza, volver seguro tras una lesión, mejorar rendimiento o tener más energía diaria.",
      en: "Functional coaching tailored to your body and goals: building resilient strength, safely returning after injury, and improving daily vitality.",
      fr: "Un entraînement fonctionnel adapté à vos objectifs : renforcement, reprise sécurisée après blessure et performance durable.",
    },
    benefits: {
      ca: ["Planificació 100 % individualitzada", "Readaptació coordinada amb fisioteràpia", "Millora de força, flexibilitat, coordinació i resistència"],
      es: ["Planificación 100 % individualizada", "Readaptación coordinada con fisioterapia", "Mejora de fuerza, flexibilidad, coordinación y resistencia"],
      en: ["100% individualized programming", "Seamless coordination with physiotherapy", "Improved strength, mobility, and endurance"],
      fr: ["Suivi 100 % personnalisé", "Coordination directe avec la kinésithérapie", "Développement de la force et de la mobilité"],
    },
    techniques: {
      ca: ["Entrenament funcional", "Força progressiva", "Estabilitat i equilibri", "Seguiment online"],
      es: ["Entrenamiento funcional", "Fuerza progresiva", "Estabilidad y equilibrio", "Seguimiento online"],
      en: ["Functional training", "Progressive strength", "Balance & stability", "Digital follow-up"],
      fr: ["Entraînement fonctionnel", "Force progressive", "Équilibre et stabilité", "Suivi digital"],
    },
  },
  {
    slug: "podologia",
    image: "/images/therapy-podologia.webp",
    title: {
      ca: "Podologia",
      es: "Podología",
      en: "Podiatry",
      fr: "Podologie",
    },
    shortTag: {
      ca: "Salut del peu",
      es: "Salud del pie",
      en: "Foot health",
      fr: "Santé du pied",
    },
    summary: {
      ca: "La salut sempre comença pels peus: prevenció, biomecànica esportiva i cura geriàtrica.",
      es: "La salud empieza por los pies: prevención, biomecánica deportiva y cuidado geriátrico.",
      en: "Health starts from the ground up: prevention, sports biomechanics, and senior foot care.",
      fr: "La santé commence par les pieds : prévention, biomécanique sportive et soins gériatriques.",
    },
    longDescription: {
      ca: "Cuidem la salut i la biomecànica dels peus en totes les etapes de la vida: estudi de la petjada, prevenció de lesions esportives i atenció podològica geriàtrica coordinada amb la postura global.",
      es: "Cuidamos la salud y biomecánica de los pies en todas las etapas: estudio de la pisada, podología deportiva y atención geriátrica coordinada con la postura global.",
      en: "We care for foot health and gait mechanics at every stage of life: biomechanical assessment, sports podiatry, and geriatric foot care.",
      fr: "Prise en charge complète de la santé et de la biomécanique du pied : bilan d'appui, podologie du sport et soins gériatriques.",
    },
    benefits: {
      ca: ["Prevenció de fascitis, sobrecàrregues i esquinços", "Estudi coordinat amb genoll, maluc i columna", "Cura professional per a esportistes i gent gran"],
      es: ["Prevención de fascitis, sobrecargas y esguinces", "Estudio coordinado con rodilla, cadera y columna", "Cuidado profesional para deportistas y mayores"],
      en: ["Prevention of plantar fasciitis and running overload", "Coordinated view with knee, hip, and spine", "Dedicated sports and senior care"],
      fr: ["Prévention de la fasciite plantaire et surcharges", "Approche reliée aux genoux, hanches et dos", "Soins sportifs et seniors"],
    },
    techniques: {
      ca: ["Estudi de la petjada", "Podologia esportiva", "Podologia geriàtrica", "Quiropòdia"],
      es: ["Estudio de la pisada", "Podología deportiva", "Podología geriátrica", "Quiropodia"],
      en: ["Gait analysis", "Sports podiatry", "Geriatric care", "Clinical foot care"],
      fr: ["Analyse de la marche", "Podologie sportive", "Soins gériatriques", "Pédicurie clinique"],
    },
  },
  {
    slug: "acupuntura",
    image: "/images/therapy-acupuntura.webp",
    title: {
      ca: "Acupuntura",
      es: "Acupuntura",
      en: "Acupuncture",
      fr: "Acupuncture",
    },
    shortTag: {
      ca: "Medicina Tradicional Xinesa",
      es: "Medicina Tradicional China",
      en: "Traditional Chinese Medicine",
      fr: "Médecine Traditionnelle Chinoise",
    },
    summary: {
      ca: "Medicina preventiva holística que equilibra l'organisme a través dels meridians.",
      es: "Medicina preventiva holística que equilibra el organismo mediante los meridianos.",
      en: "Holistic preventive care restoring energetic and physical balance through meridians.",
      fr: "Approche préventive holistique équilibrant l'organisme via les méridiens.",
    },
    longDescription: {
      ca: "L'acupuntura forma part de la Medicina Tradicional Xinesa. Mitjançant agulles estèrils molt fines sobre punts específics dels meridians, ajuda a regular el dolor, el descans, la tensió muscular i l'equilibri general.",
      es: "La acupuntura forma parte de la Medicina Tradicional China. Mediante agujas estériles muy finas en puntos de meridianos, ayuda a regular dolor, descanso y equilibrio global.",
      en: "Rooted in Traditional Chinese Medicine, acupuncture uses ultra-fine sterile needles along meridian points to modulate pain, ease tension, and restore calm balance.",
      fr: "Issue de la médecine traditionnelle chinoise, l'acupuncture utilise de fines aiguilles stériles pour apaiser la douleur et restaurer l'équilibre global.",
    },
    benefits: {
      ca: ["Complement natural contra el dolor agut i crònic", "Regulació de l'estrès i la qualitat del son", "Integració amb fisioteràpia i osteopatia"],
      es: ["Complemento natural contra el dolor agudo y crónico", "Regulación del estrés y la calidad del sueño", "Integración con fisioterapia y osteopatía"],
      en: ["Natural complement for acute and chronic pain", "Supports stress relief and restful sleep", "Integrated seamlessly with physiotherapy"],
      fr: ["Complément naturel face aux douleurs aiguës ou chroniques", "Aide à réduire le stress et améliorer le sommeil", "Complémentaire à la kinésithérapie"],
    },
    techniques: {
      ca: ["Acupuntura clàssica", "Equilibri Yin-Yang", "Tractament de meridians", "Prevenció holística"],
      es: ["Acupuntura clásica", "Equilibrio Yin-Yang", "Tratamiento de meridianos", "Prevención holística"],
      en: ["Classical acupuncture", "Yin-Yang balance", "Meridian therapy", "Preventive care"],
      fr: ["Acupuncture classique", "Équilibre Yin-Yang", "Travail des méridiens", "Prévention holistique"],
    },
  },
  {
    slug: "hipopressius",
    image: "/images/therapy-hipopressius.webp",
    title: {
      ca: "Hipopressius",
      es: "Hipopresivos",
      en: "Hypopressive Exercises",
      fr: "Abdominaux Hypopressifs",
    },
    shortTag: {
      ca: "Sòl pelvià i respiració",
      es: "Suelo pélvico y respiración",
      en: "Pelvic floor & breath",
      fr: "Périnée et respiration",
    },
    summary: {
      ca: "Reforça la faixa abdominal, protegeix la lumbar i rehabilita el sòl pelvià amb respiració.",
      es: "Refuerza la faja abdominal, protege la lumbar y rehabilita el suelo pélvico.",
      en: "Strengthens the deep core, protects the lower back, and restores pelvic floor tone.",
      fr: "Renforce la sangle abdominale profonde, protège les lombaires et rééduque le périnée.",
    },
    longDescription: {
      ca: "Mitjançant postures precises i obertura costal en apnea respiratòria controlada, generem una pressió negativa abdominal que tonifica la faixa profunda i el sòl pelvià sense sobrecarregar la columna.",
      es: "Mediante posturas precisas y apertura costal en apnea controlada, generamos una presión negativa abdominal que tonifica faja profunda y suelo pélvico sin sobrecargar la columna.",
      en: "Using precise postural alignment and rib-cage expansion during guided breathing, hypopressive work tones the deep core and pelvic floor without downward pressure.",
      fr: "Grâce à la posture et à l'ouverture costale contrôlée, les hypopressifs tonifient le transverse et le périnée sans pression néfaste.",
    },
    benefits: {
      ca: ["Recuperació postpart i rehabilitació de sòl pelvià", "Estabilitat lumbar i millora de la capacitat respiratòria", "Reducció del perímetre abdominal i higiene postural"],
      es: ["Recuperación posparto y rehabilitación del suelo pélvico", "Estabilidad lumbar y mejora respiratoria", "Reducción del perímetro abdominal e higiene postural"],
      en: ["Postpartum and pelvic floor recovery", "Lumbar stability and breathing capacity", "Improved deep core tone and posture"],
      fr: ["Récupération post-partum et périnée", "Stabilité lombaire et souffle amélioré", "Tonus profond et posture redressée"],
    },
    techniques: {
      ca: ["Control postural", "Apnea respiratòria guiada", "Obertura costal", "Rehabilitació pelviana"],
      es: ["Control postural", "Apnea respiratoria guiada", "Apertura costal", "Rehabilitación pélvica"],
      en: ["Postural alignment", "Guided breathing apnea", "Rib expansion", "Pelvic rehab"],
      fr: ["Alignement postural", "Apnée respiratoire guidée", "Ouverture costale", "Rééducation périnéale"],
    },
  },
  {
    slug: "homeopatia",
    image: "/images/therapy-homeopatia.webp",
    title: {
      ca: "Homeopatia",
      es: "Homeopatía",
      en: "Homeopathy",
      fr: "Homéopathie",
    },
    shortTag: {
      ca: "Equilibri natural",
      es: "Equilibrio natural",
      en: "Natural balance",
      fr: "Équilibre naturel",
    },
    summary: {
      ca: "Escolta el que expressa el teu cos i estimula les defenses naturals de l'organisme.",
      es: "Escucha lo que expresa tu cuerpo y estimula los mecanismos naturales de defensa.",
      en: "Gentle support aimed at listening to body signals and encouraging natural balance.",
      fr: "Une écoute individualisée pour soutenir les mécanismes naturels d'équilibre.",
    },
    longDescription: {
      ca: "«El cos et parla; si ignores el seu murmuri, es posarà a cridar.» Treballem de forma personalitzada per acompanyar el sistema immunitari i ajudar cada persona a recuperar el seu equilibri natural.",
      es: "«El cuerpo te habla; si ignoras su murmullo, se pondrá a gritar.» Acompañamos de manera personalizada el equilibrio natural y la respuesta de cada organismo.",
      en: "Our homeopathic approach provides individualized consultations focused on supporting resilience and natural equilibrium alongside healthy habits.",
      fr: "Consultations individualisées orientées vers l'écoute des signaux corporels et l'équilibre global.",
    },
    benefits: {
      ca: ["Atenció individualitzada i propera", "Respectuosa amb altres tractaments terapèutics", "Acompanyament preventiu i d'equilibri global"],
      es: ["Atención individualizada y cercana", "Respetuosa con otros tratamientos terapéuticos", "Acompañamiento preventivo y de equilibrio global"],
      en: ["Individualized, attentive consultation", "Gentle complement alongside ongoing care", "Preventive wellness orientation"],
      fr: ["Consultation personnalisée et bienveillante", "Compatible avec les suivis thérapeutiques", "Orientation préventive globale"],
    },
    techniques: {
      ca: ["Entrevista clínica individual", "Suport immunitari", "Seguiment continuat"],
      es: ["Entrevista clínica individual", "Soporte inmunitario", "Seguimiento continuado"],
      en: ["Individual consultation", "Wellness support", "Ongoing follow-up"],
      fr: ["Entretien individuel", "Soutien immunitaire", "Suivi régulier"],
    },
  },
];

export function getTherapyBySlug(slug: string): TherapyItem | undefined {
  return THERAPIES.find((t) => t.slug === slug);
}
