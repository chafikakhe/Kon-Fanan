export const landingLanguages = [
  { value: "en", label: "English", lang: "en" },
  { value: "fr", label: "Français", lang: "fr" },
  { value: "ary-Latn", label: "Darija + Français", lang: "fr" },
] as const;

export type LandingLanguage = (typeof landingLanguages)[number]["value"];

export function isLandingLanguage(
  value: string | null,
): value is LandingLanguage {
  return landingLanguages.some((language) => language.value === value);
}

const french = {
  title: "Apprends. Comprends. Réussis.",
  languageLabel: "Langue",
  homeLabel: "motafawiq.ma, accueil",
  nav: {
    label: "Navigation principale",
    open: "Ouvrir le menu",
    close: "Fermer le menu",
    showAll: "Afficher tous les liens",
    team: "L’équipe",
    courses: "Les cours",
    packs: "Les packs",
    signIn: "Connexion",
  },
  hero: {
    kicker: "DU COLLÈGE AU LYCÉE, LE DÉCLIC COMMENCE ICI",
    heading: [
      "Je ne suis pas ton prof. Je suis ton ami,",
      "du jour où tu nous rejoins",
      "jusqu’au jour des résultats.",
    ] as [string, string, string],
    intro: "Des cours qui éclairent. Des profs qui t’accompagnent.",
    support: "Un avenir qui se construit, à ton rythme.",
    start: "Commencer",
    levels: "Choisis ton niveau",
    loading: "Chargement des niveaux…",
    error: "Impossible de charger les niveaux.",
    retry: "Réessayer",
    empty: "Les niveaux seront bientôt disponibles.",
    footnote: "Tes idées vont plus loin que tu ne le penses.",
    sticker: "À TOI DE JOUER",
    caption: "APPRENDRE ENSEMBLE. AVANCER VRAIMENT.",
  },
  connections: {
    label: "Apprendre ensemble avec Motafawiq",
    teacher: "Les profs",
    students: "Les élèves",
    playVideo: "Lire la vidéo de fond",
    pauseVideo: "Mettre la vidéo de fond en pause",
  },
  team: {
    heading: "L’équipe",
    note: "Profils et portraits fictifs",
    shuffle: "Mélanger",
    tidy: "Ranger",
  },
  subjects: {
    kicker: "LA CURIOSITÉ N’A PAS DE LIMITES",
    heading: "UNE MATIÈRE.",
    subheading: "MILLE DÉCOUVERTES.",
    range: "De la 1ère année collège à la 2ème année bac.",
    maths: "Mathématiques",
    physics: "Physique-chimie",
    french: "Français",
    philosophy: "Philosophie",
    link: "Ouvre le champ des possibles",
    footnote:
      "Choisis ton niveau pour découvrir ses matières et ses cours sans créer de compte.",
  },
  method: {
    kicker: "REGARDER. ESSAYER. PROGRESSER.",
    heading: "LA MÉTHODE",
    intro: "Tu n’as pas à tout comprendre du premier coup.",
    support: "Tu as juste besoin du bon accompagnement.",
    cards: {
      video: {
        title: "Comprendre en vidéo",
        description:
          "Le cours expliqué simplement, à revoir autant que tu en as besoin.",
      },
      study: {
        title: "S’entraîner à son rythme",
        description:
          "Des exercices liés à chaque leçon. Prends le temps de trouver ta voie.",
      },
      together: {
        title: "Avancer avec son prof",
        description:
          "Envoie ton travail et reçois un retour pour savoir comment progresser.",
      },
    },
  },
  challenge: {
    kicker: "UN PEU DE CURIOSITÉ, BEAUCOUP D’ÉLAN",
    heading: "RELÈVE LE DÉFI",
    intro: "Challenges, concours et séances en direct.",
    support: "Ce que tu apprends prend une nouvelle dimension.",
    start: "C’est parti",
    studyAlt: "Un cahier ouvert pour s’entraîner",
    live: "On se retrouve en direct.",
    teacher: "Avec ton professeur.",
    groupAlt: "Apprendre avec ses camarades",
  },
  steps: {
    kicker: "ET SI ON COMMENÇAIT ?",
    heading: "UN PARCOURS",
    subheading: "TOUT SIMPLE.",
    items: [
      {
        title: "Choisis ton pack",
        description: "Découvre les packs et choisis celui qui te correspond.",
      },
      {
        title: "Sélectionne tes matières",
        description: "Indique ton niveau et retrouve les matières disponibles.",
      },
      {
        title: "Crée ton compte",
        description:
          "Renseigne tes informations et ton WhatsApp pour la validation.",
      },
    ],
  },
  cta: {
    imageAlt: "Un espace de travail prêt pour apprendre",
    kicker: "LE PROCHAIN CHAPITRE, C’EST LE TIEN.",
    heading: "PRÊT À FAIRE",
    subheading: "LE DÉCLIC ?",
    explore: "Explorer les cours",
  },
  footer: {
    discover: "Découvrir",
    account: "Mon espace",
    drawer: "Tiroir de motafawiq.ma",
    open: "Ouvert",
    closed: "Fermé",
    help: "Tire sur le cordon ou appuie sur Entrée pour ouvrir le tiroir et lancer l’avion en papier. Utilise les flèches pour ajuster l’ouverture et Échap pour fermer.",
    tagline: "Apprendre, comprendre, réussir.",
    privacy: "Confidentialité",
    terms: "Conditions",
    demo: "Explorer la démo",
  },
};

export const landingCopy: Record<LandingLanguage, typeof french> = {
  fr: french,
  en: {
    title: "Learn. Understand. Succeed.",
    languageLabel: "Language",
    homeLabel: "motafawiq.ma, home",
    nav: {
      label: "Main navigation",
      open: "Open menu",
      close: "Close menu",
      showAll: "Show all links",
      team: "Our team",
      courses: "Courses",
      packs: "Packs",
      signIn: "Sign in",
    },
    hero: {
      kicker: "FROM MIDDLE SCHOOL TO HIGH SCHOOL, IT STARTS HERE",
      heading: [
        "I’m not your teacher. I’m your friend,",
        "from the day you join us",
        "until the day you get your results.",
      ],
      intro: "Clear lessons and teachers who guide you.",
      support: "Build your future at your own pace.",
      start: "Get started",
      levels: "Choose your grade",
      loading: "Loading grades…",
      error: "We couldn’t load the grades.",
      retry: "Try again",
      empty: "Grades will be available soon.",
      footnote: "Your ideas can take you further than you think.",
      sticker: "YOUR MOVE",
      caption: "LEARN TOGETHER. MAKE PROGRESS.",
    },
    connections: {
      label: "Learning together with Motafawiq",
      teacher: "Teachers",
      students: "Students",
      playVideo: "Play the background video",
      pauseVideo: "Pause the background video",
    },
    team: {
      heading: "Meet the team at",
      note: "Fictional profiles and portraits",
      shuffle: "Shuffle",
      tidy: "Tidy",
    },
    subjects: {
      kicker: "THERE’S NO LIMIT TO CURIOSITY",
      heading: "ONE SUBJECT.",
      subheading: "SO MUCH TO DISCOVER.",
      range:
        "From the first year of middle school to the final year of high school.",
      maths: "Mathematics",
      physics: "Physics and chemistry",
      french: "French",
      philosophy: "Philosophy",
      link: "Explore courses",
      footnote:
        "Choose your grade to browse its subjects and courses without creating an account.",
    },
    method: {
      kicker: "WATCH. PRACTICE. IMPROVE.",
      heading: "HOW IT WORKS",
      intro: "It’s okay if it takes a few tries to understand something.",
      support: "The right support makes a difference.",
      cards: {
        video: {
          title: "Learn with video",
          description:
            "Simple explanations you can replay as often as you need.",
        },
        study: {
          title: "Practice at your own pace",
          description:
            "Try exercises that go with each lesson and take the time you need.",
        },
        together: {
          title: "Improve with your teacher",
          description: "Send in your work and get feedback on how to improve.",
        },
      },
    },
    challenge: {
      kicker: "PUT YOUR CURIOSITY TO WORK",
      heading: "TAKE ON THE CHALLENGE",
      intro: "Challenges, competitions and live sessions.",
      support: "Put what you learn into practice.",
      start: "Let’s go",
      studyAlt: "An open notebook for practice",
      live: "See you live.",
      teacher: "With your teacher.",
      groupAlt: "Learning together with classmates",
    },
    steps: {
      kicker: "READY TO GET STARTED?",
      heading: "THREE SIMPLE",
      subheading: "STEPS.",
      items: [
        {
          title: "Choose a pack",
          description: "Browse the packs and pick one that suits you.",
        },
        {
          title: "Select your subjects",
          description: "Choose your grade to see the available subjects.",
        },
        {
          title: "Create your account",
          description:
            "Enter your details and WhatsApp number for verification.",
        },
      ],
    },
    cta: {
      imageAlt: "A desk set up for studying",
      kicker: "YOUR NEXT CHAPTER STARTS HERE.",
      heading: "READY TO",
      subheading: "GET STARTED?",
      explore: "Explore courses",
    },
    footer: {
      discover: "Discover",
      account: "My account",
      drawer: "motafawiq.ma drawer",
      open: "Open",
      closed: "Closed",
      help: "Pull the cord or press Enter to open the drawer and launch the paper plane. Use the arrow keys to adjust the opening and Escape to close.",
      tagline: "Learn, understand, succeed.",
      privacy: "Privacy",
      terms: "Terms",
      demo: "Explore the demo",
    },
  },
  "ary-Latn": {
    title: "T3ellem. Fhem. Nje7.",
    languageLabel: "Langue dyal la page",
    homeLabel: "motafawiq.ma, rje3 l’accueil",
    nav: french.nav,
    hero: {
      kicker: "MN COLLÈGE L LYCÉE, KOLCHI KAYBDA HNA",
      heading: [
        "Ana machi ostadk, ana sahbk",
        "mn nhar tdkhol m3ana",
        "htal nhar natija.",
      ],
      intro: "Des cours wad7in w des profs li kay3awnouk.",
      support: "Bni l’avenir dyalk b rythme dyalk.",
      start: "Bda daba",
      levels: "Khtar niveau dyalk",
      loading: "Kan7emlo les niveaux…",
      error: "Ma 9drnach n7emlo les niveaux.",
      retry: "3awed jreb",
      empty: "Les niveaux ghadi ywlliw disponibles 9rib.",
      footnote: "L’afkar dyalk t9der twsslek b3id kter ma kattswwer.",
      sticker: "NOUBA DYALK",
      caption: "NT3ELMO M3A B3DYATNA. NT9EDMO BSSA7.",
    },
    connections: {
      label: "Nt3elmo m3a b3dyatna m3a Motafawiq",
      teacher: "Les profs",
      students: "Tlamd",
      playVideo: "Ch3el vidéo",
      pauseVideo: "7bes vidéo",
    },
    team: french.team,
    subjects: {
      ...french.subjects,
      kicker: "DIMA KAYN CHI 7AJA JDIDA TT3ELLEMHA",
      subheading: "BZZAF BACH TKTCHEF.",
      range: "Mn 1ère année collège 7ta l 2ème année bac.",
      link: "Ktachef les cours",
      footnote:
        "Khtar niveau dyalk bach tchouf les matières w les cours bla ma t7ell compte.",
    },
    method: {
      kicker: "TFERREJ. JREB. T9EDDEM.",
      heading: "LA MÉTHODE",
      intro: "3adi ila ma fhemtich kolchi mn lmerra lwla.",
      support: "M3a l’accompagnement lmnasb, ghadi twdd7 lik.",
      cards: {
        video: {
          title: "Fhem b les vidéos",
          description:
            "Cours mcher7in b tari9a sahla, t9der trje3 lihom fo9ma bghiti.",
        },
        study: {
          title: "Tmerren b rythme dyalk",
          description:
            "Dir les exercices dyal kol cours w khod lwe9t li 7tajiti.",
        },
        together: {
          title: "T9eddem m3a prof dyalk",
          description:
            "Sift lkhedma dyalk w khod un retour bach t3ref fin t9der t7ssen.",
        },
      },
    },
    challenge: {
      kicker: "JREB DAKCHI LI T3ELLEMTI",
      heading: "JREB LE DÉFI",
      intro: "Kaynin des défis, des concours w des séances en direct.",
      support: "Tbbe9 dakchi li t3ellemti f les cours.",
      start: "Yallah nbdaou",
      studyAlt: "Daftar m7loul bach tmerren",
      live: "Ntl9aw en direct.",
      teacher: "M3a prof dyalk.",
      groupAlt: "T3ellem m3a s7ab l9ism",
    },
    steps: {
      kicker: "YALLAH NBDAOU ?",
      heading: "TLAT ÉTAPES",
      subheading: "BACH TBDA.",
      items: [
        {
          title: "Khtar pack dyalk",
          description: "Chouf les packs w khtar lli kaynassebk.",
        },
        {
          title: "Khtar les matières",
          description:
            "Dkhel niveau dyalk bach tchouf les matières disponibles.",
        },
        {
          title: "7ell compte dyalk",
          description:
            "3emmer les infos dyalk w numéro WhatsApp bach nvalidiw compte dyalk.",
        },
      ],
    },
    cta: {
      imageAlt: "Bureau mwjjed bach t9ra",
      kicker: "L’MAR7ALA J-JAYA KATBDA HNA.",
      heading: "WAJED BACH",
      subheading: "TBDA ?",
      explore: "Chouf les cours",
    },
    footer: {
      ...french.footer,
      drawer: "Tiroir dyal motafawiq.ma",
      open: "Me7loul",
      closed: "Messdoud",
      help: "Jbed l-khit wla dghat 3la Entrée bach t7ell tiroir w ttir ttiyara dyal lwer9. Sta3mel les flèches bach t7ekkem f l’ouverture, w Échap bach tsed.",
      tagline: "T3ellem, fhem, nje7.",
      demo: "Jreb la démo",
    },
  },
};

export const englishGradeLabels = new Map([
  ["1AC", "Middle school, year 1"],
  ["2AC", "Middle school, year 2"],
  ["3AC", "Middle school, year 3"],
  ["1AL", "High school common core"],
  ["2AL", "Baccalaureate, year 1"],
  ["3AL", "Baccalaureate, year 2"],
  ["N1", "Middle school, year 1"],
  ["N2", "Middle school, year 2"],
  ["N3", "Middle school, year 3"],
  ["N4", "High school common core"],
  ["N5", "Baccalaureate, year 1"],
  ["N6", "Baccalaureate, year 2"],
]);
