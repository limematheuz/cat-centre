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
  seoHeading: LocalizedText;
  shortTag: LocalizedText;
  summary: LocalizedText;
  longDescription: LocalizedText;
  specialist?: {
    name: string;
    credential: LocalizedText;
    image?: string;
  };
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
    seoHeading: {
      ca: "Fisioteràpia a Torroella de Montgrí",
      es: "Fisioterapia en Torroella de Montgrí",
      en: "Physiotherapy in Torroella de Montgrí",
      fr: "Kinésithérapie à Torroella de Montgrí",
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
      ca: "Avaluem l'origen exacte de la dolència mitjançant tests clínics específics i apliquem mobilitzacions articulars, massatge muscular, drenatge limfàtic manual (DLM), fibrol·lisi diacutània (ganxos), diatèrmia Winback, kinesiotaping, electroteràpia, mecanoteràpia i estiraments personalitzats.",
      es: "Evaluamos el origen exacto de la dolencia mediante tests clínicos específicos y aplicamos movilizaciones articulares, masaje muscular, drenaje linfático manual (DLM), fibrólisis diacutánea (ganchos), diatermia Winback, kinesiotaping, electroterapia, mecanoterapia y estiramientos personalizados.",
      en: "We assess the true root of pain using targeted clinical tests, then combine joint mobilization, therapeutic massage, manual lymphatic drainage, myofascial hooks, Winback diathermy, kinesiotaping, electrotherapy, and mechanotherapy.",
      fr: "Nous identifions l'origine précise de la douleur via des tests cliniques ciblés, puis associons mobilisations articulaires, massage thérapeutique, drainage lymphatique, crochets, diathermie Winback, kinesiotaping et électrothérapie.",
    },
    specialist: {
      name: "Albert Carol",
      credential: {
        ca: "Diplomat en Fisioteràpia (UVic) · Diatèrmia Winback, ATM i Fisioteràpia esportiva",
        es: "Diplomado en Fisioterapia (UVic) · Diatermia Winback, ATM y Fisioterapia deportiva",
        en: "BSc Physiotherapy (UVic) · Winback Diathermy, TMJ & Sports Rehab",
        fr: "Diplômé en Kinésithérapie (UVic) · Diathermie Winback, ATM & Sport",
      },
      image: "/images/team-albert.webp",
    },
    benefits: {
      ca: [
        "Recuperació de lesions musculars, articulars i esportives",
        "Alleujament de dolor cervical, dorsal, lumbar i disfuncions ATM",
        "Millora de la mobilitat i prevenció de recaigudes",
        "Pautes d'exercicis al portal privat CAT Centre",
      ],
      es: [
        "Recuperación de lesiones musculares, articulares y deportivas",
        "Alivio del dolor cervical, dorsal, lumbar y disfunciones ATM",
        "Mejora de la movilidad y prevención de recaídas",
        "Pautas de ejercicios en el portal privado CAT Centre",
      ],
      en: [
        "Recovery from muscular, joint, and sports injuries",
        "Relief for neck, mid-back, lower-back, and TMJ pain",
        "Improved mobility and relapse prevention",
        "Guided exercise plans in your private patient portal",
      ],
      fr: [
        "Récupération des blessures musculaires, articulaires et sportives",
        "Soulagement des douleurs cervicales, dorsales, lombaires et ATM",
        "Gain de mobilité et prévention des récidives",
        "Programmes d'exercices sur le portail privé CAT Centre",
      ],
    },
    techniques: {
      ca: ["Mobilitzacions articulars", "Massatge muscular", "DLM (Drenatge Limfàtic Manual)", "Fibrol·lisi diacutània (Ganxos)", "Diatèrmia Winback", "Kinesiotaping", "Electroteràpia i mecanoteràpia"],
      es: ["Movilizaciones articulares", "Masaje muscular", "DLM (Drenaje Linfático Manual)", "Fibrólisis diacutánea (Ganchos)", "Diatermia Winback", "Kinesiotaping", "Electroterapia y mecanoterapia"],
      en: ["Joint mobilization", "Therapeutic massage", "Manual lymphatic drainage", "Myofascial hooks", "Winback diathermy", "Kinesiotaping", "Electrotherapy & mechanotherapy"],
      fr: ["Mobilisations articulaires", "Massage musculaire", "Drainage lymphatique (DLM)", "Crochets / Fibrolyse", "Diathermie Winback", "Kinesiotaping", "Électrothérapie & mécanothérapie"],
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
    seoHeading: {
      ca: "Osteopatia i Osteopatia Miofascial a Torroella de Montgrí",
      es: "Osteopatía y Osteopatía Miofascial en Torroella de Montgrí",
      en: "Osteopathy & Myofascial Osteopathy in Torroella de Montgrí",
      fr: "Ostéopathie et Ostéopathie Myofasciale à Torroella de Montgrí",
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
      ca: "«La vida és moviment.» L'osteopatia diagnostica i tracta les restriccions de mobilitat dels teixits del cos humà. Treballem l'osteopatia estructural, visceral, cranial i fluídica, així com l'osteopatia miofascial (sense cruiximents), amb una visió global de cada persona.",
      es: "«La vida es movimiento.» La osteopatía diagnostica y trata las restricciones de movilidad de los tejidos. Trabajamos osteopatía estructural, visceral, craneal y fluídica, así como osteopatía miofascial (sin crujimientos), con visión global de cada paciente.",
      en: "“Life is movement.” Osteopathy diagnoses and treats tissue mobility restrictions across structural, visceral, cranial, fluidic, and gentle myofascial osteopathy (no cracking), treating each patient as a whole.",
      fr: "« La vie est mouvement. » L'ostéopathie traite les restrictions tissulaires à travers les approches structurelle, viscérale, crânienne, fluidique et myofasciale douce (sans craquements).",
    },
    specialist: {
      name: "Pere Pallejà · Frederic Alegret Nadal",
      credential: {
        ca: "Director CAT (Pere Pallejà) i Màster Osteopatia Canadian Academy (Frederic Alegret)",
        es: "Director CAT (Pere Pallejà) y Máster Osteopatía Canadian Academy (Frederic Alegret)",
        en: "CAT Director (Pere Pallejà) & MSc Osteopathy Canadian Academy (Frederic Alegret)",
        fr: "Directeur CAT (Pere Pallejà) & Master Ostéopathie Canadian Academy (Frederic Alegret)",
      },
      image: "/images/team-pere.webp",
    },
    benefits: {
      ca: [
        "Visió global de columna, vísceres i sistema nerviós",
        "Tractament de ciàtiques, migranyes, vertígens i bloquejos",
        "Opció d'osteopatia miofascial suau sense cruiximents",
      ],
      es: [
        "Visión global de columna, vísceras y sistema nervioso",
        "Tratamiento de ciáticas, migrañas, vértigos y bloqueos",
        "Opción de osteopatía miofascial suave sin crujimientos",
      ],
      en: [
        "Whole-body assessment of spine, viscera, and nervous system",
        "Care for sciatica, migraines, tension dizziness, and stiffness",
        "Gentle myofascial osteopathy option without cracking",
      ],
      fr: [
        "Approche globale du rachis, des viscères et du système nerveux",
        "Prise en charge de la sciatique, migraines et blocages",
        "Option d'ostéopathie myofasciale douce sans craquements",
      ],
    },
    techniques: {
      ca: ["Osteopatia estructural", "Osteopatia visceral", "Osteopatia cranial", "Osteopatia fluídica", "Osteopatia miofascial (sense cruiximents)"],
      es: ["Osteopatía estructural", "Osteopatía visceral", "Osteopatía craneal", "Osteopatía fluídica", "Osteopatía miofascial (sin crujimientos)"],
      en: ["Structural osteopathy", "Visceral osteopathy", "Cranial osteopathy", "Fluidic osteopathy", "Myofascial osteopathy (gentle)"],
      fr: ["Ostéopathie structurelle", "Ostéopathie viscérale", "Ostéopathie crânienne", "Ostéopathie fluidique", "Ostéopathie myofasciale douce"],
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
    seoHeading: {
      ca: "RPG · Reeducació Postural Global a Torroella de Montgrí",
      es: "RPG · Reeducación Postural Global en Torroella de Montgrí",
      en: "Global Postural Re-education (RPG) in Torroella de Montgrí",
      fr: "Rééducation Posturale Globale (RPG) à Torroella de Montgrí",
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
      ca: "Comencem amb un estudi postural detallat per detectar descompensacions i el veritable origen del dolor. A partir d'aquí apliquem Reeducació Postural Ph. Souchard, Cadenes fisiològiques Mètode Busquet, Stretching Global Actiu i respiració correctiva.",
      es: "Empezamos con un estudio postural detallado para detectar descompensaciones y el origen real del dolor. Aplicamos Reeducación Postural Ph. Souchard, Cadenas fisiológicas Método Busquet, Stretching Global Activo y respiración correctiva.",
      en: "We begin with a detailed postural assessment to uncover compensations and the root cause of discomfort, applying Ph. Souchard RPG, Busquet physiological chains, Global Active Stretching, and corrective breathing.",
      fr: "Un bilan postural complet permet d'identifier les compensations et d'appliquer la RPG Ph. Souchard, la méthode Busquet, le Stretching Global Actif et la respiration corrective.",
    },
    specialist: {
      name: "Patrícia Besem",
      credential: {
        ca: "Col·legiada núm. 2469 · Mètode Busquet i RPG Ph. Souchard",
        es: "Colegiada núm. 2469 · Método Busquet y RPG Ph. Souchard",
        en: "Licensed Physio #2469 · Busquet Method & Ph. Souchard RPG",
        fr: "Kinésithérapeute #2469 · Méthode Busquet & RPG Ph. Souchard",
      },
      image: "/images/team-patricia.webp",
    },
    benefits: {
      ca: ["Correcció d'escoliosi, cifosi i hiperlordosi", "Protecció de la columna vertebral i hèrnies discals", "Millora ergonòmica duradora a casa i a la feina"],
      es: ["Corrección de escoliosis, cifosis e hiperlordosis", "Protección de la columna vertebral y hernias discales", "Mejora ergonómica duradera en casa y trabajo"],
      en: ["Support for scoliosis, kyphosis, and postural imbalances", "Spinal unloading for disc-related pain", "Long-term ergonomic improvement"],
      fr: ["Accompagnement des scolioses et déséquilibres posturaux", "Décompression vertébrale et discale", "Amélioration ergonomique durable"],
    },
    techniques: {
      ca: ["Reeducació Postural Ph. Souchard", "Cadenes fisiològiques Mètode Busquet", "Stretching Global Actiu", "Respiració i consciència corporal"],
      es: ["Reeducación Postural Ph. Souchard", "Cadenas fisiológicas Método Busquet", "Stretching Global Activo", "Respiración y conciencia corporal"],
      en: ["Ph. Souchard Postural Re-education", "Busquet physiological chains", "Global Active Stretching", "Breathing & body awareness"],
      fr: ["RPG Ph. Souchard", "Chaînes physiologiques Méthode Busquet", "Stretching Global Actif", "Respiration & conscience corporelle"],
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
    seoHeading: {
      ca: "PNIE · Psiconeuroimmunologia a Torroella de Montgrí",
      es: "Psiconeuroinmunología (PNIE) en Torroella de Montgrí",
      en: "Psychoneuroimmunology (PNIE) in Torroella de Montgrí",
      fr: "Psychoneuro-immunologie (PNIE) à Torroella de Montgrí",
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
      ca: "La PNIE relaciona els sistemes nerviós, immunitari, digestiu i hormonal. Abordem desequilibris digestius, metabòlics, estrès i dolor crònic amb una proposta d'estil de vida saludable.",
      es: "La PNIE conecta los sistemas nervioso, inmunitario, digestivo y hormonal. Abordamos desequilibrios digestivos, metabólicos, estrés y dolor crónico con una propuesta de estilo de vida saludable.",
      en: "PNIE connects the nervous, immune, digestive, and endocrine systems, addressing digestive, metabolic, stress, and chronic pain imbalances through healthy lifestyle strategies.",
      fr: "La PNIE relie le système nerveux, immunitaire, digestif et hormonal face aux troubles digestifs, métaboliques, au stress et aux douleurs chroniques.",
    },
    specialist: {
      name: "Yolanda",
      credential: {
        ca: "Llicenciada en Farmàcia (UB) · Postgrau en PNIE (Regenera)",
        es: "Licenciada en Farmacia (UB) · Postgrado en PNIE (Regenera)",
        en: "BSc Pharmacy (UB) · Postgraduate in PNIE (Regenera)",
        fr: "Diplômée en Pharmacie (UB) · Postgrade en PNIE (Regenera)",
      },
    },
    benefits: {
      ca: ["Estrès, insomni, ansietat i fatiga persistent", "Inflamació digestiva, disbiosi i alteracions metabòliques", "Teràpia coadjuvant compatible amb tractaments mèdics"],
      es: ["Estrés, insomnio, ansiedad y fatiga persistente", "Inflamación digestiva, disbiosis y alteraciones metabólicas", "Terapia coadyuvante compatible con tratamientos médicos"],
      en: ["Support for stress, insomnia, and persistent fatigue", "Digestive balance, dysbiosis, and metabolic support", "Complementary approach alongside medical care"],
      fr: ["Gestion du stress, sommeil et fatigue chronique", "Confort digestif, dysbiose et équilibre métabolique", "Approche complémentaire à la médecine conventionnelle"],
    },
    techniques: {
      ca: ["Avaluació integrativa", "Salut digestiva i microbiota", "Estil de vida i nutrició", "Naturopatia i equilibració"],
      es: ["Evaluación integrativa", "Salud digestiva y microbiota", "Estilo de vida y nutrición", "Naturopatía y equilibración"],
      en: ["Integrative evaluation", "Digestive & gut health", "Lifestyle & nutrition", "Naturopathic balance"],
      fr: ["Évaluation intégrative", "Santé digestive & microbiote", "Hygiène de vie & nutrition", "Naturopathie & équilibre"],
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
    seoHeading: {
      ca: "Entrenador Personal a Torroella de Montgrí",
      es: "Entrenador Personal en Torroella de Montgrí",
      en: "Personal Trainer in Torroella de Montgrí",
      fr: "Coach Personnel à Torroella de Montgrí",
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
      ca: "Treballem de forma funcional adaptada al teu estat físic i objectius: readaptació post-lesió i post-operació, tonificació muscular, coordinació, equilibri, flexibilitat i resistència amb seguiment progressiu.",
      es: "Trabajamos de forma funcional adaptada a tu estado físico y objetivos: readaptación post-lesión y post-operación, tonificación muscular, coordinación, equilibrio, flexibilidad y resistencia con seguimiento progresivo.",
      en: "Functional coaching tailored to your body and goals: post-injury and post-surgery rehab, muscle toning, coordination, balance, flexibility, and endurance.",
      fr: "Un entraînement fonctionnel adapté à vos objectifs : réathlétisation post-blessure, renforcement, coordination, équilibre, souplesse et endurance.",
    },
    specialist: {
      name: "Laura Entor Arribas",
      credential: {
        ca: "Graduada en CAFD (EUSES · UdG) · Readaptació funcional",
        es: "Graduada en CAFD (EUSES · UdG) · Readaptación funcional",
        en: "BSc Sports Science (EUSES · UdG) · Functional Rehab",
        fr: "Diplômée STAPS / CAFD (EUSES · UdG) · Réathlétisation",
      },
      image: "/images/team-laura.webp",
    },
    benefits: {
      ca: ["Planificació 100 % individualitzada", "Readaptació funcional post-lesió i post-operació", "Millora de força, flexibilitat, coordinació i resistència"],
      es: ["Planificación 100 % individualizada", "Readaptación funcional post-lesión y post-operación", "Mejora de fuerza, flexibilidad, coordinación y resistencia"],
      en: ["100% individualized programming", "Post-injury & post-op functional rehab", "Improved strength, mobility, and endurance"],
      fr: ["Suivi 100 % personnalisé", "Réathlétisation post-blessure et post-opératoire", "Développement de la force et de la mobilité"],
    },
    techniques: {
      ca: ["Entrenament funcional", "Readaptació post-lesió", "Força i tonificació", "Estiraments funcionals"],
      es: ["Entrenamiento funcional", "Readaptación post-lesión", "Fuerza y tonificación", "Estiramientos funcionales"],
      en: ["Functional training", "Post-injury rehab", "Strength & toning", "Functional stretching"],
      fr: ["Entraînement fonctionnel", "Réathlétisation", "Force & tonification", "Étirements fonctionnels"],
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
    seoHeading: {
      ca: "Podologia a Torroella de Montgrí",
      es: "Podología en Torroella de Montgrí",
      en: "Podiatry in Torroella de Montgrí",
      fr: "Podologie à Torroella de Montgrí",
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
      ca: "Cuidem la salut i la biomecànica dels peus en totes les etapes de la vida: podologia esportiva, podologia geriàtrica, podologia laboral i estudis informatitzats amb plataformes de pressions coordinats amb la postura global.",
      es: "Cuidamos la salud y biomecánica de los pies en todas las etapas: podología deportiva, podología geriátrica, podología laboral y estudios informatizados con plataformas de presiones coordinados con la postura global.",
      en: "We care for foot health and gait mechanics at every stage of life: sports podiatry, geriatric care, occupational podiatry, and computerized pressure-plate biomechanics.",
      fr: "Prise en charge complète de la santé et de la biomécanique du pied : podologie sportive, gériatrique, professionnelle et analyse informatisée sur plateforme de pression.",
    },
    benefits: {
      ca: ["Prevenció de lesions esportives, fascitis i esquinços", "Estudi coordinat amb genoll, maluc i columna", "Cura professional per a esportistes, treballadors i gent gran"],
      es: ["Prevención de lesiones deportivas, fascitis y esguinces", "Estudio coordinado con rodilla, cadera y columna", "Cuidado profesional para deportistas, trabajadores y mayores"],
      en: ["Prevention of plantar fasciitis and running overload", "Coordinated view with knee, hip, and spine", "Dedicated sports, work, and senior care"],
      fr: ["Prévention de la fasciite plantaire et surcharges", "Approche reliée aux genoux, hanches et dos", "Soins sportifs, professionnels et seniors"],
    },
    techniques: {
      ca: ["Podologia esportiva", "Podologia geriàtrica", "Podologia laboral", "Biomecànica informatitzada del peu"],
      es: ["Podología deportiva", "Podología geriátrica", "Podología laboral", "Biomecánica informatizada del pie"],
      en: ["Sports podiatry", "Geriatric care", "Occupational podiatry", "Computerized foot biomechanics"],
      fr: ["Podologie sportive", "Podologie gériatrique", "Podologie professionnelle", "Biomécanique informatisée"],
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
    seoHeading: {
      ca: "Acupuntura a Torroella de Montgrí",
      es: "Acupuntura en Torroella de Montgrí",
      en: "Acupuncture in Torroella de Montgrí",
      fr: "Acupuncture à Torroella de Montgrí",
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
      ca: "L'acupuntura forma part de la Medicina Tradicional Xinesa (MTX). Treballem amb diagnòstic mitjançant polsologia radial quantitativa i qualitativa, incidint amb agulles molt fines sobre els meridians i buscant l'equilibri Yin-Yang de cada pacient.",
      es: "La acupuntura forma parte de la Medicina Tradicional China (MTC). Trabajamos con diagnóstico mediante pulsología radial cuantitativa y cualitativa, incidiendo con agujas muy finas sobre los meridianos para equilibrar el Yin-Yang de cada paciente.",
      en: "Rooted in Traditional Chinese Medicine, we diagnose via radial pulse reading (quantitative and qualitative) and use ultra-fine sterile needles along meridians to restore Yin-Yang balance.",
      fr: "Issue de la médecine traditionnelle chinoise (MTC), l'acupuncture s'appuie sur la pulsologie radiale et de fines aiguilles stériles sur les méridiens pour rétablir l'équilibre Yin-Yang.",
    },
    specialist: {
      name: "Pere Pallejà",
      credential: {
        ca: "Director CAT · Acupuntura i Medicina Tradicional Xinesa",
        es: "Director CAT · Acupuntura y Medicina Tradicional China",
        en: "CAT Director · Acupuncture & TCM",
        fr: "Directeur CAT · Acupuncture & MTC",
      },
      image: "/images/team-pere.webp",
    },
    benefits: {
      ca: ["Complement natural contra el dolor agut i crònic", "Regulació de l'estrès i la qualitat del son", "Integració amb fisioteràpia i osteopatia"],
      es: ["Complemento natural contra el dolor agudo y crónico", "Regulación del estrés y la calidad del sueño", "Integración con fisioterapia y osteopatía"],
      en: ["Natural complement for acute and chronic pain", "Supports stress relief and restful sleep", "Integrated seamlessly with physiotherapy"],
      fr: ["Complément naturel face aux douleurs aiguës ou chroniques", "Aide à réduire le stress et améliorer le sommeil", "Complémentaire à la kinésithérapie"],
    },
    techniques: {
      ca: ["Medicina Tradicional Xinesa (MTX)", "Diagnòstic per polsologia radial", "Meridians i equilibri Yin-Yang"],
      es: ["Medicina Tradicional China (MTC)", "Diagnóstico por pulsología radial", "Meridianos y equilibrio Yin-Yang"],
      en: ["Traditional Chinese Medicine (TCM)", "Radial pulse diagnosis", "Meridians & Yin-Yang balance"],
      fr: ["Médecine Traditionnelle Chinoise (MTC)", "Pulsologie radiale", "Méridiens & équilibre Yin-Yang"],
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
    seoHeading: {
      ca: "Abdominals Hipopressius a Torroella de Montgrí",
      es: "Abdominales Hipopresivos en Torroella de Montgrí",
      en: "Hypopressive Exercises in Torroella de Montgrí",
      fr: "Abdominaux Hypopressifs à Torroella de Montgrí",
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
      ca: "Mitjançant Gimnàstica Abdominal Hipopressiva (GAH Caufrier), postures precises i obertura costal en apnea controlada, reprogramem la faixa abdominal profunda i rehabilitem el sòl pelvià sense sobrecarregar la columna lumbar.",
      es: "Mediante Gimnasia Abdominal Hipopresiva (GAH Caufrier), posturas precisas y apertura costal en apnea controlada, reprogramamos la faja abdominal profunda y rehabilitamos el suelo pélvico sin sobrecargar la columna lumbar.",
      en: "Using Caufrier Hypopressive Abdominal Gymnastics (GAH), precise posture, and controlled rib-cage expansion, we reprogram the deep core and rehabilitate the pelvic floor.",
      fr: "Grâce à la Gymnastique Abdominale Hypopressive (GAH Caufrier), nous reprogrammons la sangle abdominale profonde et rééduquons le périnée sans pression lombaire.",
    },
    specialist: {
      name: "Patrícia Besem",
      credential: {
        ca: "Col·legiada núm. 2469 · GAH Caufrier nivells 1 i 2",
        es: "Colegiada núm. 2469 · GAH Caufrier niveles 1 y 2",
        en: "Licensed Physio #2469 · Caufrier GAH Levels 1 & 2",
        fr: "Kinésithérapeute #2469 · GAH Caufrier niveaux 1 & 2",
      },
      image: "/images/team-patricia.webp",
    },
    benefits: {
      ca: ["Recuperació postpart i rehabilitació de sòl pelvià", "Estabilitat lumbar i prevenció de protrusions i hèrnies", "Reprogramació involuntària de la faixa abdominal"],
      es: ["Recuperación posparto y rehabilitación del suelo pélvico", "Estabilidad lumbar y prevención de protrusiones y hernias", "Reprogramación involuntaria de la faja abdominal"],
      en: ["Postpartum and pelvic floor recovery", "Lumbar stability and disc protection", "Involuntary deep core reprogramming"],
      fr: ["Récupération post-partum et périnée", "Stabilité lombaire et prévention discale", "Reprogrammation profonde du transverse"],
    },
    techniques: {
      ca: ["Gimnàstica Abdominal Hipopressiva (GAH Caufrier)", "Reprogramació faixa abdominal", "Rehabilitació sòl pelvià", "Recuperació postpart"],
      es: ["Gimnasia Abdominal Hipopresiva (GAH Caufrier)", "Reprogramación faja abdominal", "Rehabilitación suelo pélvico", "Recuperación posparto"],
      en: ["Hypopressive Gymnastics (GAH Caufrier)", "Deep core reprogramming", "Pelvic floor rehab", "Postpartum recovery"],
      fr: ["Gymnastique Hypopressive (GAH Caufrier)", "Reprogrammation abdominale", "Rééducation périnéale", "Récupération post-partum"],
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
    seoHeading: {
      ca: "Homeopatia a Torroella de Montgrí",
      es: "Homeopatía en Torroella de Montgrí",
      en: "Homeopathy in Torroella de Montgrí",
      fr: "Homéopathie à Torroella de Montgrí",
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
      ca: "«El cos et parla; si ignores el seu murmuri, es posarà a cridar.» Treballem de forma personalitzada per potenciar els recursos d'autorregulació de cada persona, compatible amb altres tractaments.",
      es: "«El cuerpo te habla; si ignoras su murmullo, se pondrá a gritar.» Trabajamos de forma personalizada para potenciar los recursos de autorregulación de cada persona, compatible con otros tratamientos.",
      en: "Our homeopathic approach provides individualized consultations focused on supporting resilience and natural equilibrium alongside ongoing care.",
      fr: "Consultations individualisées orientées vers l'écoute des signaux corporels et l'équilibre global.",
    },
    specialist: {
      name: "Elena",
      credential: {
        ca: "Màster en Homeopatia · Institut Homeopàtic de Catalunya",
        es: "Máster en Homeopatía · Institut Homeopàtic de Catalunya",
        en: "Master in Homeopathy · Institut Homeopàtic de Catalunya",
        fr: "Master en Homéopathie · Institut Homeopàtic de Catalunya",
      },
      image: "/images/team-elena.webp",
    },
    benefits: {
      ca: ["Atenció individualitzada i propera", "Compatible amb altres tractaments terapèutics", "Acompanyament preventiu i d'equilibri global"],
      es: ["Atención individualizada y cercana", "Compatible con otros tratamientos terapéuticos", "Acompañamiento preventivo y de equilibrio global"],
      en: ["Individualized, attentive consultation", "Compatible with ongoing care", "Preventive wellness orientation"],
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
