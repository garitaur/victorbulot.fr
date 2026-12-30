"use strict";
/* ============================================================================
   CONFIG : tout ce qui se modifie est ici.
   Un texte s'écrit "texte" (identique partout) ou
   ["mode Recruteur", "mode Réel", "3h du matin (facultatif)"].
   <s>rature</s> et <ins>annotation manuscrite</ins> sont disponibles.
   Un lien laissé entre [crochets] affiche un rappel au lieu d'être cassé.
   ============================================================================ */
const CONFIG = {
  infos: { formation: "[BUT / ANNÉE]" },

  liens: {
    webuleux: "https://webuleux.com",
    email: "contact@victorbulot.fr",
    github: "https://github.com/garitaur",
    linkedin: "https://www.linkedin.com/in/victor-bulot/",
  },

  stats: [
    { id: "cafe", valeur: 1284, nom: ["cafés bus", "cafés, dont certains encore chauds", "cafés, et ça continue"] },
    { id: "div", valeur: 342, nom: ["recherches « centrer une div »", "recherches « centrer une div » (elle ne l'est toujours pas)"] },
    { id: "bugs", valeur: 57, nom: ["bugs rebaptisés fonctionnalités", "bugs rebaptisés fonctionnalités, avec faire-part"] },
  ],

  services: [
    ["Création et refonte de sites", ["Un site neuf, ou le vôtre en mieux.", "Votre site actuel mérite le repos."]],
    ["Outils personnalisés", ["Le logiciel s'adapte à l'entreprise.", "Pour quitter le tableur aux 47 onglets."]],
    ["Automatisation", ["Les tâches répétitives se font seules.", "Le copier-coller, sans la tendinite."]],
    ["Hébergement et noms de domaine", ["Une adresse, et un toit derrière.", "Il faut bien que le site soit quelque part."]],
    ["Maintenance", ["Mises à jour et suivi du site.", "On s'en occupe avant que ça tousse."]],
    ["Sécurité", ["Protéger le site et ses données.", "« azerty123 » n'est pas une stratégie."]],
    ["SEO et performance", ["Être trouvé, puis s'afficher vite.", "Être trouvé, puis ne pas faire attendre."]],
  ],

  // branche: true dessine le commit sur sa propre branche
  commits: [
    { hash: "b0107fa", ref: "HEAD, main", msg: ["Mise en ligne de victorbulot.fr", "Mise en ligne de victorbulot.fr <ins>(ça marchait sur ma machine)</ins>"], detail: ["Vous êtes ici.", "Vous êtes ici. Désolé."] },
    { hash: "c0de404", msg: ["Centrage d'une div", "Centrage d'une div <s>final</s> <s>final v2</s> <ins>final v14</ins>"], detail: ["Un fichier modifié, une ligne ajoutée.", "Une ligne ajoutée, trois heures perdues."] },
    { hash: "5afe000", ref: "webuleux", branche: true, msg: ["Création de webuleux.com", "Création de webuleux.com <ins>le commit dont je suis fier</ins>"], detail: ["Sites web et solutions informatiques sur mesure pour les entreprises.", "Sites web et solutions sur mesure. Un vrai projet, avec de vrais boutons."] },
    { hash: "acade01", msg: ["IUT de Paris - Rives de Seine", "IUT de Paris - Rives de Seine <ins>merge en cours, conflits nombreux</ins>"], detail: "Université Paris Cité. Formation : {formation}" },
    { hash: "0000001", msg: ["Commit initial", "Commit initial <ins>aucun test</ins>"], detail: ["Aucune documentation retrouvée pour cette période.", "Le code d'origine n'est pas commenté."] },
  ],

  textes: {
    "hero.badge": ["Disponible pour un stage, un projet ou un café gratuit", "Disponible pour un stage, un projet ou un café gratuit <ins>surtout le café</ins>", "Disponible pour un stage, un projet ou un café gratuit. Demain."],
    "hero.titre": ["une agence à lui tout seul.", "<s>une agence</s> un étudiant <ins>avec un nom de domaine</ins>", "une agence qui devrait dormir."],
    "hero.bio": [
      "BULOT Studio conçoit des sites et des outils numériques sur mesure. L'équipe réunit un PDG, un designer, un développeur et un stagiaire. Elle tient sur une seule chaise.",
      "Le PDG, le designer, le développeur et le stagiaire, c'est moi. Les réunions sont courtes. Mais j'ai vraiment créé webuleux.com, et là, je ne plaisante pas.",
      "BULOT Studio conçoit des sites et des outils numériques sur… <em>*bâille*</em> …mesure. Toute l'équipe dort, sauf celui qui a écrit cette phrase."],
    "hero.voir": ["Découvrir webuleux.com", "Voir mon vrai projet"],
    "hero.contact": ["Contacter le studio", "M'écrire"],
    "hero.figure": ["Fig. 1. Le fondateur, vue de profil.", "Fig. 1. Moi, un lundi matin.", "Fig. 1. Le fondateur, en veille prolongée."],
    "tip.figure": ["Buccinum undatum. Passez le curseur dessus : il apprécie d'être consulté.", "C'est un vrai bulot en 3D. Personne ne me l'avait demandé."],

    "web.slogan": "Votre prochain univers numérique commence ici.",
    "web.texte": ["Sites web et solutions informatiques sur mesure pour les entreprises. Un projet créé par Victor BULOT.", "Sites web et solutions informatiques sur mesure pour les entreprises. C'est moi qui l'ai créé. <ins>Ici, on arrête de rire deux minutes.</ins>"],
    "web.bouton": ["Visiter webuleux.com", "Décoller vers webuleux.com"],
    "web.depart": ["Vérification du carburant…", "On a pensé au carburant ?"],

    "git.titre": ["Parcours", "Parcours <ins>sans filtre</ins>"],
    "git.intro": ["Présenté sous forme d'historique Git, par souci de transparence.", "Un git log. Les commits honteux ont été gardés."],

    "stats.titre": ["Chiffres clés", "Chiffres <s>clés</s> <ins>inventés</ins>"],
    "stats.intro": ["Absolument non vérifiés", "Absolument non vérifiés, et fiers de l'être", "Absolument non vérifiés, surtout celui du café"],
    "stats.charge": "Invention des chiffres en cours…",
    "stats.source": ["Source : le studio, interrogé par lui-même.", "Source : confiance."],
    "tip.stats": ["Un cabinet indépendant a refusé de se prononcer.", "J'ai demandé au bulot. Il n'a pas nié."],

    "term.titre": ["Service client", "Mon terminal <ins>enfin chez moi</ins>"],
    "term.intro": ["Nos conseillers sont remplacés par une invite de commande. L'attente est nulle, l'aide aussi.", "Tapez une commande, ou touchez-en une. Il y a des choses cachées, je ne dirai pas lesquelles.", "Le service client dort. Le terminal, lui, ne dort jamais."],

    "rouge.titre": ["Un bouton", "Le bouton"],
    "rouge.texte": ["Installé par erreur, conservé par prudence.", "Je sais déjà ce que vous allez faire."],
    "rouge.bouton": "Ne pas cliquer",
    "rouge.legende": ["Consigne de sécurité", "Dernier avertissement"],
    "tip.rouge": ["La consigne tient en trois mots. Ils sont écrits sur le bouton.", "Personne n'a jamais respecté cette consigne. Moi non plus."],

    "contact.titre": ["Parlons de votre projet.", "Écrivez-moi. <ins>s'il vous plaît</ins>", "Parlons-en demain."],
    "contact.texte": ["Pour un stage, un projet ou un café, votre message sera lu par l'ensemble de la direction.", "Pour un stage, un projet ou un café. L'ensemble de la direction, c'est moi, et j'aime bien le café."],
    "contact.vrai": "Contact (rémunéré)",
    "contact.fuyant": "Me contacter pour un projet non rémunéré",
    "contact.capitule": "Bon. D'accord.",
    "contact.repos": ["Espace réservé aux projets non rémunérés.", "Essayez de l'attraper. Il a ses raisons."],

    "audit.titre": ["Audit du visiteur", "Votre bulletin <ins>chacun son tour</ins>"],
    "audit.intro": ["Vous avez évalué ce site. Par souci d'équité, ce site vous a évalué.", "Vous me jugez depuis tout à l'heure. J'ai pris des notes.", "Rapport rédigé à 3h du matin. Le jury bâille, mais il note."],
    "audit.vie": "Calculé dans votre navigateur. Rien n'est envoyé, même les bonnes notes.",
    "audit.attente": ["Moyenne générale en attente de délibération.", "Le jury fait semblant de réfléchir."],
    "audit.deliberer": "Demander ma note",
    "audit.charge": "Délibération du jury…",
    "audit.copier": "Copier mon résultat",
    "audit.copie": "Résultat copié",

    "pied.bulot": ["© {annee} BULOT Studio. Aucun bulot n'a été maltraité pendant le développement. L'un d'eux a été promu PDG.", "© {annee} BULOT Studio, c'est-à-dire moi. Aucun bulot n'a été maltraité. J'ai été un peu fatigué."],
    "pied.siege": ["Siège social : une chaise.", "Siège social : une chaise. Elle grince."],
    "pied.cookies": ["Ce site ne dépose aucun cookie. Le stagiaire les a mangés.", "Ce site ne dépose aucun cookie. Je les ai mangés."],
    "pied.plan": "Plan du site",
    "tip.plan": ["Vous êtes en bas. Le reste est au-dessus.", "Il y a une page. Vous y êtes."],

    "postit.hero": "À faire : recruter des collègues",
    "postit.web": "Celui-là est sérieux, promis",
    "postit.git": "git push --force et on n'en parle plus",
    "postit.stat": "arrondi au hasard supérieur",
    "postit.term": "ne PAS taper « secret »",
    "postit.contact": "le bon bouton, c'est le jaune",
    "postit.audit": "corrigé par une boucle for",

    "nuit.question": "Pourquoi tu ne dors pas ?",
    "nuit.eteindre": "Mode 3h du matin actif. Rallumer la lumière",
    "nuit.fermer": "Fermer",
  },

  nuit: {
    "Je code": "Alors enregistre, ferme l'ordinateur, et le bug sera évident demain matin.",
    "Je ne sais pas": "Moi non plus. Le bulot dort 0 heure par nuit et regarde où ça l'a mené : une page web.",
  },

  // 1er clic, 2e clic, puis les suivants
  chaos: [
    "Bravo, tu viens de casser victorbulot.fr",
    "Encore ? La consigne faisait trois mots. Je suis vexé.",
    "Je ne te parle plus. Le bulot non plus.",
    "C'est noté dans ton bulletin. En rouge.",
  ],

  fuite: {
    maximum: 8,
    phrases: ["Raté.", "Il a vu votre budget.", "Il est stagiaire, pas bénévole.", "Il propose de la visibilité en échange.", "Vous insistez. Lui aussi.", "Il commence à fatiguer.", "Encore un effort, il n'a plus de souffle."],
    capitulation: "Vous avez gagné, il travaillera gratuitement. La gratuité est sur devis.",
    apres: "Demande enregistrée. Délai estimé : jamais.",
  },

  secrets: {
    reel: ["Démasqué", "L'interrupteur du haut n'est pas décoratif."],
    chaos: ["Désobéissance", "Une consigne en trois mots."],
    capitulation: ["Négociateur", "Un bouton finit toujours par céder."],
    diplome: ["Survivant", "Insistez trois fois sur mon nom, ou jouez comme en 1986."],
    secret: ["Initié", "Le terminal connaît ce mot."],
    "3h": ["Insomniaque", "Venez très tard, ou demandez l'heure au terminal."],
    audit: ["Évalué", "Réclamez votre note."],
  },

  audit: {
    matieres: {
      patience: ["Patience", ["N'a même pas essayé d'attraper le bouton.", "Abandonne vite. Fera un excellent chef de projet.", "Persévère face à un bouton. Bon signe, ou pas.", "A épuisé un bouton. Le jury est inquiet."]],
      obeissance: ["Obéissance", ["Parfaite. Le bouton rouge se sent seul.", "A cliqué. Comme tout le monde.", "A recliqué. Assume.", "Ne sait plus s'arrêter."]],
      curiosite: ["Curiosité", ["Regarde les vitrines sans entrer.", "Soulève un ou deux coussins.", "Fouille avec méthode.", "A tout retourné. Merci de ranger."]],
      temps: ["Assiduité", ["Vient d'arriver, regarde déjà la sortie.", "Présence constatée.", "Reste après la sonnerie.", "Habite ici, à présent."]],
    },
    // [note minimale, appréciation]
    verdicts: [
      [16, "Félicitations du bulot. Le 20 n'existe pas : trouver tous les secrets exige de désobéir."],
      [13, "Très bon visiteur. Bavarde un peu avec le terminal."],
      [10, "Ensemble satisfaisant. Peut faire mieux, mais le site aussi."],
      [7, "Des capacités, exploitées avec une grande économie."],
      [0, "Visite survolée. Le conseil de classe recommande de remonter la page."],
    ],
  },

  terminal: {
    puces: ["help", "coffee", "secret", "webuleux", "iut", "sudo hire victor", "3h", "audit", "clear"],
    aide: {
      help: "cette liste", coffee: "préparer un café", secret: "rien du tout", webuleux: "le vrai projet", iut: "les études",
      "sudo hire victor": "procédure de recrutement", "3h": "changer l'heure, pas la fatigue", audit: "votre bulletin", clear: "faire comme si de rien n'était",
    },
    bienvenue: ["BULOT Studio, service client. Tapez help pour obtenir de l'aide.", "Salut. Tapez help. Ou n'importe quoi, je réponds quand même.", "Il est tard. Tapez help, mais doucement."],
    coffee: ["   ) )\n  ( (\n ______\n|      |]\n \\____/\n\nErreur 418 : je suis un bulot. Le café est servi quand même.", "Deuxième café. Votre cœur a demandé un droit de réponse.", "Troisième café. Le terminal voit des couleurs."],
    secret: "Il n'y a pas de secret.\n\nBon. BULOT Studio n'a qu'un seul employé. Ne le répétez pas, surtout pas à lui.",
    webuleux: "webuleux.com, créé par Victor BULOT.\nCréation et refonte, outils personnalisés, automatisation, hébergement et noms de domaine, maintenance, sécurité, SEO et performance.\n« Votre prochain univers numérique commence ici. »",
    iut: "IUT de Paris - Rives de Seine, Université Paris Cité.\nFormation : {formation}\nStatut : en vie. Un diplôme en atteste, il se cache derrière mon nom, tout en haut.",
    embauche: ["[sudo] mot de passe du recruteur : ********", "Vérification des références… le bulot confirme.", "Négociation du salaire… le bulot tousse.", "Installation de victor (1/1)… terminé.", "Victor est prêt. Il manque juste votre message :"],
    nuitOn: "Il est désormais 3h. Retapez 3h pour retrouver le jour.",
    nuitOff: "Lumière rallumée. Tout le monde plisse les yeux.",
    audit: "Votre bulletin est tamponné, en bas de page.",
    inconnu: [
      "« {cmd} » : commande inconnue. Le stagiaire a été prévenu. C'est moi.",
      "« {cmd} » n'existe pas, mais c'est une bonne idée. Je la facturerai.",
      "« {cmd} » ? J'ai demandé au bulot. Il s'est rétracté.",
      "Aucun résultat pour « {cmd} ». Avez-vous essayé de centrer une div ?",
    ],
  },

  diplome: {
    fichier: "diplome-bulot.png",
    telecharger: "Télécharger le diplôme", charge: "Séchage de l'encre…", fermer: "Fermer",
    entete: "BULOT Studio, établissement reconnu par lui-même",
    titre: "Diplôme de survie", decerne: "décerné sans délibération à", nom: "Victor BULOT",
    exploit: "A survécu à l'IUT Rives de Seine",
    mention: "avec la mention « Encore debout », option café",
    signatures: ["Le jury (Victor)", "Le témoin (un bulot)"],
    avertissement: ["Document parodique, sans aucune valeur. Ne donne accès à rien, pas même à la cafétéria.", "Non délivré, non approuvé et probablement non souhaité par l'IUT ou l'Université Paris Cité."],
  },

  son: { coupe: "Son coupé", actif: "Son activé" },
  console: "Vous inspectez un bulot. C'est courageux.\nIndices : ↑ ↑ ↓ ↓ ← → ← → B A, ou ?heure=3 dans l'adresse.\nSi vous cherchez un bug, il a été rebaptisé fonctionnalité.",
};
