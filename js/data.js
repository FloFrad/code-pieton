/* Contenu pédagogique : catégories, leçons et questions. */
var CATEGORIES = [
  { id: 'trottoir', name: 'Sur le trottoir', icon: '🚶', color: '#43a047' },
  { id: 'traverser', name: 'Traverser la rue', icon: '🦓', color: '#1e88e5' },
  { id: 'feux', name: 'Les feux', icon: '🚦', color: '#e53935' },
  { id: 'panneaux', name: 'Les panneaux', icon: '🛑', color: '#fb8c00' },
  { id: 'visible', name: 'Bien se faire voir', icon: '🦺', color: '#f9a825' },
  { id: 'pieges', name: 'Attention aux pièges', icon: '⚠️', color: '#8e24aa' }
];

/* Petits raccourcis pour les scènes */
var KID_EDGE = { x: 120, y: 143 };
var KID_SIDE = { x: 60, y: 146 };

var LESSONS = {
  trottoir: [
    { title: 'Le trottoir est pour les piétons', text: 'La route, c’est pour les voitures. Le trottoir, c’est pour moi, le piéton. Je marche toujours sur le trottoir.', img: { walk: { kid: 'house', check: true } } },
    { title: 'Je marche du côté des maisons', text: 'Sur le trottoir, je reste du côté des maisons, loin du bord de la route. Comme ça, je suis plus loin des voitures.', img: { walk: { kid: 'house', check: true } } },
    { title: 'Je donne la main', text: 'Quand je suis avec un adulte, je lui donne la main. L’adulte marche du côté de la route, et moi du côté des maisons.', img: { walk: { kid: 'house', adult: true } } },
    { title: 'Pas de trottoir ?', text: 'S’il n’y a pas de trottoir, je marche avec un adulte, tout au bord de la route, du côté gauche. Je vois ainsi les voitures arriver en face de moi.', img: { street: { noSidewalk: true, kid: { x: 70, y: 112, walk: true }, cars: [{ lane: 't', x: 200 }] } } },
    { title: 'Attention aux sorties de garage', text: 'Une voiture peut sortir d’un garage ou d’un parking et traverser le trottoir. Je regarde, j’écoute, et je la laisse passer.', img: { walk: { garage: true, kid: 'house' } } }
  ],
  traverser: [
    { title: 'Je traverse au passage piéton', text: 'Le passage piéton, ce sont les grandes bandes blanches sur la route. C’est là que je traverse.', img: { street: { zebra: true, kid: KID_EDGE, check: { x: 120, y: 74 } } } },
    { title: 'Je m’arrête au bord du trottoir', text: 'Avant de traverser, je m’arrête au bord du trottoir. Je ne mets pas les pieds sur la route.', img: { street: { zebra: true, kid: KID_EDGE } } },
    { title: 'Gauche, droite, gauche !', text: 'Je regarde à gauche, puis à droite, puis encore à gauche. Si aucune voiture n’arrive, je peux traverser.', img: { street: { zebra: true, kid: { x: 120, y: 143, say: '👀' }, cars: [{ lane: 'b', x: 20 }, { lane: 't', x: 220 }] } } },
    { title: 'Je traverse tout droit, sans courir', text: 'Je traverse en marchant, tout droit, sans m’arrêter au milieu. Je continue de regarder les voitures.', img: { street: { zebra: true, kid: { x: 120, y: 104, walk: true }, arrow: { x1: 108, y1: 112, x2: 108, y2: 64 } } } },
    { title: 'Le conducteur m’a-t-il vu ?', text: 'J’attends que la voiture soit complètement arrêtée. Je regarde le conducteur pour être sûr qu’il m’a vu.', img: { street: { zebra: true, kid: KID_EDGE, cars: [{ lane: 'b', x: 70 }] } } }
  ],
  feux: [
    { title: 'Le bonhomme rouge', text: 'Quand le petit bonhomme est rouge, je m’arrête et j’attends sur le trottoir.', img: { light: 'red' } },
    { title: 'Le bonhomme vert', text: 'Quand le petit bonhomme est vert, je peux traverser. Mais je regarde quand même à gauche et à droite !', img: { light: 'green' } },
    { title: 'Le feu des voitures', text: 'Le feu avec trois couleurs est pour les voitures. Moi, je regarde le feu avec le petit bonhomme.', img: { carlight: 'green' } },
    { title: 'Le bouton d’appel', text: 'Parfois, il y a un bouton sur le poteau. J’appuie une fois, puis j’attends patiemment le bonhomme vert.', img: { emoji: '🔘⏳🚦' } },
    { title: 'Les voitures qui tournent', text: 'Même quand le bonhomme est vert, une voiture peut tourner. Je regarde bien avant de traverser.', img: { street: { zebra: true, light: 'green', kid: KID_EDGE, cars: [{ lane: 'b', x: 60, blink: true }] } } }
  ],
  panneaux: [
    { title: 'Les formes des panneaux', text: 'Triangle rouge : attention danger ! Rond rouge : c’est interdit. Rond bleu : c’est obligatoire. Carré bleu : une information.', img: { signs: ['danger', 'interdit', 'chemin', 'bleu'] } },
    { title: 'Le passage piéton', text: 'Ce panneau carré bleu montre l’endroit où il y a un passage piéton. C’est là que je traverse.', img: { sign: 'bleu' } },
    { title: 'Attention, passage piéton', text: 'Ce triangle dit aux conducteurs : attention, un passage piéton arrive bientôt, ralentissez !', img: { sign: 'danger' } },
    { title: 'Attention, enfants', text: 'Ce triangle dit aux conducteurs : attention, il y a souvent des enfants ici, par exemple près d’une école.', img: { sign: 'enfants' } },
    { title: 'Interdit aux piétons', text: 'Rond avec un bord rouge et un piéton : les piétons n’ont pas le droit de passer ici.', img: { sign: 'interdit' } },
    { title: 'Chemin pour piétons', text: 'Rond bleu avec un piéton blanc : ce chemin est réservé aux piétons.', img: { sign: 'chemin' } },
    { title: 'Le stop', text: 'Le panneau STOP oblige les voitures à s’arrêter complètement. Mais je vérifie toujours qu’elles sont bien arrêtées !', img: { sign: 'stop' } }
  ],
  visible: [
    { title: 'Des couleurs qui se voient', text: 'Je m’habille avec des couleurs claires ou vives : jaune, orange, blanc. Les conducteurs me voient de loin.', img: { emoji: '👕🟡🟠' } },
    { title: 'Le gilet jaune', text: 'La nuit, ou quand il pleut, je porte un gilet jaune qui brille dans la lumière des phares.', img: { street: { night: true, kid: { x: 120, y: 143, vest: true, glow: true }, cars: [{ lane: 'b', x: 40 }] } } },
    { title: 'Les bandes qui brillent', text: 'Les bandes réfléchissantes sur mon cartable et mon manteau brillent la nuit. Les voitures me voient mieux.', img: { emoji: '🎒✨' } },
    { title: 'Je ne me cache pas', text: 'Si je suis caché derrière une voiture garée, un camion ou un buisson, les conducteurs ne peuvent pas me voir.', img: { street: { parked: true, parkedX: [40, 96, 170, 226], kid: { x: 68, y: 140 }, cars: [{ lane: 't', x: 200 }] } } },
    { title: 'La nuit, c’est plus difficile', text: 'La nuit, quand il pleut ou qu’il y a du brouillard, les conducteurs voient moins bien. Je fais encore plus attention.', img: { emoji: '🌙🌧️🌫️' } }
  ],
  pieges: [
    { title: 'Le bus', text: 'J’attends le bus loin du bord du trottoir. Quand je descends, j’attends que le bus soit reparti avant de traverser.', img: { street: { bus: { x: 150 }, kid: { x: 100, y: 146 }, zebra: false } } },
    { title: 'Les voitures garées', text: 'Je ne traverse jamais entre deux voitures garées : les conducteurs ne me voient pas et je ne vois pas les voitures arriver.', img: { street: { parked: true, parkedX: [40, 96, 170, 226], kid: { x: 133, y: 128 }, cross: { x: 133, y: 70 } } } },
    { title: 'La voiture recule', text: 'Des petites lumières blanches allumées à l’arrière d’une voiture ? Elle va reculer ! Je reste loin.', img: { car: { reverse: true } } },
    { title: 'Le clignotant', text: 'Une lumière orange qui clignote sur une voiture ? Elle va tourner. Je fais attention.', img: { car: { blink: true } } },
    { title: 'Le ballon', text: 'Si mon ballon part sur la route, je ne cours pas après. Je demande à un adulte de le chercher.', img: { street: { ball: { x: 150, y: 100 }, kid: KID_EDGE, cars: [{ lane: 'b', x: 40, motion: true }] } } },
    { title: 'En voiture', text: 'En voiture, je m’attache avec la ceinture, sur mon rehausseur. Je descends toujours du côté du trottoir.', img: { emoji: '🚗💺✅' } }
  ]
};

/* Questions : a = réponses, c = indice de la bonne réponse (0 par défaut), ex = explication. */
var QUESTIONS = [
  /* ---- Sur le trottoir ---- */
  { cat: 'trottoir', q: 'Où dois-tu marcher dans la rue ?', a: ['Sur le trottoir', 'Au milieu de la route', 'Sur la piste des voitures'], ex: 'Le trottoir est fait pour les piétons. La route, c’est pour les voitures.', img: { walk: { kid: 'house' } } },
  { cat: 'trottoir', q: 'Sur le trottoir, de quel côté vaut-il mieux marcher ?', a: ['Du côté des maisons', 'Tout au bord de la route', 'En équilibre sur la bordure'], ex: 'Du côté des maisons, je suis plus loin des voitures.', img: { walk: { kid: 'edge' } } },
  { cat: 'trottoir', q: 'Tu marches dans la rue avec Papa. Que fais-tu ?', a: ['Je lui donne la main', 'Je cours devant lui', 'Je marche loin derrière'], ex: 'Je donne la main à l’adulte. Il me protège.', img: { walk: { kid: 'house', adult: true } } },
  { cat: 'trottoir', q: 'Il n’y a pas de trottoir. Où marches-tu, avec un adulte ?', a: ['Au bord gauche de la route, face aux voitures', 'Au milieu de la route', 'Au bord droit, dos aux voitures'], ex: 'Sur le bord gauche, je vois les voitures arriver en face de moi.', img: { street: { noSidewalk: true, kid: { x: 70, y: 112, walk: true }, cars: [{ lane: 't', x: 200 }] } } },
  { cat: 'trottoir', q: 'Une voiture sort d’un garage devant toi. Que fais-tu ?', a: ['Je m’arrête et je la laisse passer', 'Je passe vite devant', 'Je continue sans regarder'], ex: 'Le conducteur ne me voit peut-être pas. Je m’arrête et j’attends.', img: { walk: { garage: true, kid: 'house' } } },
  { cat: 'trottoir', q: 'Peux-tu jouer au ballon sur le trottoir, près de la route ?', a: ['Non, c’est dangereux', 'Oui, si je fais attention', 'Oui, si personne ne me voit'], ex: 'Le ballon peut partir sur la route. On joue au parc ou dans la cour.', img: { walk: { kid: 'edge', ball: true, cross: true } } },
  { cat: 'trottoir', q: 'Ton lacet est défait. Où le refais-tu ?', a: ['Sur le trottoir, loin de la route', 'Au milieu du passage piéton', 'Sur la route'], ex: 'Je m’arrête dans un endroit sûr, loin de la route.', img: { emoji: '👟🎀' } },
  { cat: 'trottoir', q: 'Un copain te pousse pour rire sur le trottoir. Est-ce une bonne idée ?', a: ['Non, on ne se bouscule pas près de la route', 'Oui, c’est rigolo'], keep: true, ex: 'En se bousculant, on peut tomber sur la route.', img: { emoji: '🙅‍♂️🤸' } },
  { cat: 'trottoir', q: 'Tu promènes ton chien. Où doit-il marcher ?', a: ['En laisse, du côté des maisons', 'Sans laisse, où il veut', 'Du côté de la route'], ex: 'Mon chien reste en laisse, loin des voitures.', img: { walk: { kid: 'house', dog: true } } },

  /* ---- Traverser ---- */
  { cat: 'traverser', q: 'Où traverses-tu la rue ?', a: ['Au passage piéton', 'Entre deux voitures garées', 'Dans un virage'], ex: 'Le passage piéton, avec ses bandes blanches, est l’endroit prévu pour traverser.', img: { street: { zebra: true, kid: KID_EDGE } } },
  { cat: 'traverser', q: 'Avant de traverser, que fais-tu d’abord ?', a: ['Je m’arrête au bord du trottoir', 'Je cours très vite', 'Je ferme les yeux'], ex: 'Je m’arrête au bord du trottoir pour bien regarder.', img: { street: { zebra: true, kid: KID_EDGE } } },
  { cat: 'traverser', q: 'Comment regardes-tu avant de traverser ?', a: ['À gauche, à droite, puis encore à gauche', 'Seulement devant moi', 'Seulement vers le ciel'], ex: 'Gauche, droite, gauche : je vérifie qu’aucune voiture n’arrive.', img: { street: { zebra: true, kid: { x: 120, y: 143, say: '👀' } } } },
  { cat: 'traverser', q: 'Comment traverses-tu la rue ?', a: ['En marchant, tout droit', 'En courant en zigzag', 'En m’arrêtant au milieu'], ex: 'Je marche tout droit, sans courir, pour ne pas tomber.', img: { street: { zebra: true, kid: { x: 120, y: 104, walk: true } } } },
  { cat: 'traverser', q: 'Une voiture arrive. Que fais-tu ?', a: ['J’attends qu’elle soit passée ou arrêtée', 'Je cours devant elle', 'Je traverse en lui faisant coucou'], ex: 'Les voitures vont vite et ne peuvent pas s’arrêter d’un coup.', img: { street: { zebra: true, kid: KID_EDGE, cars: [{ lane: 'b', x: 40, motion: true }] } } },
  { cat: 'traverser', q: 'Pendant que tu traverses, que fais-tu ?', a: ['Je continue de regarder les voitures', 'Je regarde un écran', 'Je joue avec mon copain'], ex: 'Je reste attentif jusqu’à l’autre trottoir.', img: { street: { zebra: true, kid: { x: 120, y: 104, walk: true, say: '👀' } } } },
  { cat: 'traverser', q: 'Tu as un casque de musique sur les oreilles. Que fais-tu pour traverser ?', a: ['Je l’enlève pour bien entendre les voitures', 'Je monte le son', 'Je garde les yeux fermés'], ex: 'J’ai besoin de mes yeux ET de mes oreilles pour traverser.', img: { emoji: '🎧❌👂' } },
  { cat: 'traverser', q: 'Il n’y a pas de passage piéton. Que fais-tu ?', a: ['Je demande à un adulte de m’aider', 'Je traverse en courant n’importe où', 'Je passe entre les voitures garées'], ex: 'Un adulte m’aide à trouver un endroit où on voit bien les voitures.', img: { street: { kid: KID_EDGE, adult: { x: 96, y: 146, hand: 114 } } } },
  { cat: 'traverser', q: 'Ta casquette tombe au milieu de la route. Que fais-tu ?', a: ['Je finis de traverser et je demande à un adulte', 'Je m’arrête pour la ramasser', 'Je fais demi-tour en courant'], ex: 'Je ne m’arrête jamais sur la route. Un adulte la récupérera quand il n’y aura pas de danger.', img: { street: { zebra: true, kid: { x: 120, y: 75, walk: true }, emoji: [{ e: '🧢', x: 130, y: 104, s: 14 }] } } },
  { cat: 'traverser', q: 'Est-ce que les voitures peuvent s’arrêter d’un coup ?', a: ['Non, il leur faut de la place pour freiner', 'Oui, tout de suite'], keep: true, ex: 'Une voiture qui roule a besoin de plusieurs mètres pour s’arrêter.', img: { street: { cars: [{ lane: 'b', x: 110, motion: true }] } } },

  /* ---- Feux ---- */
  { cat: 'feux', q: 'Le petit bonhomme est rouge. Que fais-tu ?', a: ['J’attends sur le trottoir', 'Je traverse en courant', 'Je traverse si mes copains traversent'], ex: 'Bonhomme rouge : je m’arrête et j’attends.', img: { light: 'red' } },
  { cat: 'feux', q: 'Le petit bonhomme est vert. Que fais-tu ?', a: ['Je regarde quand même, puis je traverse', 'Je traverse les yeux fermés', 'J’attends qu’il devienne rouge'], ex: 'Bonhomme vert : je peux traverser, mais je regarde toujours.', img: { light: 'green' } },
  { cat: 'feux', q: 'Pour qui est ce feu à trois couleurs ?', a: ['Pour les voitures', 'Pour les piétons', 'Pour les oiseaux'], ex: 'Le feu à trois couleurs est pour les voitures. Les piétons ont le feu avec un bonhomme.', img: { carlight: 'orange' } },
  { cat: 'feux', q: 'Pour qui est ce feu avec un petit bonhomme ?', a: ['Pour les piétons', 'Pour les voitures', 'Pour les trains'], ex: 'C’est le feu des piétons, donc mon feu à moi !', img: { light: 'off' } },
  { cat: 'feux', q: 'Le bonhomme devient rouge quand tu es au milieu de la rue. Que fais-tu ?', a: ['Je finis de traverser sans traîner', 'Je m’arrête au milieu', 'Je fais demi-tour en courant'], ex: 'Je continue calmement jusqu’au trottoir d’en face.', img: { street: { zebra: true, light: 'red', kid: { x: 120, y: 98, walk: true } } } },
  { cat: 'feux', q: 'Le bonhomme est vert, mais une voiture tourne vers le passage. Que fais-tu ?', a: ['J’attends qu’elle passe', 'Je traverse vite devant elle', 'Je traverse en criant'], ex: 'Même au vert, je laisse passer une voiture qui ne s’arrête pas.', img: { street: { zebra: true, light: 'green', kid: KID_EDGE, cars: [{ lane: 'b', x: 60, blink: true }] } } },
  { cat: 'feux', q: 'Ton copain traverse alors que le bonhomme est rouge. Que fais-tu ?', a: ['Je reste et j’attends le vert', 'Je le suis', 'Je cours pour le rattraper'], ex: 'Je ne suis pas les autres : je respecte le feu.', img: { street: { zebra: true, light: 'red', kid: KID_EDGE, kids: [{ x: 120, y: 143 }, { x: 128, y: 100, walk: true, shirt: '#26a69a' }] } } },
  { cat: 'feux', q: 'Il y a un bouton sur le poteau du feu. Que fais-tu ?', a: ['J’appuie et j’attends le bonhomme vert', 'J’appuie et je traverse tout de suite', 'J’appuie cent fois pour jouer'], ex: 'Le bouton demande le vert. Il faut ensuite attendre un peu.', img: { emoji: '🔘🚦' } },
  { cat: 'feux', q: 'Quelle couleur veut dire « stop, j’attends » ?', a: ['Rouge', 'Vert', 'Bleu'], ex: 'Rouge veut dire : on s’arrête.', img: { emoji: '🔴🟢🔵' } },
  { cat: 'feux', q: 'Le feu des voitures est vert. Peux-tu traverser ?', a: ['Non, les voitures vont passer', 'Oui, c’est vert'], keep: true, ex: 'Si le feu des voitures est vert, ce sont elles qui passent. J’attends !', img: { carlight: 'green' } },

  /* ---- Panneaux ---- */
  { cat: 'panneaux', q: 'Que veut dire ce panneau ?', a: ['Ici, il y a un passage piéton', 'Interdit aux piétons', 'Attention, travaux'], ex: 'Le carré bleu avec un piéton indique un passage piéton.', img: { sign: 'bleu' } },
  { cat: 'panneaux', q: 'Que veut dire ce panneau ?', a: ['Attention, un passage piéton arrive', 'Ici, on peut courir', 'Parking pour les piétons'], ex: 'Le triangle prévient les conducteurs d’un danger : un passage piéton.', img: { sign: 'danger' } },
  { cat: 'panneaux', q: 'Que veut dire ce panneau ?', a: ['Attention, il y a souvent des enfants', 'Aire de jeux ouverte', 'Interdit aux enfants'], ex: 'Il prévient les conducteurs : des enfants passent souvent ici, près des écoles par exemple.', img: { sign: 'enfants' } },
  { cat: 'panneaux', q: 'Que veut dire ce panneau ?', a: ['Les piétons n’ont pas le droit de passer', 'Chemin pour les piétons', 'Passage piéton'], ex: 'Le rond rouge veut dire « interdit ». Ici, interdit aux piétons.', img: { sign: 'interdit' } },
  { cat: 'panneaux', q: 'Que veut dire ce panneau ?', a: ['Chemin réservé aux piétons', 'Interdit aux piétons', 'Attention, enfants'], ex: 'Le rond bleu veut dire « obligatoire » : ce chemin est pour les piétons.', img: { sign: 'chemin' } },
  { cat: 'panneaux', q: 'Que doivent faire les voitures devant ce panneau ?', a: ['S’arrêter complètement', 'Accélérer', 'Klaxonner'], ex: 'STOP : les voitures doivent s’arrêter. Je vérifie quand même qu’elles sont arrêtées.', img: { sign: 'stop' } },
  { cat: 'panneaux', q: 'Un panneau en forme de triangle rouge veut dire…', a: ['Attention, danger', 'C’est obligatoire', 'C’est la sortie'], ex: 'Le triangle rouge prévient d’un danger.', img: { signs: ['danger', 'enfants'] } },
  { cat: 'panneaux', q: 'Un panneau rond avec un bord rouge veut dire…', a: ['C’est interdit', 'C’est permis', 'C’est un jeu'], ex: 'Rond avec un bord rouge (ou tout rouge) : c’est une interdiction.', img: { signs: ['interdit', 'sensinterdit'] } },
  { cat: 'panneaux', q: 'Quel panneau montre l’endroit où traverser ?', a: ['Le carré bleu avec le piéton', 'Le rond rouge', 'Le stop'], ex: 'Le carré bleu avec le piéton indique le passage piéton.', img: { signs: ['bleu', 'sensinterdit', 'stop'] } },
  { cat: 'panneaux', q: 'Ce panneau « Zone 30 » dit aux voitures de…', a: ['Rouler doucement', 'Rouler très vite', 'Se garer'], ex: 'Dans une zone 30, les voitures roulent doucement, souvent près des écoles.', img: { sign: 'zone30' } },

  /* ---- Bien se faire voir ---- */
  { cat: 'visible', q: 'La nuit, quel vêtement t’aide à être vu ?', a: ['Un gilet jaune qui brille', 'Un manteau noir', 'Un déguisement de ninja'], ex: 'Le gilet jaune réfléchissant brille dans la lumière des phares.', img: { emoji: '🦺🌙' } },
  { cat: 'visible', q: 'Pourquoi mettre des bandes qui brillent sur ton cartable ?', a: ['Pour que les voitures me voient dans le noir', 'Pour faire du bruit', 'Pour aller plus vite'], ex: 'Les bandes réfléchissantes renvoient la lumière des phares.', img: { emoji: '🎒✨' } },
  { cat: 'visible', q: 'Quand les conducteurs voient-ils moins bien les piétons ?', a: ['La nuit, sous la pluie ou dans le brouillard', 'Toujours très bien', 'Seulement le mercredi'], ex: 'Dans le noir, la pluie ou le brouillard, on voit beaucoup moins bien.', img: { emoji: '🌙🌧️🌫️' } },
  { cat: 'visible', q: 'La nuit, quel enfant la voiture voit-elle le mieux ?', a: ['Celui avec le gilet jaune', 'Celui habillé en noir', 'Les deux pareil'], ex: 'Le gilet jaune se voit de très loin. Les vêtements sombres disparaissent dans le noir.', img: { street: { night: true, kids: [{ x: 80, y: 143, vest: true, glow: true }, { x: 160, y: 143, shirt: '#222', opacity: '.35' }], cars: [{ lane: 'b', x: 30 }] } } },
  { cat: 'visible', q: 'Tu es caché derrière une voiture garée. Le conducteur qui arrive te voit-il ?', a: ['Non, il ne peut pas me voir', 'Oui, il voit à travers les voitures'], keep: true, ex: 'Les voitures garées me cachent. Je ne traverse jamais entre elles.', img: { street: { parked: true, parkedX: [40, 96, 170, 226], kid: { x: 68, y: 140 }, cars: [{ lane: 't', x: 200, motion: true }] } } },
  { cat: 'visible', q: 'Tu es tout près d’un gros camion. Le chauffeur te voit-il ?', a: ['Peut-être pas : je m’éloigne du camion', 'Oui, toujours', 'Oui, si je fais coucou'], ex: 'Autour d’un camion, il y a des « angles morts » : des endroits où le chauffeur ne voit rien.', img: { emoji: '🚚👀❓' } },
  { cat: 'visible', q: 'Quelles couleurs se voient le mieux ?', a: ['Les couleurs claires et vives', 'Les couleurs sombres', 'Le noir'], ex: 'Jaune, orange, blanc : les conducteurs me voient de loin.', img: { emoji: '🟡🟠⚪' } },
  { cat: 'visible', q: 'Ta capuche te cache les yeux. Que fais-tu avant de traverser ?', a: ['Je la relève pour bien voir', 'Je traverse comme ça', 'Je ferme les yeux'], ex: 'Je dois bien voir à gauche et à droite.', img: { emoji: '🧥👀' } },
  { cat: 'visible', q: 'La nuit, une lampe de poche sert à…', a: ['Voir et être vu', 'Rien du tout', 'Faire peur aux voitures'], ex: 'Une lumière m’aide à voir le chemin et à être vu par les conducteurs.', img: { emoji: '🔦🌙' } },

  /* ---- Pièges ---- */
  { cat: 'pieges', q: 'Ton ballon roule sur la route. Que fais-tu ?', a: ['Je ne cours pas, je demande à un adulte', 'Je cours le chercher', 'Je saute pour le rattraper'], ex: 'Je ne cours jamais après un ballon sur la route. Un adulte ira le chercher.', img: { street: { ball: { x: 150, y: 100 }, kid: KID_EDGE, cars: [{ lane: 'b', x: 40, motion: true }] } } },
  { cat: 'pieges', q: 'Une voiture a des petites lumières blanches allumées à l’arrière. Que va-t-elle faire ?', a: ['Reculer', 'S’envoler', 'Dormir'], ex: 'Les lumières blanches à l’arrière s’allument quand la voiture recule.', img: { car: { reverse: true } } },
  { cat: 'pieges', q: 'Une voiture a une lumière orange qui clignote. Que va-t-elle faire ?', a: ['Tourner', 'Faire la fête', 'S’arrêter pour toujours'], ex: 'C’est le clignotant : la voiture va tourner.', img: { car: { blink: true } } },
  { cat: 'pieges', q: 'Tu descends du bus et tu veux traverser. Que fais-tu ?', a: ['J’attends que le bus soit reparti', 'Je passe devant le bus', 'Je passe derrière le bus'], ex: 'Le bus me cache, et il cache les voitures. J’attends qu’il parte pour bien voir.', img: { street: { bus: { x: 150 }, kid: { x: 100, y: 146 } } } },
  { cat: 'pieges', q: 'Où attends-tu le bus ?', a: ['Sur le trottoir, loin du bord', 'Tout au bord de la route', 'Sur la route'], ex: 'Je reste loin du bord, le bus arrive tout près du trottoir.', img: { street: { kid: { x: 160, y: 148 }, emoji: [{ e: '🚏', x: 200, y: 128, s: 20 }] } } },
  { cat: 'pieges', q: 'Dans un parking, que fais-tu ?', a: ['Je donne la main et je fais attention aux voitures', 'Je cours entre les voitures', 'Je joue à cache-cache'], ex: 'Dans un parking, les voitures bougent dans tous les sens et peuvent reculer.', img: { emoji: '🅿️🚗🤝' } },
  { cat: 'pieges', q: 'Un copain t’appelle de l’autre côté de la rue. Que fais-tu ?', a: ['Je m’arrête et je traverse prudemment au passage', 'Je cours le rejoindre', 'Je traverse sans regarder'], ex: 'Même si je suis pressé, je respecte les règles pour traverser.', img: { street: { zebra: true, kid: KID_EDGE, emoji: [{ e: '🙋', x: 60, y: 44, s: 18 }] } } },
  { cat: 'pieges', q: 'En voiture, de quel côté descends-tu ?', a: ['Du côté du trottoir', 'Du côté de la route', 'Par le toit'], ex: 'Du côté du trottoir, je suis à l’abri des voitures qui passent.', img: { emoji: '🚗🚪➡️🚶' } },
  { cat: 'pieges', q: 'En voiture, que dois-tu toujours faire ?', a: ['M’attacher avec la ceinture', 'Me mettre debout', 'Ouvrir la portière en roulant'], ex: 'La ceinture me protège. Je suis assis sur mon rehausseur.', img: { emoji: '🚗💺✅' } },
  { cat: 'pieges', q: 'Certaines voitures ne font presque pas de bruit. Que fais-tu ?', a: ['Je regarde bien avec mes yeux', 'J’écoute seulement', 'Je traverse sans regarder'], ex: 'Les voitures électriques sont très silencieuses : il faut bien regarder !', img: { emoji: '🔌🚗🤫' } }
];

/* Panneaux pour le jeu de mémoire */
var MEMO_SIGNS = [
  { id: 'bleu', name: 'Passage piéton' },
  { id: 'danger', name: 'Attention passage piéton' },
  { id: 'enfants', name: 'Attention enfants' },
  { id: 'interdit', name: 'Interdit aux piétons' },
  { id: 'chemin', name: 'Chemin pour piétons' },
  { id: 'stop', name: 'Stop' },
  { id: 'sensinterdit', name: 'Sens interdit' },
  { id: 'zone30', name: 'Zone 30' }
];

var LEVELS = [
  { min: 0, name: 'Petit piéton', icon: '🐣' },
  { min: 300, name: 'Piéton malin', icon: '🦊' },
  { min: 800, name: 'Piéton expert', icon: '🦉' },
  { min: 1600, name: 'Super piéton', icon: '🦸' },
  { min: 3000, name: 'Légende de la rue', icon: '👑' }
];

var BADGES = [
  { id: 'lesson', icon: '📖', name: 'Première leçon', desc: 'Lire toutes les leçons d’une catégorie' },
  { id: 'quiz', icon: '✏️', name: 'Premier quiz', desc: 'Terminer un quiz de révision' },
  { id: 'allcats', icon: '🌈', name: 'Touche-à-tout', desc: 'Avoir au moins 1 étoile partout' },
  { id: 'stars', icon: '⭐', name: 'Champion des étoiles', desc: '3 étoiles dans toutes les catégories' },
  { id: 'permis', icon: '🪪', name: 'Permis piéton', desc: 'Réussir l’examen' },
  { id: 'perfect', icon: '💯', name: 'Sans faute', desc: 'Réussir l’examen avec 20/20' },
  { id: 'chrono', icon: '⚡', name: 'Rapide comme l’éclair', desc: 'Faire 150 points au Défi chrono' },
  { id: 'traverse', icon: '🦓', name: 'As de la traversée', desc: 'Finir le jeu « Traverse la rue »' },
  { id: 'memo', icon: '🐘', name: 'Mémoire d’éléphant', desc: 'Finir le Mémo des panneaux' },
  { id: 'rich', icon: '💰', name: 'Collectionneur', desc: 'Gagner 1000 points' }
];
