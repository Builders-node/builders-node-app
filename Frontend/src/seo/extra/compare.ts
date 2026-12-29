/**
 * Longer copy for the comparison pages: how each place differs from Roatán
 * on climate, cost, entry, community and day-to-day life. Kept to things that
 * are well established; rules on visas and tax change often, so the copy
 * points to official sources rather than quoting them.
 */
import type { FAQ } from '@/components/FAQSection';
import type { Section } from '../landings';

type Row = { label: string; roatan: string; other: string };

const ROATAN_CLIMATE = 'Warm all year; drier roughly February–August, rainier October–January';
const ROATAN_ENTRY = 'No visa needed for a tourist visit from the US, Canada, the UK and most of Europe';
const ROATAN_SETTING = 'Caribbean island on the Mesoamerican Barrier Reef; small, quiet, by the sea';

export const COMPARE_EXTRA: Record<string, { rows: Row[]; sections: Section[]; faq: FAQ[] }> = {
  'roatan-vs-bali': {
    rows: [
      { label: 'Climate', roatan: ROATAN_CLIMATE, other: 'Tropical; dry season roughly April–October, wet season roughly November–March' },
      { label: 'Setting', roatan: ROATAN_SETTING, other: 'Large, busy island with rice terraces, surf beaches and towns like Canggu and Ubud' },
      { label: 'Entry', roatan: ROATAN_ENTRY, other: 'Visa on arrival or e-visa for many nationalities; Indonesia also offers longer-stay options for remote workers' },
      { label: 'Getting around', roatan: 'Everything you need is in one building; taxis for the rest of the island', other: 'Scooters and ride-hailing; traffic can be heavy in popular areas' },
    ],
    sections: [
      {
        h: 'Two islands, two very different bases',
        p: [
          'Bali and Roatán are both tropical islands, but they are built for different lives. Bali is big and busy, with a population of several million, dozens of coworking spaces, a famous café culture and one of the largest digital nomad communities anywhere. Roatán is much smaller and calmer, with a reef right offshore and a slower rhythm.',
          'The right choice depends less on the beaches and more on where your work is. Bali puts you in Asia\'s time zones. Roatán puts you in North America\'s.',
        ],
      },
      {
        h: 'Time zones: the biggest difference',
        p: [
          'Bali is on UTC+8. For someone working with a US team, that means stand-ups late at night or very early in the morning and a working day that barely overlaps with San Francisco or New York. Many people from North America who move to Bali end up splitting their sleep around calls.',
          'Roatán is on UTC−6 all year. A whole US working day fits inside normal hours, which is why founders who raise from, sell to or work with American companies tend to find it easier to keep their routine.',
        ],
      },
      {
        h: 'Getting there',
        p: [
          'There are no nonstop flights from the continental US to Bali, so most trips involve a long-haul flight and at least one connection in Asia or the Middle East, often well over 20 hours door to door. Roatán has nonstop flights from Miami, Houston, Dallas–Fort Worth, Atlanta, Denver and Toronto, so from much of North America it is a single short flight.',
        ],
      },
      {
        h: 'Community and lifestyle',
        p: [
          'Bali\'s nomad scene is huge and varied: surfers, wellness retreats, agencies, creators and startups, spread across Canggu, Ubud, Uluwatu and beyond. You will always find events, but it can feel transient and spread out.',
          'Builders Node is the opposite: a small, application-only community of founders, engineers, AI researchers and creators living in one building in Próspera. Fewer people, but nearly all of them are building something.',
        ],
      },
      {
        h: 'Weather and seasons',
        p: [
          'Bali has a dry season from about April to October and a wet season from about November to March, with heavy afternoon rain. Roatán is warm all year, with drier months from about February to August and more rain from about October to January. Both are hot and humid, and both have excellent diving.',
        ],
      },
      {
        h: 'Which should you choose?',
        list: [
          'Choose Bali if your team or customers are in Asia or Australia, you want a big nomad scene, or you plan to travel around Southeast Asia',
          'Choose Roatán if you work with North America, want a short flight home, or want a small community of founders rather than a big scene',
        ],
      },
    ],
    faq: [
      { q: 'Is Roatán cheaper than Bali?', a: 'Day-to-day costs in Bali can be very low. At Builders Node your apartment, coworking, gym, pool and community are $999/month, which removes most of the setup and searching.' },
      { q: 'Which has better diving?', a: 'Both are excellent. Roatán sits on the Mesoamerican Barrier Reef, the largest reef system in the Western Hemisphere.' },
      { q: 'Can I do both?', a: 'Many nomads do: Asia when they work with Asian teams, and the Caribbean when they need North American hours.' },
    ],
  },

  'roatan-vs-lisbon': {
    rows: [
      { label: 'Climate', roatan: ROATAN_CLIMATE, other: 'Mild, wet winters and hot, dry summers' },
      { label: 'Setting', roatan: ROATAN_SETTING, other: 'European capital with a big startup scene, historic neighbourhoods and beaches nearby' },
      { label: 'Entry', roatan: ROATAN_ENTRY, other: 'Schengen rules; Portugal has a residence visa for remote workers' },
      { label: 'Getting around', roatan: 'Everything you need is in one building; taxis for the rest of the island', other: 'Metro, trams, trains and walking; hilly streets' },
    ],
    sections: [
      {
        h: 'A city or an island',
        p: [
          'Lisbon is a capital city: museums, restaurants, nightlife, a large international population and a busy calendar of startup events, including Web Summit, which has been held there since 2016. Roatán is a Caribbean island where the main attractions are the sea, the reef and the people you live with.',
          'If you want a city, Lisbon is one of the most pleasant in Europe. If you want a quiet month of focused work by the sea, Roatán is a better fit.',
        ],
      },
      {
        h: 'Time zones and who you work with',
        p: [
          'Lisbon is on UTC+0 in winter and UTC+1 in summer, which is excellent for working with Europe and awkward for working with the US West Coast. Roatán is on UTC−6 all year, which puts you in the North American working day. For a founder selling in Europe, Lisbon wins; for one selling in America, Roatán does.',
        ],
      },
      {
        h: 'Weather through the year',
        p: [
          'Lisbon is sunny for much of the year, but its winters are cool and often rainy, and many older apartments are not well heated. Roatán is warm in every month, with more rain from roughly October to January. For people escaping a northern winter, the difference is large.',
        ],
      },
      {
        h: 'Costs and housing',
        p: [
          'Lisbon has become much more expensive over the last decade, and furnished monthly rentals in popular neighbourhoods can be hard to find and costly. At Builders Node one monthly price covers a furnished studio, coworking, the gym, the pool, the sauna and the community, so there is no apartment hunt and no separate coworking membership.',
        ],
      },
      {
        h: 'Residency and tax',
        p: [
          'Portugal offers residence visas for remote workers, and its tax rules for new residents have changed several times in recent years, so check the current rules with an adviser. Próspera offers fast company registration and low tax rates for companies in its framework, but that does not change your personal tax position at home. Either way, take advice before planning around tax.',
        ],
      },
      {
        h: 'Which should you choose?',
        list: [
          'Choose Lisbon if you want city life, you are building for Europe, or you want to settle in the EU long term',
          'Choose Roatán if you want warm weather all year, North American hours, and a small community of founders in one building',
        ],
      },
    ],
    faq: [
      { q: 'Is Lisbon or Roatán better in winter?', a: 'Roatán is warm all year. Lisbon\'s winters are mild by European standards but cool and often rainy.' },
      { q: 'Which is better for meeting investors?', a: 'Lisbon has a large European startup scene. Roatán keeps you on US hours and puts you among founders, which suits remote fundraising with American investors.' },
      { q: 'Can I get to Roatán from Lisbon?', a: 'Yes, usually via a US hub such as Miami or Houston.' },
    ],
  },

  'roatan-vs-medellin': {
    rows: [
      { label: 'Climate', roatan: ROATAN_CLIMATE, other: 'Spring-like all year thanks to its altitude of about 1,500 m' },
      { label: 'Setting', roatan: ROATAN_SETTING, other: 'Large city in a mountain valley with lively neighbourhoods like El Poblado and Laureles' },
      { label: 'Entry', roatan: ROATAN_ENTRY, other: 'Visa-free tourist stays for many nationalities; Colombia also has a digital nomad visa' },
      { label: 'Getting around', roatan: 'Everything you need is in one building; taxis for the rest of the island', other: 'Metro, cable cars, taxis and ride-hailing' },
    ],
    sections: [
      {
        h: 'Same working hours, different lives',
        p: [
          'Medellín (UTC−5) and Roatán (UTC−6) both keep you in the North American working day, so the choice is about how you want to live. Medellín is a big, energetic city in a green valley in the Andes. Roatán is an island in the Caribbean.',
        ],
      },
      {
        h: 'Climate',
        p: [
          'Medellín is often called the city of eternal spring: at around 1,500 metres it is mild all year, rarely very hot and never cold. Roatán is at sea level and tropical, warm and humid in every month, with sea breezes and water warm enough to swim in all year.',
        ],
      },
      {
        h: 'Community',
        p: [
          'Medellín has one of the largest remote-worker communities in Latin America, with plenty of coworking spaces, language exchanges and events. It is spread across a big city, so you build your own circle. At Builders Node the community comes with the building: founders, engineers, researchers and creators who live, work and eat together.',
        ],
      },
      {
        h: 'Things to do',
        p: [
          'Medellín offers restaurants, nightlife, salsa, football, day trips to Guatapé and coffee country. Roatán offers diving and snorkelling on the reef, beaches like West Bay, boat trips, pickleball and long community dinners. One is a city break that lasts a month; the other is a quiet place to build.',
        ],
      },
      {
        h: 'Practicalities',
        p: [
          'In Medellín you will find your own apartment and coworking, and many people pay for both separately. Safety varies a lot by neighbourhood, so people usually stick to well-known areas. At Builders Node everything is in one building for $999/month, and you are a short drive from Roatán\'s airport.',
        ],
      },
      {
        h: 'Which should you choose?',
        list: [
          'Choose Medellín if you want city life, Spanish immersion and a big nomad scene',
          'Choose Roatán if you want the sea, a quieter routine and a small community of founders',
        ],
      },
    ],
    faq: [
      { q: 'Is Medellín or Roatán closer to the US?', a: 'Both have nonstop flights from Miami and other US cities. Roatán has nonstops from Miami, Houston, Dallas–Fort Worth, Atlanta, Denver and Toronto.' },
      { q: 'Do I need Spanish?', a: 'It helps a lot in Medellín. On Roatán, English is widely spoken.' },
      { q: 'Which is better for deep work?', a: 'Roatán is quieter, and at Builders Node your studio, coworking and gym are all in one building.' },
    ],
  },

  'roatan-vs-mexico-city': {
    rows: [
      { label: 'Climate', roatan: ROATAN_CLIMATE, other: 'Mild at about 2,240 m; rainy season roughly June–October; cool nights' },
      { label: 'Setting', roatan: ROATAN_SETTING, other: 'One of the largest cities in the world, with neighbourhoods like Roma and Condesa' },
      { label: 'Entry', roatan: ROATAN_ENTRY, other: 'Visa-free tourist entry for many nationalities; length of stay decided at the border' },
      { label: 'Getting around', roatan: 'Everything you need is in one building; taxis for the rest of the island', other: 'Metro, ride-hailing and walking; heavy traffic' },
    ],
    sections: [
      {
        h: 'Same clock, opposite worlds',
        p: [
          'Mexico City and Roatán share UTC−6 all year, since Mexico stopped using daylight saving in most of the country in 2022. Your calendar would look exactly the same in either place. Everything else is different: one is a megacity of more than 20 million people in its metro area, the other a Caribbean island.',
        ],
      },
      {
        h: 'What Mexico City does best',
        p: [
          'Food, culture and energy. Mexico City has some of the best restaurants in the world, world-class museums, a deep art scene and a large, growing tech ecosystem. Neighbourhoods like Roma and Condesa are walkable and full of cafés. It is also one of the best-connected airports in the Americas.',
        ],
      },
      {
        h: 'What Roatán does best',
        p: [
          'Calm, the sea and focus. There is no traffic to sit in and no city to distract you. Your studio, desk, gym, pool and community are in one building, and the reef is minutes away. It suits people who want a month of building rather than a month of exploring.',
        ],
      },
      {
        h: 'Air, altitude and health',
        p: [
          'Mexico City sits at around 2,240 metres, which takes some people a few days to get used to, and air quality can be poor on some days, especially in the dry season. Roatán is at sea level with ocean air. If you exercise a lot outdoors, that can make a noticeable difference.',
        ],
      },
      {
        h: 'Company setup',
        p: [
          'Setting up a company in Mexico usually involves local partners, notaries and accountants. In Próspera you can register a company in as little as 40 minutes through its regulatory sandbox, and Builders Node members get help with Próspera E-Residency. Talk to an adviser about which suits your business.',
        ],
      },
      {
        h: 'Which should you choose?',
        list: [
          'Choose Mexico City if you want a world city, food and culture, and a big startup scene',
          'Choose Roatán if you want the same hours with the sea, quiet and a small community of founders',
        ],
      },
    ],
    faq: [
      { q: 'Are Mexico City and Roatán in the same time zone?', a: 'Yes. Both are on UTC−6 all year.' },
      { q: 'Which is cheaper?', a: 'It depends on how you live. At Builders Node one monthly price of $999 covers your studio, coworking, gym, pool, sauna and community.' },
      { q: 'Can I combine them?', a: 'Yes. Many people spend time in both; they are a short flight apart with connections through Central America or the US.' },
    ],
  },

  'roatan-vs-tulum': {
    rows: [
      { label: 'Climate', roatan: ROATAN_CLIMATE, other: 'Hot all year; rainy season roughly June–October; sargassum seaweed on beaches in some months' },
      { label: 'Setting', roatan: ROATAN_SETTING, other: 'Beach town on Mexico\'s Riviera Maya with cenotes, Mayan ruins and a big wellness scene' },
      { label: 'Entry', roatan: ROATAN_ENTRY, other: 'Visa-free tourist entry for many nationalities; length of stay decided at the border' },
      { label: 'Getting around', roatan: 'Everything you need is in one building; taxis for the rest of the island', other: 'Bikes, scooters and taxis; spread out between town and the beach' },
    ],
    sections: [
      {
        h: 'Two Caribbean bases',
        p: [
          'Tulum and Roatán are both on the Caribbean, both popular with people from North America, and both on Central or Eastern time. Tulum has become one of the most famous nomad and wellness destinations in the Americas. Roatán is less known, quieter and built around the sea and the reef.',
        ],
      },
      {
        h: 'The sea and the reef',
        p: [
          'Both sit along the Mesoamerican Barrier Reef, which runs from Mexico\'s Yucatán down past Belize to Honduras\'s Bay Islands. Tulum is famous for its cenotes, freshwater sinkholes you can swim and dive in, and for Mayan ruins on the cliffs above the beach. Roatán is known for wall dives and clear water right off the island\'s shore.',
          'Tulum\'s beaches can be affected by sargassum seaweed in some months, roughly spring and summer; check conditions before you go.',
        ],
      },
      {
        h: 'Scene and community',
        p: [
          'Tulum has a big, social scene: beach clubs, yoga retreats, festivals and a lot of visitors. It is fun, but busy and often expensive. Builders Node in Próspera is a small community of founders, engineers, researchers and creators, chosen by application, who live in one building and spend their days building.',
        ],
      },
      {
        h: 'Getting there',
        p: [
          'Tulum has its own international airport, opened in late 2023, and Cancún, about two hours away, has nonstop flights from almost everywhere in North America. Roatán\'s airport is on the island, with nonstop flights from Miami, Houston, Dallas–Fort Worth, Atlanta, Denver and Toronto.',
        ],
      },
      {
        h: 'Work setup',
        p: [
          'Internet and coworking quality in Tulum vary between neighbourhoods and buildings, so many people test a few places before settling. At Builders Node the coworking space, with an ocean view, is in the building, and the connection runs at around 260 Mbps down and 250 Mbps up.',
        ],
      },
      {
        h: 'Which should you choose?',
        list: [
          'Choose Tulum if you want a lively, social beach town, wellness retreats and cenotes',
          'Choose Roatán if you want a quieter island, a reef offshore and a community built for founders',
        ],
      },
    ],
    faq: [
      { q: 'Is Tulum or Roatán quieter?', a: 'Roatán is generally quieter. Tulum is a busy tourist destination.' },
      { q: 'Which has better diving?', a: 'Both are on the Mesoamerican Barrier Reef. Tulum is known for cenote diving; Roatán for reef and wall diving.' },
      { q: 'Are they in the same time zone?', a: 'Not quite. Tulum is on UTC−5 all year; Roatán is on UTC−6.' },
    ],
  },

  'roatan-vs-chiang-mai': {
    rows: [
      { label: 'Climate', roatan: ROATAN_CLIMATE, other: 'Cool season roughly November–February, hot season March–May, rainy season June–October; smoky air during the burning season' },
      { label: 'Setting', roatan: ROATAN_SETTING, other: 'Inland city in northern Thailand, surrounded by mountains and temples' },
      { label: 'Entry', roatan: ROATAN_ENTRY, other: 'Visa-free or visa-on-arrival for many nationalities; Thailand also has a long-stay visa aimed at remote workers' },
      { label: 'Getting around', roatan: 'Everything you need is in one building; taxis for the rest of the island', other: 'Scooters, songthaews and ride-hailing' },
    ],
    sections: [
      {
        h: 'A classic nomad base vs a Caribbean island',
        p: [
          'Chiang Mai was one of the first cities to become famous among digital nomads, thanks to low living costs, cheap and excellent food, plenty of coworking spaces and a relaxed pace. Roatán is a Caribbean island much closer to North America, with a small founder community at Builders Node.',
        ],
      },
      {
        h: 'Time zones',
        p: [
          'Chiang Mai is on UTC+7, which means 12 to 15 hours ahead of the continental US. If your clients or team are in America, you either work through the night or accept very little overlap. Roatán, on UTC−6, shares the North American working day.',
        ],
      },
      {
        h: 'Air quality and seasons',
        p: [
          'Chiang Mai has a well-known burning season, roughly February to April, when agricultural fires and forest fires can make the air quality among the worst in the world. Many nomads leave the city during those months. Roatán is an island with sea air all year; the main seasonal factors are rain from roughly October to January and the Atlantic hurricane season from June to November.',
        ],
      },
      {
        h: 'Cost of living',
        p: [
          'Chiang Mai is famously affordable, and many people live there cheaply. At Builders Node, $999/month covers your studio, coworking, gym, pool, sauna, internet and the community, so the main extra costs are food and trips.',
        ],
      },
      {
        h: 'The sea',
        p: [
          'Chiang Mai is inland, several hours from the nearest beach. On Roatán the sea is part of daily life: a swim after work, diving at the weekend, and the reef a few minutes from the building.',
        ],
      },
      {
        h: 'Which should you choose?',
        list: [
          'Choose Chiang Mai if you work with Asia, want the lowest possible costs, and enjoy mountains and temples',
          'Choose Roatán if you work with North America, want to be by the sea, and want a community of founders in one building',
        ],
      },
    ],
    faq: [
      { q: 'When should I avoid Chiang Mai?', a: 'Many people avoid the burning season, roughly February to April, because of poor air quality.' },
      { q: 'Is the internet as good on Roatán?', a: 'At Builders Node it runs at around 260 Mbps down and 250 Mbps up.' },
      { q: 'How far is Roatán from the US?', a: 'A single nonstop flight from Miami, Houston, Dallas–Fort Worth, Atlanta or Denver.' },
    ],
  },

  'roatan-vs-dubai': {
    rows: [
      { label: 'Climate', roatan: ROATAN_CLIMATE, other: 'Very hot summers, often above 40°C; pleasant winters' },
      { label: 'Setting', roatan: ROATAN_SETTING, other: 'Global business city of skyscrapers, malls and free zones' },
      { label: 'Entry', roatan: ROATAN_ENTRY, other: 'Visa-free or visa on arrival for many nationalities; the UAE also has a remote work visa' },
      { label: 'Tax', roatan: 'Próspera: rates as low as 1%–5% for companies in its framework', other: 'No personal income tax; corporate tax introduced in 2023, with free-zone regimes' },
    ],
    sections: [
      {
        h: 'Two business-friendly places, very different lives',
        p: [
          'Dubai and Próspera both attract founders with rules designed for business. Dubai does it at the scale of a global city, with free zones, a big finance and crypto scene and some of the world\'s best air connections. Próspera does it on a small scale, on a Caribbean island, with its own regulatory framework and fast company registration.',
        ],
      },
      {
        h: 'Time zones and markets',
        p: [
          'Dubai is on UTC+4: convenient for Europe, the Middle East, Africa and much of Asia, but 8 to 12 hours ahead of the continental US. Roatán, on UTC−6, keeps you in the North American working day. If your customers and investors are American, that matters every single day.',
        ],
      },
      {
        h: 'Tax and company setup',
        p: [
          'The UAE has no personal income tax and introduced a federal corporate tax in 2023, with special regimes in its free zones. Próspera has tax rates as low as 1%–5% for companies within its framework and lets you register a company in as little as 40 minutes. Próspera\'s legal status has been disputed in Honduras since 2022. In both cases your own country may still tax you, so take advice.',
        ],
      },
      {
        h: 'Cost and lifestyle',
        p: [
          'Dubai is expensive: rents, schools and going out add up quickly, and in summer most of life moves indoors. Roatán is about the outdoors: the sea, the reef, the pool on the 8th floor and dinners with other members. At Builders Node one monthly price of $999 covers your studio, coworking, gym, pool and sauna.',
        ],
      },
      {
        h: 'Community',
        p: [
          'Dubai\'s founder scene is large and international, with plenty of events and networking. Builders Node is small and personal: you live with the people you meet, and the community is chosen by application.',
        ],
      },
      {
        h: 'Which should you choose?',
        list: [
          'Choose Dubai if you are building for the Middle East, Asia or Europe, want a big city, or plan to relocate long term',
          'Choose Roatán if you work with North America and want an island, the sea and a close community of founders',
        ],
      },
    ],
    faq: [
      { q: 'Is Dubai or Próspera better for taxes?', a: 'They work very differently, and your home country may tax you either way. Talk to a tax adviser before deciding.' },
      { q: 'Which is easier to reach from the US?', a: 'Roatán is much closer, with nonstop flights from several US cities and Toronto.' },
      { q: 'What is the weather like in summer?', a: 'Dubai summers are extremely hot. Roatán is warm all year, with sea breezes.' },
    ],
  },
};
