// The Platform page in Polish: a tour of the product for a Polish shop owner.
import type { LandingCopy } from "../bundle";

export const PLATFORM: LandingCopy["platform"]["PLATFORM"] = {
  meta: {
    title: "Karta lojalnościowa w Apple i Google Wallet | Stampeo",
    description:
      "Cyfrowa karta lojalnościowa w Apple Wallet i Google Wallet: tworzysz ją w panelu, a pieczątki dodajesz w darmowej aplikacji. Darmowy okres próbny.",
  },
  hero: {
    h1: "Klienci wracają. Obroty rosną.",
    accent: "Obroty rosną.",
    sub: "Karty lojalnościowe w Apple Wallet i Google Wallet, bez pobierania aplikacji.",
  },
  heroCards: {
    stackAlt:
      "Karty lojalnościowe ułożone jak w portfelu telefonu: z przodu karta na pieczątki kawiarni, a za nią górne krawędzie karty punktowej salonu, karty z poziomami groomera i karty na pieczątki piekarni.",
  },
  proof: {
    label: "Stampeo dziś",
  },
  pain: {
    eyebrow: "Problem",
    title: "Dlaczego klienci nie wracają.",
    lead: "Zadowolony klient nie zawsze wraca. Oto, co mu w tym przeszkadza.",
    tiles: [
      {
        title: "Papierowa karta się gubi.",
        body: "Zostaje w domu, w innej kurtce albo na dnie torby: klient płaci bez pieczątki, a karta nigdy się nie zapełnia.",
        fix: "Ze Stampeo karta jest w telefonie, zawsze przy kliencie.",
      },
      {
        title: "Nie wiesz, kto wraca.",
        body: "Bez bazy klientów nie sprawdzisz, kto jest stałym klientem, a kto przestał przychodzić.",
        fix: "Ze Stampeo każda wizyta jest zapisana: widzisz stałych klientów i ich ostatnią wizytę.",
      },
      {
        title: "Nie masz jak ich powiadomić.",
        body: "Nowość, promocja, dzień, w którym masz zamknięte: możesz tylko liczyć, że zobaczą twój post.",
        fix: "Ze Stampeo twoja wiadomość trafia na ekran blokady.",
      },
      {
        title: "Nikt nie chce kolejnej aplikacji.",
        body: "Osobna aplikacja do każdego sklepu, konto, hasło: wielu klientów rezygnuje już na tym etapie.",
        fix: "Ze Stampeo bez aplikacji i konta: karta trafia prosto do Wallet.",
      },
    ],
    art: {
      loyaltyCard: {
        name: "Karta lojalnościowa",
        tagline: "Dziesiąta kawa gratis",
        free: "Gratis",
        bakery: "Piekarnia",
        barber: "Barber",
      },
      receipt: { heading: "Paragon", item: "2 kawy", total: "Razem", customer: "Klient: ???" },
      who: {
        terminal: { status: "Płatność zaakceptowana", card: "Karta" },
        list: { title: "Twoi klienci", name: "Imię", visits: "Wizyty", last: "Ostatnia wizyta" },
        notebook: { title: "Moi stali klienci", lines: ["Pan z psem", "Cappuccino bez cukru", "Pani od wtorków\u2026 wróciła?"] },
        faces: { label: "Twoi stali klienci" },
      },
      lockScreen: { empty: "Brak powiadomień" },
      store: { name: "Moja Piekarnia", subtitle: "Aplikacja", get: "Pobierz" },
    },
  },
  marquee: {
    label: "Stworzone dla",
    types: [
      "Kawiarnie",
      "Piekarnie",
      "Barber shopy",
      "Studia paznokci",
      "Restauracje",
      "Księgarnie",
      "Food trucki",
      "Salony spa",
      "Studia rzęs",
      "Bary z sokami",
      "Myjnie samochodowe",
      "Salony groomerskie",
    ],
  },
  deliver: {
    eyebrow: "W portfelu klienta",
    title: "Prosto do Apple Wallet i Google Wallet.",
    lead: "Bez aplikacji do pobrania. Karta czeka tuż obok kart płatniczych klienta.",
    analyticsLabel: "Statystyki",
    notificationsLabel: "Powiadomienia na ekranie blokady",
    updatesLabel: "Aktualizacje na żywo",
    updatesFrom: "5/8",
    updatesTo: "6/8",
  },
  analyticsCard: {
    visits: "Wizyty",
    returnRate: "Powroty w 30 dni",
    overTime: "Wizyty w czasie",
    returning: "Już byli",
    first: "Pierwsza wizyta",
    points: "pkt",
    alt: "Statystyki. Wizyty: {visits}, wzrost o {visitsChange}%. {returnRate}: {returnRatePercent}%, wzrost o {returnRateChange} pkt. Do tego wizyty w czasie, tydzień po tygodniu.",
  },
  numbers: {
    eyebrow: "W liczbach",
    title: "Gdzie dziś jest Stampeo.",
    figures: [
      {
        value: "95%",
        text: "kart zostaje w telefonie",
        source: "Dane Stampeo: 2 786 kart z 73 firm, dodanych od czerwca do sierpnia 2026",
      },
    ],
  },
  how: {
    eyebrow: "Jak to działa",
    title: "Stwórz, udostępnij, przybij pieczątkę.",
    lead: "Zaprojektuj kartę, postaw kod na ladzie i dodawaj pieczątki z dowolnego telefonu.",
    cells: [
      { title: "Stwórz", body: "Karta, która wygląda jak twój lokal: twoje logo, twoje kolory, twoja nagroda." },
      { title: "Udostępnij", body: "Klienci skanują kod QR z lady albo naciskają twój link. Bez aplikacji, bez konta." },
      {
        title: "Przybij pieczątkę",
        body: "Skanujesz kartę dowolnym telefonem. Zmiana pojawia się w kilka sekund, także na ekranie blokady klienta.",
      },
    ],
    link: "Wypróbuj dodawanie pieczątki",
  },
  demo: {
    eyebrow: "Demo na żywo",
  },
  programTypes: {
    eyebrow: "Rodzaje programu",
    title: "Pieczątki, punkty albo poziomy.",
    lead: "Nagradzaj wizyty, nagradzaj wydatki albo pozwól stałym klientom awansować.",
    closer: "Jak wybrać między pieczątkami a punktami",
  },
  platform: {
    eyebrow: "Platforma Stampeo",
    title: "Zarządzaj z komputera albo z telefonu.",
    lead: "Panel dla ciebie i darmowa aplikacja do skanowania dla zespołu.",
    tabs: { dashboard: "Panel", scanner: "Skaner" },
    dashboard: {
      title: "Wszystko w jednym miejscu",
      facts: [
        { text: "Projektujesz kartę i od razu widzisz efekt" },
        { text: "Każdy klient, jego postęp i nagrody" },
        { text: "Rozsyłki na każdą kartę" },
        { text: "Twoje liczby, aktualne po każdym skanie" },
      ],
      link: "Zobacz statystyki",
    },
    scanner: {
      title: "Za darmo dla całego zespołu",
      facts: [
        { text: "iPhone, Android albo przeglądarka w dowolnym telefonie" },
        { text: "Pracownicy dołączają kodem i widzą tylko skaner" },
      ],
      link: "Zobacz skaner",
    },
  },
  share: {
    eyebrow: "Udostępniaj wszędzie",
    title: "Pokaż kartę tam, gdzie już są klienci.",
    lead: "Jeden kod QR i jeden link: na ladzie i wszędzie w sieci.",
    channels: [
      { title: "Ulotka na ladę", body: "Do wydruku, z twoim kodem QR" },
      { title: "Aplikacja do skanowania", body: "Pokazuje twój kod QR przy kasie" },
      { title: "Instagram", body: "Twój link w bio albo w relacjach" },
      { title: "Facebook", body: "Twój link na stronie firmy" },
      { title: "Twoja strona", body: "Przycisk albo kod QR" },
      { title: "Profil Firmy w Google", body: "Twój link tam, gdzie ludzie cię szukają" },
    ],
  },
  faq: {
    title: "Najczęstsze pytania",
    pricingLink: "w cenniku",
    items: [
      {
        question: "Czym jest cyfrowa karta lojalnościowa?",
        answer:
          "To twoja karta lojalnościowa w Apple Wallet lub Google Wallet, w telefonie klienta. Liczy pieczątki, punkty albo poziomy i aktualizuje się przy każdej wizycie.",
      },
      {
        question: "Czy klienci muszą pobierać aplikację?",
        answer:
          "Nie. Skanują twój kod QR albo otwierają twój link, wypełniają krótki formularz (domyślnie imię i e-mail, a ty decydujesz, o co pytać) i karta trafia do ich telefonu. Bez aplikacji, konta i hasła.",
      },
      {
        question: "Czy to działa na iPhonie i na Androidzie?",
        answer:
          "Tak. Na iPhonie karta trafia do Apple Wallet, a na Androidzie do Google Wallet. Prowadzisz jeden program, bez względu na to, jaki telefon ma klient.",
      },
      {
        question: "Czy potrzebuję sprzętu albo nowej kasy?",
        answer:
          "Nie. Twój zespół skanuje karty w darmowej aplikacji do skanowania na dowolnym iPhonie lub telefonie z Androidem, a karta w telefonie klienta aktualizuje się w kilka sekund. Niczego nie podłączasz do kasy.",
      },
      {
        question: "Czy mogę przenieść klientów z papierowej karty?",
        answer:
          "Tak. Klient dodaje twoją kartę do telefonu, a twój zespół skanuje ją i za jednym razem dodaje pieczątki z papierowej karty. Klient zachowuje wszystkie zebrane pieczątki.",
      },
      {
        question: "Czy klient może sam dodać pieczątki do swojej karty?",
        answer:
          "Nie. Pieczątki albo punkty dodaje tylko twój zespół, skanując kartę klienta w darmowej aplikacji do skanowania. Karta w telefonie klienta tylko je pokazuje, więc nikt nie doda sobie pieczątek sam, nawet gdy akurat nie patrzysz na ladę.",
      },
      {
        question: "Jak powiadomić klientów o promocji bez numeru telefonu?",
        answer:
          "Wyślij rozsyłkę z panelu. To krótka wiadomość, która pojawia się na ekranie blokady każdego klienta mającego twoją kartę w telefonie. Numer telefonu nie jest potrzebny: bez SMS-ów i bez aplikacji do instalowania.",
      },
      {
        question: "Czy to się opłaca w małej piekarni albo kawiarni?",
        answer:
          "Tak, Stampeo jest dla małych firm. Kosztuje od {starterPrice} miesięcznie, bez limitu klientów i bez opłat za każdego klienta czy pieczątkę. Masz {trialDays} dni za darmo, bez karty płatniczej, a zrezygnować możesz w każdej chwili. Papierowa karta się gubi i nic ci nie powie o klientach; tu karta zostaje w telefonie, a ty widzisz, kto wraca.",
      },
      {
        question: "Ile kosztuje Stampeo?",
        answer:
          "Od {starterPrice} miesięcznie bez zobowiązań albo {starterYearlyMonthly} miesięcznie przy płatności rocznej. Bez limitu klientów i bez opłat za każdego klienta. Szczegóły znajdziesz w cenniku.",
      },
      {
        question: "Co się dzieje po okresie próbnym?",
        answer:
          "Masz {trialDays} dni za darmo, bez karty płatniczej i bez zobowiązań. Na koniec wybierasz plan, żeby korzystać dalej; jeśli nie, konto zostaje wstrzymane, nic nie pobieramy, a twoje dane są zachowane.",
      },
    ],
  },
  band: {
    title: "Uruchom swoją kartę jeszcze dziś.",
    accent: "jeszcze dziś.",
    sub: "Zaprojektuj ją, wypróbuj na swoim telefonie, a potem wybierz plan.",
  },
  blog: {
    eyebrow: "Blog",
    title: "Poradniki dla właścicieli firm.",
    lead: "Praktycznie o tym, jak prowadzić kartę lojalnościową, dzięki której klienci wracają.",
    viewAll: "Zobacz wszystkie",
  },
};
