-- =============================================================================
-- CAT Centre — Initial Seed Data (7 Body Zones, Exercises Levels 1-5, Reviews)
-- Idempotent where possible.
-- =============================================================================

-- 1. Body Zones (7 requested zones)
insert into public.body_zones (
  id, slug,
  title_ca, title_es, title_en, title_fr,
  description_ca, description_es, description_en, description_fr,
  icon_name, sort_order, is_active
) values
(
  'cervicals', 'cervicals',
  'Cervicals', 'Cervicales', 'Cervical / Neck', 'Cervicales',
  'Mobilitat suau, control postural i enfortiment progressiu del coll i la cintura escapular.',
  'Movilidad suave, control postural y fortalecimiento progresivo del cuello y la cintura escapular.',
  'Gentle mobility, postural control, and progressive strengthening of the neck and shoulder girdle.',
  'Mobilité douce, contrôle postural et renforcement progressif du cou et de la ceinture scapulaire.',
  'BrainCircuit', 1, true
),
(
  'lumbars', 'lumbars',
  'Lumbars', 'Lumbares', 'Lumbar / Lower Back', 'Lombaires',
  'Descompressió, estabilitat del core i protecció de la columna lumbar sense dolor.',
  'Descompresión, estabilidad del core y protección de la columna lumbar sin dolor.',
  'Decompression, core stability, and pain-free protection for the lower back.',
  'Décompression, stabilité du tronc et protection des lombaires sans douleur.',
  'ShieldCheck', 2, true
),
(
  'dorsals', 'dorsals',
  'Dorsals', 'Dorsales', 'Thoracic / Mid-Back', 'Dorsales',
  'Apertura toràcica, mobilitat costal i recuperació de la postura erguida.',
  'Apertura torácica, movilidad costal y recuperación de la postura erguida.',
  'Thoracic opening, rib mobility, and restoration of upright posture.',
  'Ouverture thoracique, mobilité costale et récupération de la posture redressée.',
  'Wind', 3, true
),
(
  'genoll', 'genoll',
  'Genoll', 'Rodilla', 'Knee', 'Genou',
  'Activació del quàdriceps, propriocepció i retorn segur a la càrrega articular.',
  'Activación del cuádriceps, propiocepción y retorno seguro a la carga articular.',
  'Quadriceps activation, proprioception, and safe return to joint loading.',
  'Activation du quadriceps, proprioception et retour sécurisé à la charge articulaire.',
  'Footprints', 4, true
),
(
  'turmell', 'turmell',
  'Turmell', 'Tobillo', 'Ankle', 'Cheville',
  'Recuperació de l''estabilitat, dorsiflexió i prevenció d''esquinços.',
  'Recuperación de la estabilidad, dorsiflexión y prevención de esguinces.',
  'Stability recovery, dorsiflexion mobility, and sprain prevention.',
  'Récupération de la stabilité, dorsiflexion et prévention des entorses.',
  'ArrowUpDown', 5, true
),
(
  'esquena', 'esquena',
  'Esquena', 'Espalda', 'Full Back', 'Dos complet',
  'Treball global de cadenes musculars, estirament vertebral i higiene postural.',
  'Trabajo global de cadenas musculares, estiramiento vertebral e higiene postural.',
  'Global muscle-chain work, spinal elongation, and postural hygiene.',
  'Travail global des chaînes musculaires, allongement vertébral et hygiène posturale.',
  'PersonStanding', 6, true
),
(
  'canell', 'canell',
  'Canell', 'Muñeca', 'Wrist', 'Poignet',
  'Mobilitat articular fina, lliscament tendinós i força d''agafament.',
  'Movilidad articular fina, deslizamiento tendinoso y fuerza de agarre.',
  'Fine joint mobility, tendon gliding, and progressive grip strength.',
  'Mobilité articulaire fine, glissement tendineux et force de préhension.',
  'Hand', 7, true
)
on conflict (id) do update set
  title_ca = excluded.title_ca,
  title_es = excluded.title_es,
  title_en = excluded.title_en,
  title_fr = excluded.title_fr,
  description_ca = excluded.description_ca,
  description_es = excluded.description_es,
  description_en = excluded.description_en,
  description_fr = excluded.description_fr,
  icon_name = excluded.icon_name,
  sort_order = excluded.sort_order,
  is_active = true;

-- 2. Verified Patient Reviews (6 real testimonials from fisioterapiaosteopatia.cat)
insert into public.reviews (id, author_name, therapy_tag, rating, quote, source, status) values
('11111111-1111-4111-8111-111111111101', 'Jordi Paguina Mateu', 'Fisioteràpia', 5, 'Grans professionals que s''impliquen i et resolen qualsevol mal. I a més molt bona gent.', 'google', 'approved'),
('11111111-1111-4111-8111-111111111102', 'Xals', 'Osteopatia · Fisioteràpia', 5, 'Recomanable 100x100! Grans professionals, tant en osteopatia com fisioteràpia. Per mi els millors.', 'google', 'approved'),
('11111111-1111-4111-8111-111111111103', 'Jordi Oliver Conti', 'Equip CAT', 5, 'Super professionals, Pere, Patrícia i Albert et resolen el teu problema amb experiència i dedicació.', 'google', 'approved'),
('11111111-1111-4111-8111-111111111104', 'Pako C.F.', 'Osteopatia', 5, 'Centre d''osteopatia recomanable al 100%. Grans professionals i per mi el millor de la comarca.', 'google', 'approved'),
('11111111-1111-4111-8111-111111111105', 'Ángel Millán', 'Lesió d''esquena', 5, 'Llevo años tratándome una lesión de espalda y es donde consigo mejores resultados. Totalmente recomendable.', 'google', 'approved'),
('11111111-1111-4111-8111-111111111106', 'Sonia Larios', 'Osteopatia · Acupuntura', 5, 'Un gran profesional, sabe muy bien cada zona que trabaja tanto como osteópata, como fisioterapeuta, como acupuntor.', 'google', 'approved')
on conflict (id) do nothing;

-- 3. Seeded Exercises across all 7 Zones & Levels 1..5
-- Uses deterministic UUIDs so re-running seed is 100% idempotent.
insert into public.exercises (
  id, zone_id, level, sort_order,
  title_ca, title_es, title_en, title_fr,
  summary_ca, summary_es, summary_en, summary_fr,
  instructions_ca, instructions_es, instructions_en, instructions_fr,
  dosage, video_url, video_provider, pdf_storage_path, pdf_filename, is_published
) values
-- ================= CERVICALS (Levels 1 to 5 complete) =================
(
  '22222222-0001-4000-8000-000000000001', 'cervicals', 1, 1,
  'Retracció cervical suau (doble mentó)', 'Retracción cervical suave (doble mentón)', 'Gentle Chin Tucks', 'Rentrage du menton doux',
  'Allibera la tensió suboccipital i realinea el cap sobre les espatlles.', 'Libera la tensión suboccipital y realinea la cabeza sobre los hombros.', 'Releases suboccipital tension and aligns the head over the shoulders.', 'Relâche la tension sous-occipitale et réaligne la tête.',
  '1. Asseu-te amb l''esquena recta i la mirada al front.
2. Porta el mentó cap enrere horitzontalment sense inclinar el cap.
3. Mantén la posició 5 segons respirant amb calma i relaxa.',
  '1. Siéntate con la espalda recta y la mirada al frente.
2. Lleva el mentón hacia atrás horizontalmente sin inclinar la cabeza.
3. Mantén 5 segundos respirando con calma y relaja.',
  '1. Sit tall looking straight ahead.
2. Gently glide your chin straight back without tilting.
3. Hold for 5 seconds while breathing calmly, then relax.',
  '1. Asseyez-vous droit, regard devant.
2. Reculez doucement le menton à l''horizontale sans incliner la tête.
3. Maintenez 5 secondes en respirant calmement puis relâchez.',
  '3 sèries × 10 repeticions · 5 s', 'https://www.youtube.com/watch?v=wQylqaCl8Zo', 'youtube',
  'guides/guia-cervicals-nivell-1.pdf', 'Guia-Cervicals-CAT-Centre.pdf', true
),
(
  '22222222-0001-4000-8000-000000000002', 'cervicals', 2, 1,
  'Mobilitat lateral i rotació cervical controlada', 'Movilidad lateral y rotación cervical controlada', 'Controlled Neck Rotation & Tilt', 'Rotation et inclinaison cervicales contrôlées',
  'Recupera el rang articular cervical sense provocar mareig ni sobrecàrrega.', 'Recupera el rango articular cervical sin provocar mareo ni sobrecarga.', 'Restores cervical range of motion gently without dizziness.', 'Récupère l''amplitude cervicale sans vertige ni surcharge.',
  '1. Espatlles baixes i relaxades.
2. Gira lentament el cap cap a un costat fins on no hi hagi dolor.
3. Mantén 3 segons i torna al centre abans de canviar de banda.',
  '1. Hombros bajos y relajados.
2. Gira lentamente la cabeza hacia un lado hasta donde no haya dolor.
3. Mantén 3 segundos y vuelve al centro antes de cambiar.',
  '1. Keep shoulders low and relaxed.
2. Slowly rotate your head to one side within a pain-free range.
3. Hold 3 seconds, return to center, and alternate.',
  '1. Épaules basses et relâchées.
2. Tournez lentement la tête sans douleur.
3. Maintenez 3 secondes puis revenez au centre.',
  '2 sèries × 8 repeticions per costat', 'https://www.youtube.com/watch?v=sedzswWwpPw', 'youtube',
  'guides/guia-cervicals-nivell-1.pdf', 'Guia-Cervicals-CAT-Centre.pdf', true
),
(
  '22222222-0001-4000-8000-000000000003', 'cervicals', 3, 1,
  'Isomètrics cervicals en 4 direccions', 'Isométricos cervicales en 4 direcciones', '4-Way Cervical Isometrics', 'Isométriques cervicaux 4 directions',
  'Activa la musculatura profunda estabilitzadora sense moviment brusc.', 'Activa la musculatura profunda estabilizadora sin movimiento brusco.', 'Activates deep stabilizing neck muscles without sudden movement.', 'Active les stabilisateurs profonds du cou sans mouvement brusque.',
  '1. Col·loca el palmell al front, al clatell o a cada costat.
2. Fes una pressió suau (30 % de força) sense deixar que el cap es mogui.
3. Mantén 6 segons i descansa 5 segons entre repeticions.',
  '1. Coloca la palma en la frente, nuca o cada lateral.
2. Realiza una presión suave (30 % de fuerza) evitando que la cabeza se mueva.
3. Mantén 6 segundos y descansa 5 segundos.',
  '1. Place your palm on forehead, back of head, or side.
2. Press gently at ~30% effort without letting the head move.
3. Hold 6 seconds and rest 5 seconds.',
  '1. Placez la paume sur le front, la nuque ou le côté.
2. Pressez doucement (30 %) sans bouger la tête.
3. Maintenez 6 secondes et reposez 5 secondes.',
  '2 sèries × 6 repeticions per direcció', 'https://www.youtube.com/watch?v=2NOsE-VPpkE', 'youtube',
  'guides/guia-cervicals-nivell-1.pdf', 'Guia-Cervicals-CAT-Centre.pdf', true
),
(
  '22222222-0001-4000-8000-000000000004', 'cervicals', 4, 1,
  'Flexors cervicals profunds en decúbit supí', 'Flexores cervicales profundos boca arriba', 'Supine Deep Neck Flexor Endurance', 'Fléchisseurs cervicaux profonds au sol',
  'Millora la resistència postural per evitar sobrecàrrega en ordinador i lectura.', 'Mejora la resistencia postural para evitar sobrecarga al leer o trabajar.', 'Builds postural endurance for desk and reading tasks.', 'Améliore l''endurance posturale devant l''écran.',
  '1. Estirat boca amunt amb una tovallola fina sota el coll.
2. Fes un lleuger assentiment i separa 1 cm el clatell del terra.
3. Mantén 8-10 segons sense tibar el múscul esternoclidomastoïdal.',
  '1. Tumbado boca arriba con una toalla fina bajo el cuello.
2. Realiza un ligero asentimiento y separa 1 cm la cabeza del suelo.
3. Mantén 8-10 segundos evitando tensión superficial.',
  '1. Lie on your back with a thin folded towel under your neck.
2. Nod gently and hover the head 1 cm off the mat.
3. Hold 8–10 seconds without straining the front neck muscles.',
  '1. Allongé sur le dos avec une serviette fine sous la nuque.
2. Inclinez légèrement le menton et soulevez la tête d''1 cm.
3. Maintenez 8 à 10 secondes sans crispation.',
  '3 sèries × 6 repeticions · 8-10 s', 'https://www.youtube.com/watch?v=wQylqaCl8Zo', 'youtube',
  'guides/guia-cervicals-nivell-1.pdf', 'Guia-Cervicals-CAT-Centre.pdf', true
),
(
  '22222222-0001-4000-8000-000000000005', 'cervicals', 5, 1,
  'Estabilització escapulocervical en Y-T-W', 'Estabilización escapulocervical en Y-T-W', 'Y-T-W Scapular & Cervical Control', 'Contrôle scapulo-cervical en Y-T-W',
  'Integra força d''esquena alta i alineació cervical dinàmica.', 'Integra fuerza de espalda alta y alineación cervical dinámica.', 'Integrates upper-back strength with dynamic neck alignment.', 'Intègre force du haut du dos et alignement cervical.',
  '1. Inclina lleugerament el tronc amb la columna neutra i la barbeta recollida.
2. Dibuixa les lletres W, T i Y amb els braços controlant les escàpules.
3. Evita encongir les espatlles cap a les orelles.',
  '1. Inclina ligeramente el tronco manteniendo columna neutra y mentón recogido.
2. Dibuja las letras W, T e Y controlando el movimiento escapular.
3. Evita elevar los hombros hacia las orejas.',
  '1. Hinge slightly forward keeping a neutral spine and tucked chin.
2. Raise arms into W, T, and Y positions while controlling shoulder blades.
3. Avoid shrugging shoulders toward ears.',
  '1. Penchez légèrement le buste, dos neutre et menton rentré.
2. Formez les lettres W, T et Y avec contrôle des omoplates.
3. Évitez de hausser les épaules.',
  '3 sèries × 8 repeticions per lletra', 'https://www.youtube.com/watch?v=sedzswWwpPw', 'youtube',
  'guides/guia-cervicals-nivell-1.pdf', 'Guia-Cervicals-CAT-Centre.pdf', true
),

-- ================= LUMBARS (Levels 1 to 5) =================
(
  '22222222-0002-4000-8000-000000000001', 'lumbars', 1, 1,
  'Basculació pèlvica suau en supí', 'Basculación pélvica suave boca arriba', 'Gentle Pelvic Tilts', 'Bascules pelviennes douces',
  'Descarrega la zona lumbar baixa i millora la consciència pèlvica.', 'Descarga la zona lumbar baja y mejora la conciencia pélvica.', 'Unloads the lower back and restores pelvic awareness.', 'Décharge les lombaires et affine la conscience pelvienne.',
  '1. Estirat boca amunt amb els genolls flexionats.
2. Exhala i apropa suaument la zona lumbar al matalàs.
3. Inhala tornant a la posició neutra sense forçar.',
  '1. Tumbado boca arriba con rodillas flexionadas.
2. Exhala y acerca suavemente la lumbar a la colchoneta.
3. Inhala volviendo a la posición neutra sin forzar.',
  '1. Lie on your back with knees bent.
2. Exhale and gently flatten the lower back into the mat.
3. Inhale back to neutral without straining.',
  '1. Allongé sur le dos, genoux fléchis.
2. Expirez en plaquant doucement les lombaires au sol.
3. Inspirez en revenant en neutre.',
  '3 sèries × 12 repeticions', 'https://www.youtube.com/watch?v=4BOTvaRaDjI', 'youtube',
  'guides/guia-lumbars-cat.pdf', 'Guia-Lumbars-CAT-Centre.pdf', true
),
(
  '22222222-0002-4000-8000-000000000002', 'lumbars', 2, 1,
  'Gat-vaca lent i respirat', 'Gato-vaca lento y respirado', 'Slow Cat-Cow Mobility', 'Dos rond / dos creux respiré',
  'Mobilitza segment a segment tota la columna toracolumbar.', 'Moviliza segmento a segmento toda la columna toracolumbar.', 'Mobilizes the entire thoracolumbar spine segment by segment.', 'Mobilise chaque segment de la colonne dorsolombaire.',
  '1. En quatre grapes amb mans sota les espatlles.
2. Inhala arquejant molt suaument; exhala arrodonint l''esquena.
3. Mou-te sempre a un ritme lent i confortable.',
  '1. En cuadrupedia con manos bajo los hombros.
2. Inhala arqueando con suavidad; exhala redondeando la espalda.
3. Muévete siempre a un ritmo lento y confortable.',
  '1. Start on hands and knees with wrists under shoulders.
2. Inhale into a gentle arch; exhale into a soft rounded back.
3. Move slowly within comfortable range.',
  '1. À quatre pattes, mains sous les épaules.
2. Inspirez en creusant légèrement; expirez en arrondissant le dos.
3. Gardez un rythme lent et confortable.',
  '2 sèries × 10 cicles respiratoris', 'https://www.youtube.com/watch?v=kqnua4rHVVA', 'youtube',
  'guides/guia-lumbars-cat.pdf', 'Guia-Lumbars-CAT-Centre.pdf', true
),
(
  '22222222-0002-4000-8000-000000000003', 'lumbars', 3, 1,
  'Pont de glutis amb control lumbar', 'Puente de glúteos con control lumbar', 'Glute Bridge Control', 'Pont fessier contrôlé',
  'Enforteix glutis i isquiotibials per descarregar els discos lumbars.', 'Fortalece glúteos e isquiotibiales para descargar los discos lumbares.', 'Strengthens glutes and hamstrings to unload lumbar discs.', 'Renforce fessiers et ischios pour soulager les lombaires.',
  '1. Prem amb els talons i eleva la pelvis activant els glutis.
2. Mantén 3 segons sense hiperestendre la lumbar.
3. Baixa vèrtebra a vèrtebra amb control.',
  '1. Empuja con los talones y eleva la pelvis activando glúteos.
2. Mantén 3 segundos sin hiperextender la zona lumbar.
3. Baja vértebra a vértebra con control.',
  '1. Press through heels and lift hips by squeezing glutes.
2. Hold 3 seconds without overarching the low back.
3. Lower smoothly with control.',
  '1. Poussez sur les talons et montez le bassin en serrant les fessiers.
2. Maintenez 3 secondes sans cambrer.
3. Redescendez avec contrôle.',
  '3 sèries × 12 repeticions', 'https://www.youtube.com/watch?v=wPM8icPu6H8', 'youtube',
  'guides/guia-lumbars-cat.pdf', 'Guia-Lumbars-CAT-Centre.pdf', true
),
(
  '22222222-0002-4000-8000-000000000004', 'lumbars', 4, 1,
  'Bird-Dog (estabilitat anti-rotació)', 'Bird-Dog (estabilidad antirrotación)', 'Bird-Dog Anti-Rotation', 'Bird-Dog stabilité du tronc',
  'Treballa el core profund de McGill protegint la columna lumbar.', 'Trabaja el core profundo protegiendo la columna lumbar.', 'Targets deep core stabilizers while keeping a neutral spine.', 'Renforce le gainage profond en protégeant les lombaires.',
  '1. Posició de quatre grapes amb abdomen activat.
2. Estén braç dret i cama esquerra horitzontalment sense girar la pelvis.
3. Mantén 6 segons i alterna costat.',
  '1. Posición de cuadrupedia con abdomen activado.
2. Extiende brazo derecho y pierna izquierda sin rotar la pelvis.
3. Mantén 6 segundos y alterna.',
  '1. From all fours, lightly brace your core.
2. Extend opposite arm and leg horizontally without hip twist.
3. Hold 6 seconds and switch sides.',
  '1. À quatre pattes, engagez le centre.
2. Tendez bras et jambe opposés sans tourner le bassin.
3. Maintenez 6 secondes puis alternez.',
  '3 sèries × 6 repeticions per costat', 'https://www.youtube.com/watch?v=wiFNA3sqjCA', 'youtube',
  'guides/guia-lumbars-cat.pdf', 'Guia-Lumbars-CAT-Centre.pdf', true
),
(
  '22222222-0002-4000-8000-000000000005', 'lumbars', 5, 1,
  'Bisagra de maluc (Hip Hinge) funcional', 'Bisagra de cadera (Hip Hinge) funcional', 'Functional Hip Hinge', 'Charnière de hanche fonctionnelle',
  'Reeduca el patró d''ajupir-se i aixecar pes sense carregar la lumbar.', 'Reeduca el patrón de agacharse y levantar peso protegiendo la lumbar.', 'Retrains safe bending mechanics for daily lifting.', 'Rééduque la flexion avant pour protéger le bas du dos.',
  '1. Peus a l''amplada dels malucs i genolls lleugerament desbloquejats.
2. Porta els malucs enrere mantenint la columna completament neutra.
3. Torna a posició dreta empenyent el terra amb els peus.',
  '1. Pies al ancho de caderas y rodillas ligeramente desbloqueadas.
2. Lleva las caderas atrás manteniendo la columna neutra.
3. Regresa empujando el suelo con los pies.',
  '1. Stand hip-width apart with soft knees.
2. Push hips back while keeping a neutral spine.
3. Stand tall by driving through your feet.',
  '1. Pieds largeur des hanches, genoux souples.
2. Poussez les hanches vers l''arrière, dos neutre.
3. Redressez-vous en poussant dans les pieds.',
  '3 sèries × 10 repeticions', 'https://www.youtube.com/watch?v=4BOTvaRaDjI', 'youtube',
  'guides/guia-lumbars-cat.pdf', 'Guia-Lumbars-CAT-Centre.pdf', true
),

-- ================= DORSALS (Levels 1 to 5) =================
(
  '22222222-0003-4000-8000-000000000001', 'dorsals', 1, 1,
  'Respiració diafragmàtica costal', 'Respiración diafragmática costal', 'Rib-Cage Breathing Expansion', 'Respiration costale diaphragmatique',
  'Expandeix la caixa toràcica i alleuja rigidesa dorsal i pectoral.', 'Expande la caja torácica y alivia rigidez dorsal y pectoral.', 'Expands rib mobility and eases mid-back stiffness.', 'Ouvre la cage thoracique et libère le milieu du dos.',
  'Inhala expandint les costelles laterals durant 4 segons i exhala lentament 6 segons.', 'Inhala expandiendo costillas laterales 4 segundos y exhala 6 segundos.', 'Inhale widening the lower ribs for 4 seconds, exhale for 6 seconds.', 'Inspirez en ouvrant les côtes 4 secondes, expirez 6 secondes.',
  '3 minuts diaris', null, 'none', null, null, true
),
(
  '22222222-0003-4000-8000-000000000002', 'dorsals', 2, 1,
  'Obertura en llibre lateral (Open Book)', 'Apertura en libro lateral (Open Book)', 'Side-Lying Open Book', 'Ouverture thoracique latérale',
  'Millora la rotació toràcica per descarregar coll i zona lumbar.', 'Mejora la rotación torácica descargando cuello y lumbar.', 'Improves thoracic rotation to unload neck and lower back.', 'Améliore la rotation dorsale.',
  'Estirat de costat amb genolls a 90°, obre el braç superior seguint la mà amb la mirada.', 'Tumbado de lado con rodillas a 90°, abre el brazo superior siguiendo la mano.', 'Side-lying knees bent at 90°, open the top arm following with your gaze.', 'Allongé sur le côté, ouvrez le bras supérieur en suivant du regard.',
  '2 sèries × 8 per costat', null, 'none', null, null, true
),
(
  '22222222-0003-4000-8000-000000000003', 'dorsals', 3, 1,
  'Extensió dorsal sobre cadira o foam roller', 'Extensión dorsal en silla o rodillo', 'Seated Thoracic Extension', 'Extension dorsale assise',
  'Reverteix la postura encorbada de treball de despatx.', 'Revierte la postura encorvada del trabajo de escritorio.', 'Counters rounded upper-back posture from desk work.', 'Corrige la posture voûtée du bureau.',
  'Amb les mans al darrere del cap, obre el pit suaument sense arquejar la zona lumbar.', 'Con manos tras la cabeza, abre el pecho sin arquear la lumbar.', 'Hands behind head, extend upper back gently without arching low back.', 'Mains derrière la tête, ouvrez la poitrine sans cambrer.',
  '3 sèries × 10 repeticions', null, 'none', null, null, true
),
(
  '22222222-0003-4000-8000-000000000004', 'dorsals', 4, 1,
  'Retracció escapular amb banda elàstica', 'Retracción escapular con banda elástica', 'Band Pull-Apart', 'Écartement élastique scapulaire',
  'Activa romboides i trapezi mitjà per sostenir una postura oberta.', 'Activa romboides y trapecio medio para sostener postura abierta.', 'Activates rhomboids and mid-traps for upright posture.', 'Renforce rhomboïdes et trapèzes moyens.',
  'Separa la goma a l''alçada del pit ajuntant les escàpules amb control.', 'Separa la goma a la altura del pecho juntando escápulas.', 'Pull band apart at chest height squeezing shoulder blades together.', 'Écartez l''élastique à hauteur de poitrine.',
  '3 sèries × 12 repeticions', null, 'none', null, null, true
),
(
  '22222222-0003-4000-8000-000000000005', 'dorsals', 5, 1,
  'Angel de paret (Wall Angels)', 'Ángel de pared (Wall Angels)', 'Wall Angels Mobility & Control', 'Anges au mur',
  'Control integrat de columna dorsal, espatlles i mobilitat pectoral.', 'Control integrado de columna dorsal, hombros y pectoral.', 'Integrated thoracic, shoulder, and pectoral control.', 'Contrôle intégré dorsal et scapulaire.',
  'Esquena i colzes a prop de la paret; llisca els braços amunt i avall mantenint les costelles tancades.', 'Espalda y codos cerca de la pared; desliza los brazos arriba y abajo sin arquear.', 'Back against wall; glide arms overhead while keeping ribs down.', 'Dos au mur, glissez les bras vers le haut sans cambrer.',
  '3 sèries × 10 repeticions', null, 'none', null, null, true
),

-- ================= GENOLL (Levels 1 to 5) =================
(
  '22222222-0004-4000-8000-000000000001', 'genoll', 1, 1,
  'Isomètric de quàdriceps amb tovallola', 'Isométrico de cuádriceps con toalla', 'Quad Sets Isometric', 'Contraction isométrique quadriceps',
  'Primera activació neuromuscular del genoll sense impacte articular.', 'Primera activación neuromuscular sin impacto articular.', 'Early pain-free quadriceps activation.', 'Activation douce du quadriceps sans impact.',
  'Cama estirada; prem la part posterior del genoll contra una tovallola enrotllada 5 segons.', 'Pierna estirada; empuja la parte posterior de la rodilla contra la toalla 5 s.', 'Press back of knee gently into a rolled towel for 5 seconds.', 'Pressez l''arrière du genou sur une serviette 5 s.',
  '3 sèries × 10 repeticions · 5 s', null, 'none', null, null, true
),
(
  '22222222-0004-4000-8000-000000000002', 'genoll', 2, 1,
  'Elevació de cama recta (SLR)', 'Elevación de pierna recta (SLR)', 'Straight Leg Raise', 'Élévation jambe tendue',
  'Enforteix el quàdriceps i flexor del maluc sense flexió dolorosa.', 'Fortalece cuádriceps y flexor de cadera sin carga dolorosa.', 'Strengthens quadriceps without bending load.', 'Renforce le quadriceps sans flexion douloureuse.',
  'Mantén el genoll estirat i puja la cama uns 30 cm controlant el descens.', 'Mantén rodilla estirada y eleva la pierna 30 cm bajando despacio.', 'Keep knee straight, lift leg 30 cm, lower slowly.', 'Jambe tendue, levez à 30 cm et descendez lentement.',
  '3 sèries × 10 per cama', null, 'none', null, null, true
),
(
  '22222222-0004-4000-8000-000000000003', 'genoll', 3, 1,
  'Mini esquat recolzat en cadira', 'Mini sentadilla asistida en silla', 'Supported Mini Squat', 'Mini-squat assisté',
  'Reintrodueix la càrrega funcional en el genoll de forma simètrica.', 'Reintroduce la carga funcional en la rodilla de forma simétrica.', 'Reintroduces functional knee loading symmetrically.', 'Réintroduit la charge fonctionnelle symétrique.',
  'Baixa 30-45° mantenint els genolls alineats amb el segon dit del peu.', 'Baja 30-45° con rodillas alineadas con el segundo dedo del pie.', 'Lower 30–45° keeping knees aligned over second toe.', 'Fléchissez à 30-45° genoux alignés.',
  '3 sèries × 12 repeticions', null, 'none', null, null, true
),
(
  '22222222-0004-4000-8000-000000000004', 'genoll', 4, 1,
  'Step-down controlat des de graó baix', 'Step-down controlado desde escalón', 'Controlled Step-Down', 'Descente contrôlée sur marche',
  'Millora el control rotatori i força excèntrica del quàdriceps.', 'Mejora el control rotatorio y la fuerza excéntrica.', 'Builds eccentric quad control and knee tracking.', 'Renforce le contrôle excentrique du genou.',
  'Des d''un graó baix, toca suaument el terra amb el taló contrari i torna a pujar.', 'Desde escalón bajo, toca suavemente el suelo con el talón contrario.', 'Lower opposite heel gently to floor from a low step, then rise.', 'Descendez lentement le talon opposé vers le sol.',
  '3 sèries × 8 per cama', null, 'none', null, null, true
),
(
  '22222222-0004-4000-8000-000000000005', 'genoll', 5, 1,
  'Equilibri monopodal dinàmic amb abast', 'Equilibrio monopodal dinámico', 'Single-Leg Reach Stability', 'Équilibre unipodal dynamique',
  'Fase avançada de propriocepció i retorn a l''esport.', 'Fase avanzada de propiocepción y vuelta al deporte.', 'Advanced proprioception and return-to-sport stability.', 'Proprioception avancée et retour au sport.',
  'Sobre una cama amb genoll semiflexionat, toca suaument punts imaginaris al voltant amb l''altre peu.', 'Sobre una pierna semiflexionada, dibuja toques suaves en varias direcciones.', 'Balance on one slightly bent leg while tapping opposite foot ahead/side.', 'En équilibre sur une jambe, touchez plusieurs directions.',
  '3 sèries × 6 rondes per cama', null, 'none', null, null, true
),

-- ================= TURMELL (Levels 1 to 5) =================
(
  '22222222-0005-4000-8000-000000000001', 'turmell', 1, 1,
  'Alfabet amb el peu (mobilitat lliure)', 'Alfabeto con el pie', 'Ankle Alphabet Mobility', 'Alphabet de cheville',
  'Redueix rigidesa i millora el retorn venós després d''una lesió.', 'Reduce rigidez y mejora el retorno venoso tras lesión.', 'Reduces stiffness and restores gentle ankle mobility.', 'Réduit la raideur et favorise le drainage.',
  'Assegut, dibuixa lentament les lletres de l''abecedari amb la punta del peu.', 'Sentado, dibuja lentamente las letras del abecedario con la punta del pie.', 'Seated, slowly trace the alphabet in the air with your big toe.', 'Assis, tracez l''alphabet avec le gros orteil.',
  '2 vegades per peu', null, 'none', null, null, true
),
(
  '22222222-0005-4000-8000-000000000002', 'turmell', 2, 1,
  'Dorsiflexió genoll a la paret', 'Dorsiflexión rodilla a la pared', 'Knee-to-Wall Dorsiflexion', 'Dorsiflexion genou au mur',
  'Recupera la flexió del turmell clau per caminar i baixar escales.', 'Recupera la flexión de tobillo clave para caminar y bajar escaleras.', 'Restores ankle dorsiflexion needed for stairs and walking.', 'Récupère la flexion dorsale de cheville.',
  'Apropa el genoll a la paret mantenint tot el taló enganxat al terra.', 'Acerca la rodilla a la pared manteniendo el talón pegado al suelo.', 'Guide knee toward wall while keeping the heel flat on floor.', 'Approchez le genou du mur talon au sol.',
  '3 sèries × 10 per costat', null, 'none', null, null, true
),
(
  '22222222-0005-4000-8000-000000000003', 'turmell', 3, 1,
  'Inversió i eversió amb banda elàstica', 'Inversión y eversión con banda', 'Resisted Ankle Eversion/Inversion', 'Éversion/inversion avec élastique',
  'Enforteix peroneals i tibial posterior per evitar torçades.', 'Fortalece peroneos y tibial posterior frente a torceduras.', 'Strengthens peroneals and stabilizers against sprains.', 'Renforce péroniers et stabilisateurs.',
  'Mou només el peu cap a fora i cap a dins contra una goma suau.', 'Mueve solo el pie hacia fuera y dentro contra una goma suave.', 'Move only the foot outward and inward against light resistance.', 'Bougez uniquement le pied contre l''élastique.',
  '3 sèries × 12 per direcció', null, 'none', null, null, true
),
(
  '22222222-0005-4000-8000-000000000004', 'turmell', 4, 1,
  'Elevació de talons bilateral i unilateral', 'Elevación de talones progresiva', 'Calf Raises Progression', 'Montées sur pointes',
  'Restaura força del tríceps sural i tendó d''Aquil·les.', 'Restaura fuerza de gemelos y tendón de Aquiles.', 'Restores calf and Achilles tendon capacity.', 'Renforce mollets et tendon d''Achille.',
  'Puja lentament sobre la punta dels peus i baixa en 3 segons controlats.', 'Sube lentamente sobre la punta y baja en 3 segundos.', 'Rise slowly onto toes and lower over 3 controlled seconds.', 'Montez sur pointes puis redescendez en 3 secondes.',
  '3 sèries × 12 repeticions', null, 'none', null, null, true
),
(
  '22222222-0005-4000-8000-000000000005', 'turmell', 5, 1,
  'Equilibri sobre superfície inestable', 'Equilibrio sobre superficie inestable', 'Single-Leg Balance Challenge', 'Équilibre sur surface instable',
  'Reentrenament neuromuscular complet del turmell.', 'Reentrenamiento neuromuscular completo del tobillo.', 'Full neuromuscular ankle retraining.', 'Réentraînement proprioceptif complet.',
  'Mantén l''equilibri sobre un peu 30 segons mantenint l''arc plantar actiu.', 'Mantén equilibrio sobre un pie 30 segundos activando el arco plantar.', 'Hold single-leg balance 30 seconds keeping foot arch active.', 'Maintenez l''équilibre 30 secondes voûte plantaire active.',
  '3 sèries × 30 s per peu', null, 'none', null, null, true
),

-- ================= ESQUENA (Levels 1 to 5) =================
(
  '22222222-0006-4000-8000-000000000001', 'esquena', 1, 1,
  'Postura de descans vertebral (nen)', 'Postura de descanso vertebral (niño)', 'Child''s Pose Elongation', 'Posture d''allongement dorsal',
  'Descomprimeix suaument tota l''esquena després d''una jornada intensa.', 'Descomprime suavemente toda la espalda tras la jornada.', 'Gently decompresses the entire spine.', 'Décompresse doucement l''ensemble du dos.',
  'Porta els glutis cap als talons i estira les mans endavant respirant profund.', 'Lleva glúteos hacia talones y estira manos al frente respirando.', 'Sit hips toward heels and reach hands forward breathing slowly.', 'Asseyez-vous vers les talons et étirez les bras.',
  '3 sèries × 30 s', null, 'none', null, null, true
),
(
  '22222222-0006-4000-8000-000000000002', 'esquena', 2, 1,
  'Auto-estirament axial RPG assegut', 'Autoestiramiento axial RPG sentado', 'Axial Elongation RPG', 'Auto-grandissement axial RPG',
  'Crea espai vertebral activant la cadena posterior de forma suau.', 'Crea espacio vertebral activando la cadena posterior.', 'Creates spinal space with gentle axial elongation.', 'Crée de l''espace vertébral par auto-grandissement.',
  'Imagina un fil que tira del coronet cap al sostre mentre baixes les espatlles.', 'Imagina un hilo que tira de la coronilla al techo relajando hombros.', 'Grow tall through the crown of the head while dropping shoulders.', 'Grandissez le sommet du crâne vers le plafond.',
  '4 sèries × 20 s', null, 'none', null, null, true
),
(
  '22222222-0006-4000-8000-000000000003', 'esquena', 3, 1,
  'Roll-down vertebral progressiu', 'Roll-down vertebral progresivo', 'Standing Spinal Roll-Down', 'Enroulement vertébral debout',
  'Flexibilitza la musculatura paravertebral i isquiotibial.', 'Flexibiliza paravertebrales e isquiotibiales.', 'Increases paraspinal and hamstring flexibility.', 'Assouplit paravertébraux et ischios.',
  'De peu, deixa caure cap, dorsals i lumbars lentament i puja vèrtebra a vèrtebra.', 'De pie, enrolla cabeza, dorsal y lumbar y sube vértebra a vértebra.', 'Slowly roll down vertebra by vertebra and stack back up.', 'Enroulez doucement vertèbre par vertèbre.',
  '2 sèries × 6 repeticions', null, 'none', null, null, true
),
(
  '22222222-0006-4000-8000-000000000004', 'esquena', 4, 1,
  'Rem amb goma elàstica (esquena neutra)', 'Remo con goma elástica', 'Banded Back Row', 'Tirage dos avec élastique',
  'Construeix força de suport postural en tota la cadena posterior.', 'Construye fuerza postural en toda la cadena posterior.', 'Builds posterior-chain postural strength.', 'Renforce la chaîne postérieure.',
  'Estira la goma cap a les costelles mantenint la mirada al front i abdomen ferm.', 'Tira la goma hacia las costillas con columna neutra.', 'Row elastic band to ribs while maintaining a neutral back.', 'Tirez l''élastique vers les côtes, dos neutre.',
  '3 sèries × 12 repeticions', null, 'none', null, null, true
),
(
  '22222222-0006-4000-8000-000000000005', 'esquena', 5, 1,
  'Dead-bug integrat + control respiratori', 'Dead-bug integrado', 'Integrated Dead Bug', 'Dead-bug intégré',
  'Estabilitat global de columna durant el moviment d''extremitats.', 'Estabilidad global de columna en movimiento.', 'Global spine stability with limb movement.', 'Stabilité globale du dos en mouvement.',
  'Estirat boca amunt, estén braç i cama oposats exhalant sense separar la lumbar.', 'Boca arriba, extiende brazo y pierna opuestos exhalando.', 'Lie supine and extend opposite arm/leg without arching low back.', 'Allongé, tendez bras et jambe opposés en expirant.',
  '3 sèries × 8 per costat', null, 'none', null, null, true
),

-- ================= CANELL (Levels 1 to 5) =================
(
  '22222222-0007-4000-8000-000000000001', 'canell', 1, 1,
  'Lliscaments tendinosos dels dits', 'Deslizamientos tendinosos de dedos', 'Tendon Gliding Sequence', 'Glissements tendineux des doigts',
  'Descongestiona el túnel carpià i millora la mobilitat suau.', 'Descongestiona el túnel carpiano y mejora la movilidad.', 'Relieves tendon congestion and improves smooth finger glide.', 'Libère le canal carpien en douceur.',
  'Passa suaument de mà oberta, a ganxo, a puny recte i puny complet.', 'Pasa suavemente de mano abierta a gancho, puño recto y puño completo.', 'Move gently through flat hand, hook fist, straight fist, and full fist.', 'Passez de main ouverte à crochet puis poing.',
  '3 sèries × 8 seqüències', null, 'none', null, null, true
),
(
  '22222222-0007-4000-8000-000000000002', 'canell', 2, 1,
  'Estirament suau de flexors i extensors', 'Estiramiento suave de flexores y extensores', 'Wrist Flexor & Extensor Stretch', 'Étirement fléchisseurs et extenseurs',
  'Disminueix la tensió de l''avantbraç causada per ratolí o treball manual.', 'Reduce la tensión del antebrazo por trabajo manual o ratón.', 'Eases forearm tension from keyboard or manual work.', 'Relâche la tension de l''avant-bras.',
  'Braç estirat, flexiona suaument el canell cap amunt i després cap avall 20 s cada banda.', 'Brazo estirado, flexiona suavemente arriba y abajo 20 s.', 'Extend arm and gently stretch wrist up and down for 20 s each.', 'Bras tendu, étirez vers le haut puis bas 20 s.',
  '2 sèries × 20 s per direcció', null, 'none', null, null, true
),
(
  '22222222-0007-4000-8000-000000000003', 'canell', 3, 1,
  'Desviació radial i cubital controlada', 'Desviación radial y cubital controlada', 'Controlled Radial/Ulnar Deviation', 'Déviation radiale et cubitale',
  'Millora la precisió articular lateral del canell.', 'Mejora la precisión articular lateral de la muñeca.', 'Restores lateral wrist mobility with control.', 'Restaure la mobilité latérale du poignet.',
  'Avantbraç recolzat sobre una taula; mou només la mà amunt i avall.', 'Antebrazo apoyado en mesa; mueve solo la mano arriba y abajo.', 'Forearm supported on table; lift hand gently up and down.', 'Avant-bras posé, levez la main avec contrôle.',
  '3 sèries × 12 repeticions', null, 'none', null, null, true
),
(
  '22222222-0007-4000-8000-000000000004', 'canell', 4, 1,
  'Enfortiment excèntric d''avantbraç', 'Fortalecimiento excéntrico de antebrazo', 'Eccentric Wrist Strengthening', 'Renforcement excentrique avant-bras',
  'Ideal per epicondilitis o recuperació de força funcional.', 'Ideal para epicondilitis y recuperación funcional.', 'Key for tendon rehab and functional grip recovery.', 'Clé pour tendinites et force fonctionnelle.',
  'Amb un pes lleuger (0,5-1 kg), baixa el canell molt lentament en 4 segons.', 'Con peso ligero (0,5-1 kg), baja la muñeca lentamente en 4 s.', 'Using 0.5–1 kg weight, lower the wrist slowly over 4 seconds.', 'Avec 0,5 à 1 kg, descendez le poignet en 4 secondes.',
  '3 sèries × 10 repeticions', null, 'none', null, null, true
),
(
  '22222222-0007-4000-8000-000000000005', 'canell', 5, 1,
  'Força d''agafament i pronosupinació', 'Fuerza de agarre y pronosupinación', 'Grip Strength & Pronation/Supination', 'Force de préhension et pronosupination',
  'Retorn complet a la càrrega de la mà i el canell.', 'Retorno completo a la carga de mano y muñeca.', 'Full return to hand and wrist loading.', 'Retour complet à la charge du poignet.',
  'Prem una pilota tova 5 s i alterna rotacions lentes d''avantbraç.', 'Aprieta una pelota blanda 5 s y alterna giros de antebrazo.', 'Squeeze soft ball 5 s and perform controlled forearm rotations.', 'Serrez une balle douce 5 s puis tournez l''avant-bras.',
  '3 sèries × 10 repeticions', null, 'none', null, null, true
)
on conflict (id) do nothing;
