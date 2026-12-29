/**
 * Longer copy for the "coliving from …" pages, added after each page's own
 * sections. Travel and entry details are kept general: rules change, and
 * every page already tells people to check official advice.
 */
import type { FAQ } from '@/components/FAQSection';
import type { Section } from '../landings';

const ARRIVAL: Section = {
  h: 'Arriving on Roatán',
  p: [
    'You land at Juan Manuel Gálvez International Airport (RTB), on the island itself, so there is no ferry or second flight to the Honduran mainland. Immigration and customs are in the terminal. From the airport it is a short drive to Duna Tower in Próspera, where you will live.',
    'Bring a passport valid for at least six months after you arrive, and be ready to show an onward or return ticket and the address where you are staying. Officers decide how long you can stay; visitors are usually given up to 90 days.',
  ],
};

const MONEY: Section = {
  h: 'Money, phones and everyday life',
  list: [
    'Currency: the Honduran lempira, with US dollars accepted in many places',
    'Cards are accepted in many shops and restaurants; carry some cash for small purchases',
    'English is widely spoken on Roatán, alongside Spanish',
    'Local SIM cards and eSIMs are easy to get for a mobile backup',
    'Power sockets are the same type as in the US and Canada (120 V)',
  ],
};

export const COUNTRY_EXTRA: Record<string, { sections: Section[]; faq: FAQ[] }> = {
  'united-states': {
    sections: [
      {
        h: 'Why Americans choose Roatán',
        p: [
          'For a lot of Americans, the choice is between somewhere far away and exotic, like Bali or Lisbon, and somewhere close and easy. Roatán is both: a Caribbean island on the second-largest barrier reef in the world, a single nonstop flight from several big US cities, and on Central Time all year.',
          'That means you can keep your job, your clients and your calendar exactly as they are, and change everything else for a month or more.',
        ],
      },
      {
        h: 'Planning your flight',
        p: [
          'If you live near Miami, Houston, Dallas–Fort Worth, Atlanta or Denver, you can fly nonstop. From the West Coast, the Northeast or the Midwest, most routes connect once through one of those hubs, so a door-to-door trip is usually a single day. Winter brings extra seasonal routes, including from Minneapolis.',
          'Schedules change every season, so check the airlines directly and book early for the busy winter months.',
        ],
      },
      ARRIVAL,
      {
        h: 'Working US hours from the island',
        p: [
          'Because Honduras does not use daylight saving, the time difference with the US moves twice a year. In winter Roatán matches Central Time, is one hour behind New York and two hours ahead of Los Angeles. In summer it is two hours behind New York, one hour behind Chicago, level with Denver and one hour ahead of Los Angeles.',
          'Either way, the whole US working day falls inside normal hours on the island: an East Coast 9 a.m. stand-up is at 7 or 8 a.m. on Roatán, and a West Coast 5 p.m. wrap-up is at 6 or 7 p.m.',
        ],
      },
      {
        h: 'Health insurance and phone plans',
        p: [
          'Most US health plans give limited or no cover abroad, so many members buy travel medical insurance for the length of their stay. Check whether your phone plan includes international roaming in Honduras; if not, a local SIM or an eSIM is an easy backup.',
        ],
      },
      MONEY,
    ],
    faq: [
      { q: 'Can I keep working for my US employer?', a: 'Many people do, but check your employer\'s policy on working abroad and your own tax situation first.' },
      { q: 'Do I need travel insurance?', a: 'It is strongly recommended. Many US health plans have limited cover abroad.' },
      { q: 'Is the time difference the same all year?', a: 'No. Roatán does not change its clocks, so it matches Central Time in winter and is one hour behind it in summer.' },
    ],
  },

  canada: {
    sections: [
      {
        h: 'A Caribbean winter without changing your job',
        p: [
          'For many Canadians the hardest months are January to March. Roatán is warm all year, and those months fall in the island\'s drier season. You can spend them by the sea, swimming and diving after work, while keeping the same clients, team and meeting times.',
        ],
      },
      {
        h: 'Getting there from across Canada',
        p: [
          'Toronto has nonstop flights to Roatán, and Montreal adds seasonal flights in winter. From Vancouver, Calgary, Edmonton, Winnipeg, Ottawa or Halifax, most people connect once, either in Toronto or in a US hub such as Houston, Dallas–Fort Worth or Miami. If you connect in the US, check what documents you need for the transit.',
        ],
      },
      ARRIVAL,
      {
        h: 'The time difference across Canada',
        list: [
          'Toronto, Montreal, Ottawa: 1 hour behind in winter, 2 in summer',
          'Winnipeg: same time in winter, 1 hour behind in summer',
          'Calgary, Edmonton: 1 hour ahead in winter, same time in summer',
          'Vancouver: 2 hours ahead in winter, 1 hour ahead in summer',
        ],
      },
      {
        h: 'Insurance and staying covered',
        p: [
          'Provincial health plans usually cover very little abroad, so most Canadians buy travel medical insurance for the length of the stay. Some provinces also have rules about how long you can be away each year and keep your coverage, so check yours before planning a long winter away.',
        ],
      },
      MONEY,
    ],
    faq: [
      { q: 'What is the best time for Canadians to come?', a: 'Winter is the most popular, when the seasonal Montreal flights run and the island is in its drier season.' },
      { q: 'Will I lose provincial health coverage?', a: 'Rules differ by province and depend on how long you are away. Check with your province before you go.' },
      { q: 'Can I pay in Canadian dollars?', a: 'Stays are priced in US dollars, at $999/month.' },
    ],
  },

  'united-kingdom': {
    sections: [
      {
        h: 'Why come from the UK',
        p: [
          'For British founders and remote workers, Roatán offers something unusual: warm weather and the sea all year, plus a time zone that sits between London and the US. Your late mornings overlap with the UK afternoon, and the rest of the day lines up with American customers, investors and teammates.',
          'If you are building for the US market, a month or more on North American hours, among other founders, is a good way to get closer to it without moving to an expensive US city.',
        ],
      },
      {
        h: 'Planning the journey',
        p: [
          'The usual route is London to a US hub, then a nonstop to Roatán. Miami, Houston, Dallas–Fort Worth and Atlanta all have nonstop flights to the island. With a good connection the trip takes a long day; many people break it with a night in the US.',
          'Transit through the US normally requires an approved ESTA, even if you never leave the airport, so apply well before you fly.',
        ],
      },
      ARRIVAL,
      {
        h: 'Your working day from Roatán',
        p: [
          'A 9 a.m. call in London is at 3 a.m. on Roatán in winter and 2 a.m. in summer, so UK mornings are hard. UK afternoons are easier: 2 p.m. in London is 8 a.m. on the island in winter. Many British members keep UK calls to their morning and spend the afternoon on deep work or calls with North America.',
        ],
      },
      {
        h: 'Insurance, phones and money',
        p: [
          'The GHIC does not cover you in Honduras, so buy travel insurance with good medical cover. Check your mobile plan\'s roaming charges for Honduras, or pick up a local SIM or eSIM. Most members use a card with no foreign-transaction fees and carry a little cash.',
        ],
      },
    ],
    faq: [
      { q: 'How long does it take to get there from London?', a: 'Usually a long day with one connection in the US, depending on the route and connection time.' },
      { q: 'Can I work UK hours?', a: 'Only partly. UK afternoons overlap with Roatán mornings; UK mornings fall in the middle of the night.' },
      { q: 'Is it worth it for a month?', a: 'Many members come for one to three months, often over the British winter.' },
    ],
  },

  europe: {
    sections: [
      {
        h: 'Why European founders come',
        p: [
          'Many European founders sell to the US, raise from American investors or hire across the Atlantic. Living on North American hours for a month or more, among founders who do the same, makes that much easier, and Roatán offers it with the sea, the reef and warm weather instead of a big US city.',
        ],
      },
      {
        h: 'Routes from Europe',
        p: [
          'Most people fly from a major European hub to the US and take a nonstop from Miami, Houston, Dallas–Fort Worth or Atlanta to Roatán. Others travel via Madrid to Central America and connect onward. Whichever route you take, allow a full day of travel and consider a night stop on the way.',
          'Changing planes in the US under the Visa Waiver Program usually requires an approved ESTA.',
        ],
      },
      ARRIVAL,
      {
        h: 'Time differences across Europe',
        list: [
          'Lisbon and Dublin: 6 hours behind in winter, 7 in summer',
          'Berlin, Paris, Madrid, Amsterdam: 7 hours behind in winter, 8 in summer',
          'Athens, Helsinki, Kyiv: 8 hours behind in winter, 9 in summer',
        ],
      },
      {
        h: 'Insurance and practical matters',
        p: [
          'The European Health Insurance Card does not cover Honduras, so take out travel insurance with medical cover. Bring a plug adapter for US-style sockets. Most members use a card with low foreign-exchange fees and keep some US dollars in cash.',
        ],
      },
      {
        h: 'Language',
        p: [
          'Roatán is unusual in Honduras because English is widely spoken, a legacy of the island\'s history. Spanish is the national language, and members who want to practise will find plenty of chances, but you can get by in English.',
        ],
      },
    ],
    faq: [
      { q: 'Can I work European hours from Roatán?', a: 'Only partly. European afternoons overlap with early mornings on Roatán. Most European members shift towards North American hours.' },
      { q: 'Do I need to speak Spanish?', a: 'No. English is widely spoken on Roatán.' },
      { q: 'What plug adapter do I need?', a: 'Honduras uses US-style sockets at 120 V.' },
    ],
  },
};
