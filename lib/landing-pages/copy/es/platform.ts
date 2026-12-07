import type { LandingCopy } from "../bundle";

/** The platform page in Spanish, for a shop owner in Spain: a tour of the product. */
export const PLATFORM: LandingCopy["platform"]["PLATFORM"] = {
  meta: {
    title: "Tarjeta de fidelidad en Apple y Google Wallet | Stampeo",
    description:
      "Crea, comparte y sella una tarjeta de fidelidad digital en Apple Wallet y Google Wallet, desde un panel y una app de escaneo gratuita. Prueba gratis.",
  },
  hero: {
    h1: "Tus clientes vuelven. Tus ventas suben.",
    accent: "Tus ventas suben.",
    sub: "Tarjetas de fidelidad en Apple Wallet y Google Wallet, sin descargar ninguna app.",
  },
  heroCards: {
    stackAlt:
      "Tarjetas de fidelidad apiladas como en la cartera de un teléfono: delante, la tarjeta de sellos de una cafetería, y detrás, la parte superior de la tarjeta de puntos de un salón, la tarjeta de niveles de una peluquería canina y la tarjeta de sellos de una panadería.",
  },
  proof: {
    label: "Stampeo hoy",
  },
  pain: {
    eyebrow: "El problema",
    title: "Por qué tus clientes no vuelven.",
    lead: "Un cliente contento no siempre vuelve. Esto es lo que se lo impide.",
    tiles: [
      {
        title: "La tarjeta de papel se pierde.",
        body: "Se queda en casa, en otro abrigo o al fondo de un bolso: el cliente paga sin sello y la tarjeta nunca se completa.",
        fix: "Con Stampeo, la tarjeta vive en su teléfono y siempre va con él.",
      },
      {
        title: "No sabes quién vuelve.",
        body: "Sin un fichero de clientes, no puedes saber quiénes son tus habituales ni quién ha dejado de venir.",
        fix: "Con Stampeo, cada visita queda registrada: ves a tus habituales y su última visita.",
      },
      {
        title: "No tienes forma de avisarles.",
        body: "Una novedad, una oferta, un día de cierre: solo te queda esperar que vean tu publicación.",
        fix: "Con Stampeo, tu mensaje llega a su pantalla de bloqueo.",
      },
      {
        title: "Nadie quiere otra aplicación más.",
        body: "Una aplicación por comercio, una cuenta, una contraseña: muchos clientes lo dejan ahí.",
        fix: "Con Stampeo, sin aplicación ni cuenta: la tarjeta se añade directamente a su Wallet.",
      },
    ],
    art: {
      loyaltyCard: {
        name: "Tarjeta de fidelidad",
        tagline: "El café número 10 invita la casa",
        free: "Gratis",
        bakery: "Panadería",
        barber: "Barbería",
      },
      receipt: { heading: "Ticket", item: "2 cafés", total: "Total", customer: "Cliente: ???" },
      who: {
        terminal: { status: "Pago aceptado", card: "Tarjeta" },
        list: { title: "Tus clientes", name: "Nombre", visits: "Visitas", last: "Última visita" },
        notebook: { title: "Mis habituales", lines: ["El señor del perro", "Capuchino sin azúcar", "La señora del martes\u2026 ¿ha vuelto?"] },
        faces: { label: "Tus habituales" },
      },
      lockScreen: { empty: "Sin notificaciones" },
      store: { name: "Mi Panadería", subtitle: "La aplicación", get: "Obtener" },
    },
  },
  marquee: {
    label: "Pensado para",
    types: [
      "Cafeterías",
      "Panaderías",
      "Barberías",
      "Salones de manicura",
      "Restaurantes",
      "Librerías",
      "Food trucks",
      "Spas",
      "Estudios de pestañas",
      "Bares de zumos",
      "Lavaderos de coches",
      "Peluquerías caninas",
    ],
  },
  deliver: {
    eyebrow: "En su teléfono",
    title: "Directamente en Apple Wallet y Google Wallet.",
    lead: "Sin aplicación que descargar. Su tarjeta queda junto a sus tarjetas de pago.",
    analyticsLabel: "Estadísticas",
    notificationsLabel: "Avisos en pantalla de bloqueo",
    updatesLabel: "Actualizaciones en tiempo real",
    updatesFrom: "5/8",
    updatesTo: "6/8",
  },
  analyticsCard: {
    visits: "Visitas",
    returnRate: "Retorno a 30 días",
    overTime: "Visitas a lo largo del tiempo",
    returning: "Ya habían venido",
    first: "Primera visita",
    points: "pts",
    alt: "Estadísticas: {visits} visitas, un {visitsChange}% más; {returnRate}: {returnRatePercent}%, {returnRateChange} puntos más; y las visitas a lo largo del tiempo, semana a semana.",
  },
  numbers: {
    eyebrow: "En cifras",
    title: "Dónde está Stampeo hoy.",
    figures: [
      {
        value: "95 %",
        text: "tasa de retención de tarjetas",
        source: "Datos de Stampeo: 2786 tarjetas de 73 comercios, añadidas de junio a agosto de 2026",
      },
    ],
  },
  how: {
    eyebrow: "Cómo funciona",
    title: "Créala, compártela, séllala.",
    lead: "Crea tu tarjeta, ponla en tu mostrador y séllala desde cualquier teléfono.",
    cells: [
      { title: "Crea", body: "Monta una tarjeta a tu imagen: tu logo, tus colores, tu recompensa." },
      { title: "Comparte", body: "Tus clientes escanean el código QR de tu mostrador o abren tu enlace. Sin aplicación ni cuenta." },
      { title: "Sella", body: "Escanea su tarjeta desde cualquier teléfono. Se actualiza en segundos y llega a su pantalla de bloqueo." },
    ],
    link: "Prueba a añadir un sello",
  },
  demo: {
    eyebrow: "Demo en directo",
  },
  programTypes: {
    eyebrow: "Tipos de programa",
    title: "Sellos, puntos o niveles.",
    lead: "Recompensa las visitas, el gasto, o deja que tus habituales suban de nivel.",
    closer: "Cómo elegir entre sellos y puntos",
  },
  platform: {
    eyebrow: "La plataforma Stampeo",
    title: "Gestiónalo desde el ordenador o el teléfono.",
    lead: "Un panel para ti y una app de escaneo gratuita para tu equipo.",
    tabs: { dashboard: "Panel", scanner: "App de escaneo" },
    dashboard: {
      title: "Todo en un solo sitio",
      facts: [
        { text: "Crea tu tarjeta y mírala en directo" },
        { text: "Cada cliente, su progreso y sus recompensas" },
        { text: "Difusiones a todas las tarjetas" },
        { text: "Tus cifras, al día con cada escaneo" },
      ],
      link: "Ver las estadísticas",
    },
    scanner: {
      title: "Gratis para todo tu equipo",
      facts: [
        { text: "iPhone, Android o el navegador de cualquier teléfono" },
        { text: "Tu equipo entra con un código y solo ve el escáner" },
      ],
      link: "Ver el escáner",
    },
  },
  share: {
    eyebrow: "Compártela en todas partes",
    title: "Pon tu tarjeta donde ya están tus clientes.",
    lead: "Un código QR y un enlace: en tu mostrador y en todo internet.",
    channels: [
      { title: "Folleto de mostrador", body: "Para imprimir, con tu código QR" },
      { title: "App de escaneo", body: "Muestra tu código QR en caja" },
      { title: "Instagram", body: "Tu enlace en tu biografía o tus historias" },
      { title: "Facebook", body: "Tu enlace en tu página" },
      { title: "Tu web", body: "Un botón o un código QR" },
      { title: "Perfil de Empresa de Google", body: "Tu enlace donde te buscan" },
    ],
  },
  faq: {
    title: "Preguntas frecuentes",
    pricingLink: "la página de precios",
    items: [
      {
        question: "¿Qué es una tarjeta de fidelidad digital?",
        answer:
          "Es tu tarjeta de fidelidad, guardada en Apple Wallet o Google Wallet en el teléfono de tus clientes. Cuenta sellos, puntos o niveles, y se actualiza en cada visita.",
      },
      {
        question: "¿Mis clientes tienen que descargar una aplicación?",
        answer:
          "No. Escanean tu código QR o abren tu enlace, rellenan un formulario breve (nombre y correo electrónico por defecto, y tú decides qué pedir) y la tarjeta se añade a su teléfono. Sin aplicación, sin cuenta y sin contraseña.",
      },
      {
        question: "¿Funciona en iPhone y en Android?",
        answer:
          "Sí. En iPhone, la tarjeta se guarda en Apple Wallet, y en Android, en Google Wallet. Gestionas un solo programa, tengan el teléfono que tengan tus clientes.",
      },
      {
        question: "¿Hace falta algún aparato o cambiar de caja?",
        answer:
          "No. Tu equipo escanea las tarjetas con la app de escaneo gratuita, en cualquier iPhone o teléfono Android, y la tarjeta se actualiza en el teléfono del cliente en segundos. No hay nada que conectar a tu caja.",
      },
      {
        question: "¿Puedo pasar a mis clientes de la tarjeta de papel?",
        answer:
          "Sí. Tu cliente añade tu tarjeta a su teléfono, y tu equipo la escanea y le suma de una vez los sellos de su tarjeta de papel. No pierde nada de lo que ya había ganado.",
      },
      {
        question: "¿Puede un cliente sellar su propia tarjeta?",
        answer:
          "No. Solo tu equipo añade sellos o puntos, escaneando la tarjeta del cliente con la app de escaneo gratuita. La tarjeta que el cliente lleva en el teléfono se limita a mostrarlos, así que nadie puede sellarse la suya, ni siquiera cuando no estás mirando el mostrador.",
      },
      {
        question: "¿Cómo aviso a mis clientes de una promoción sin tener su número de teléfono?",
        answer:
          "Envía una difusión desde tu panel. Es un mensaje breve que aparece en la pantalla de bloqueo de cada cliente que tiene tu tarjeta guardada en el teléfono. No necesitas su número: ni SMS, ni aplicación que instalar.",
      },
      {
        question: "¿Merece la pena para una panadería o una cafetería pequeña?",
        answer:
          "Sí, está pensado para comercios pequeños. Cuesta desde {starterPrice} al mes, con clientes ilimitados y sin coste por cliente ni por sello, y puedes probarlo {trialDays} días gratis, sin tarjeta bancaria. Cancelas cuando quieras. La tarjeta de papel se pierde y no te cuenta nada; esta se queda en el teléfono y ves quién vuelve.",
      },
      {
        question: "¿Cuánto cuesta Stampeo?",
        answer:
          "Desde {starterPrice} al mes sin compromiso, o {starterYearlyMonthly} al mes si pagas al año. Clientes ilimitados y sin coste por cliente. Tienes todos los detalles en la página de precios.",
      },
      {
        question: "¿Qué pasa después de la prueba gratuita?",
        answer:
          "Tienes {trialDays} días gratis, sin tarjeta bancaria y sin compromiso. Al terminar, eliges un plan para seguir; si no, tu cuenta queda en pausa, no se cobra nada y tus datos se conservan.",
      },
    ],
  },
  band: {
    title: "Lanza tu tarjeta de fidelidad hoy.",
    accent: "hoy.",
    sub: "Créala, pruébala en tu propio teléfono y luego elige un plan.",
  },
  blog: {
    eyebrow: "Blog",
    title: "Guías para tu comercio.",
    lead: "Consejos prácticos para que tu tarjeta de fidelidad haga volver a tus clientes.",
    viewAll: "Ver todo",
  },
};
