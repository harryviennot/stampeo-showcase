import type { LandingCopy } from "../bundle";

// The Platform page in French: a tour of the product, in the shape of `copy/platform.ts`.

export const PLATFORM: LandingCopy["platform"]["PLATFORM"] = {
  meta: {
    title: "Carte de fidélité digitale Apple & Google Wallet | Stampeo",
    description:
      "Créez, partagez et tamponnez votre carte de fidélité dans Apple Wallet et Google Wallet, avec un tableau de bord et une application scanner gratuite.",
  },
  hero: {
    h1: "Vos clients reviennent. Votre chiffre grimpe.",
    accent: "Votre chiffre grimpe.",
    sub: "Des cartes de fidélité dans Apple Wallet et Google Wallet, sans appli à télécharger.",
  },
  heroCards: {
    stackAlt:
      "Des cartes de fidélité empilées comme dans un téléphone\u00a0: la carte à tampons d'un café devant, et derrière, le haut de la carte à points d'un salon, de la carte à niveaux d'un toiletteur et de la carte à tampons d'une boulangerie.",
  },
  proof: {
    label: "Stampeo aujourd'hui",
  },
  pain: {
    eyebrow: "Le problème",
    title: "Pourquoi vos clients ne reviennent pas.",
    lead: "Un client content ne revient pas toujours. Voici ce qui l'en empêche.",
    tiles: [
      {
        title: "La carte papier se perd.",
        body: "Oubliée à la maison, dans une autre veste ou au fond d'un sac\u00a0: le client paie sans tampon et la carte n'est jamais finie.",
        fix: "Avec Stampeo, la carte est dans son téléphone, toujours sur lui.",
      },
      {
        title: "Vous ne savez pas qui revient.",
        body: "Sans fichier client, impossible de savoir qui sont vos habitués, ni qui a arrêté de venir.",
        fix: "Avec Stampeo, chaque passage est enregistré\u00a0: vous voyez vos habitués et leur dernière visite.",
      },
      {
        title: "Vous ne pouvez pas les prévenir.",
        body: "Une nouveauté, une offre, un jour de fermeture\u00a0: vous ne pouvez qu'espérer qu'ils voient votre post.",
        fix: "Avec Stampeo, votre message arrive sur leur écran de verrouillage.",
      },
      {
        title: "Personne ne veut d'une appli de plus.",
        body: "Une appli par commerce, un compte, un mot de passe\u00a0: beaucoup de clients s'arrêtent là.",
        fix: "Avec Stampeo, ni appli ni compte\u00a0: la carte s'ajoute directement à leur Wallet.",
      },
    ],
    art: {
      loyaltyCard: {
        name: "Carte de fidélité",
        tagline: "Votre 10e café offert",
        free: "Offert",
        bakery: "Boulangerie",
        barber: "Barbier",
      },
      receipt: { heading: "Ticket de caisse", item: "2 cafés", total: "Total", customer: "Client\u00a0: ???" },
      who: {
        terminal: { status: "Paiement accepté", card: "Carte" },
        list: { title: "Vos clients", name: "Nom", visits: "Visites", last: "Dernière visite" },
        notebook: { title: "Mes habitués", lines: ["Le monsieur au chien", "Cappuccino sans sucre", "La dame du mardi\u2026 revenue\u00a0?"] },
        faces: { label: "Vos habitués" },
      },
      lockScreen: { empty: "Aucune notification" },
      store: { name: "Ma Boulangerie", subtitle: "L'appli", get: "Obtenir" },
    },
  },
  marquee: {
    label: "Pensé pour",
    types: [
      "Cafés",
      "Boulangeries",
      "Barbiers",
      "Ongleries",
      "Restaurants",
      "Librairies",
      "Food trucks",
      "Spas",
      "Bars à cils",
      "Bars à jus",
      "Lavages auto",
      "Toiletteurs",
    ],
  },
  deliver: {
    eyebrow: "Dans leur téléphone",
    title: "Directement dans Apple Wallet et Google Wallet.",
    lead: "Aucune application à télécharger. Leur carte se range à côté de leur carte bancaire.",
    analyticsLabel: "Statistiques",
    notificationsLabel: "Sur l'écran de verrouillage",
    updatesLabel: "En temps réel",
    updatesFrom: "5/8",
    updatesTo: "6/8",
  },
  analyticsCard: {
    visits: "Visites",
    returnRate: "Retour à 30 jours",
    overTime: "Visites dans le temps",
    returning: "Déjà venus",
    first: "Première visite",
    points: "pts",
    alt: "Statistiques\u00a0: {visits} visites, en hausse de {visitsChange} %\u00a0; {returnRate}\u00a0: {returnRatePercent} %, en hausse de {returnRateChange} points\u00a0; et les visites dans le temps, semaine par semaine.",
  },
  numbers: {
    eyebrow: "En chiffres",
    title: "Où en est Stampeo aujourd'hui.",
    figures: [
      {
        value: "95 %",
        text: "de cartes conservées",
        source: "Données Stampeo\u00a0: 2 786 cartes de 73 commerces, ajoutées de juin à août 2026",
      },
    ],
  },
  how: {
    eyebrow: "Comment ça marche",
    title: "Créez, partagez, tamponnez.",
    lead: "Créez votre carte, affichez-la au comptoir, tamponnez avec n'importe quel téléphone.",
    cells: [
      { title: "Créez", body: "Une carte à l'image de votre commerce\u00a0: votre logo, vos couleurs, votre récompense." },
      { title: "Partagez", body: "Vos clients scannent le QR code du comptoir ou ouvrent votre lien. Sans application, sans compte." },
      {
        title: "Tamponnez",
        body: "Scannez leur carte avec n'importe quel téléphone. Elle se met à jour en quelques secondes, jusque sur leur écran de verrouillage.",
      },
    ],
    link: "Testez le tampon vous-même",
  },
  demo: {
    eyebrow: "Démo en direct",
  },
  programTypes: {
    eyebrow: "Types de programme",
    title: "Tampons, points ou niveaux.",
    lead: "Récompensez les visites, la dépense, ou offrez des niveaux à vos habitués.",
    closer: "Comment choisir entre tampons et points",
  },
  platform: {
    eyebrow: "La plateforme Stampeo",
    title: "Gérez tout sur ordinateur ou sur téléphone.",
    lead: "Un tableau de bord pour vous, une application scanner gratuite pour votre équipe.",
    tabs: { dashboard: "Tableau de bord", scanner: "Scanner" },
    dashboard: {
      title: "Tout au même endroit",
      facts: [
        { text: "Créez votre carte et voyez-la en direct" },
        { text: "Chaque client, sa progression et ses récompenses" },
        { text: "Des diffusions sur chaque carte" },
        { text: "Vos chiffres, mis à jour à chaque scan" },
      ],
      link: "Voir les statistiques",
    },
    scanner: {
      title: "Gratuite pour toute votre équipe",
      facts: [
        { text: "iPhone, Android ou le navigateur de n'importe quel téléphone" },
        { text: "Vos employés rejoignent avec un code et ne voient que le scanner" },
      ],
      link: "Voir le scanner",
    },
  },
  share: {
    eyebrow: "Partagez-la partout",
    title: "Mettez votre carte là où sont déjà vos clients.",
    lead: "Un QR code et un lien\u00a0: au comptoir, et partout en ligne.",
    channels: [
      { title: "Affichette comptoir", body: "À imprimer, avec votre QR code" },
      { title: "Application scanner", body: "Affiche votre QR code à la caisse" },
      { title: "Instagram", body: "Votre lien en bio ou en story" },
      { title: "Facebook", body: "Votre lien sur votre page" },
      { title: "Votre site", body: "Un bouton ou un QR code" },
      { title: "Fiche d'établissement Google", body: "Votre lien là où l'on vous trouve" },
    ],
  },
  faq: {
    title: "Questions fréquentes",
    pricingLink: "la page des tarifs",
    items: [
      {
        question: "Qu'est-ce qu'une carte de fidélité digitale ?",
        answer:
          "C'est votre carte de fidélité, rangée dans Apple Wallet ou Google Wallet sur le téléphone de vos clients. Elle compte des tampons, des points ou des niveaux, et se met à jour à chaque passage.",
      },
      {
        question: "Mes clients doivent-ils télécharger une application ?",
        answer:
          "Non. Ils scannent votre QR code ou ouvrent votre lien, remplissent un court formulaire (nom et e-mail par défaut, c'est vous qui choisissez), et la carte s'ajoute à leur téléphone. Ni application, ni compte, ni mot de passe.",
      },
      {
        question: "Ça marche sur iPhone et sur Android ?",
        answer:
          "Oui. Sur iPhone, la carte va dans Apple Wallet, et sur Android, dans Google Wallet. Vous gérez un seul programme, quel que soit le téléphone de vos clients.",
      },
      {
        question: "Faut-il du matériel ou changer de caisse ?",
        answer:
          "Non. Votre équipe scanne les cartes avec l'application scanner gratuite, sur n'importe quel iPhone ou téléphone Android, et la carte se met à jour sur le téléphone du client en quelques secondes. Rien à brancher sur votre caisse.",
      },
      {
        question: "Je peux reprendre mes clients de la carte papier ?",
        answer:
          "Oui. Le client ajoute votre carte à son téléphone, puis votre équipe la scanne et y ajoute d'un coup les tampons de sa carte papier. Il ne perd rien de ce qu'il avait gagné.",
      },
      {
        question: "Un client peut-il ajouter des tampons à sa propre carte\u00a0?",
        answer:
          "Non. Seule votre équipe ajoute des tampons ou des points, en scannant la carte du client avec l'application scanner gratuite. La carte dans le téléphone du client se contente de les afficher\u00a0: personne ne peut se tamponner tout seul, même quand vous avez le dos tourné.",
      },
      {
        question: "Comment prévenir mes clients d'une promotion sans leur numéro de téléphone\u00a0?",
        answer:
          "Envoyez une diffusion depuis votre tableau de bord. C'est un court message qui s'affiche sur l'écran de verrouillage de chaque client qui a votre carte dans son téléphone. Pas besoin de son numéro\u00a0: ni SMS, ni application à installer.",
      },
      {
        question: "Est-ce que ça vaut le coup pour une petite boulangerie ou un café\u00a0?",
        answer:
          "Oui, Stampeo est pensé pour les petits commerces. Il coûte à partir de {starterPrice} par mois, avec des clients illimités et sans frais par client ni par tampon. L'essai gratuit dure {trialDays} jours, sans carte bancaire, et vous résiliez quand vous voulez. Une carte papier se perd et ne vous apprend rien\u00a0; ici, la carte reste dans le téléphone et vous voyez qui revient.",
      },
      {
        question: "Combien coûte Stampeo ?",
        answer:
          "À partir de {starterPrice} par mois sans engagement, ou {starterYearlyMonthly} par mois en payant à l'année. Clients illimités, sans frais par client. Tout le détail est sur la page des tarifs.",
      },
      {
        question: "Que se passe-t-il après l'essai gratuit ?",
        answer:
          "Vous profitez de {trialDays} jours gratuits, sans carte bancaire et sans engagement. À la fin, choisissez un plan pour continuer ; sinon, votre compte est mis en pause, rien n'est débité et vos données sont conservées.",
      },
    ],
  },
  band: {
    title: "Lancez votre carte dès aujourd'hui.",
    accent: "dès aujourd'hui.",
    sub: "Créez-la, testez-la sur votre téléphone, puis choisissez un plan.",
  },
  blog: {
    eyebrow: "Blog",
    title: "Des guides pour les commerçants.",
    lead: "Des conseils concrets pour une carte de fidélité qui fait revenir vos clients.",
    viewAll: "Tout voir",
  },
};
