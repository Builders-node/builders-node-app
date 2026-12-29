/**
 * Longer copy for the "coliving for …" pages: added after each page's own
 * sections, so the existing text stays exactly as it was. Facts about
 * Builders Node match the homepage and its FAQ; anything about law, tax or
 * visas is kept general and points people to an adviser.
 */
import type { FAQ } from '@/components/FAQSection';
import type { Section } from '../landings';

export const AUDIENCE_EXTRA: Record<string, { sections: Section[]; faq: FAQ[] }> = {
  'startup-founders': {
    sections: [
      {
        h: 'Why founders leave their city for a month',
        p: [
          'Most founders do not lack ideas. They lack long, unbroken stretches of time. At home the week fills up with coffees, errands, events and the slow drag of everyday life, and the hard work, the product decisions, the rewrite, the fundraising deck, keeps moving to next week.',
          'A month somewhere else resets that. Everything you need is in one building, nobody expects you anywhere, and the people around you are doing the same kind of work. Founders who come to Builders Node usually arrive with one or two big goals for the month, and the setting makes it much easier to actually hit them.',
        ],
      },
      {
        h: 'What founders work on here',
        p: [
          'Members use their stay for very different stages of a company. Some are pre-idea and want time to explore. Some are building a first version and need weeks of uninterrupted engineering. Some are raising a round and want to be on North American hours while living somewhere calmer. Others are running an established company remotely and simply want a better place to do it.',
        ],
        list: [
          'Shipping a first version or a major rewrite',
          'Preparing a fundraise, a deck or a data room',
          'Finding product-market fit with customer calls on US hours',
          'Setting up a company in Próspera',
          'Taking a step back to plan the next year',
        ],
      },
      {
        h: 'The community, and why it is small on purpose',
        p: [
          'Builders Node is a community, not a hotel. Every application is read by a person, and the team looks for people who are building something and who will add to the group. That is what keeps the conversations useful: you are surrounded by people who understand runway, hiring and launches without needing them explained.',
          'Founder sessions are where members show what they are working on and ask for honest feedback. Workshops cover practical topics. Community dinners, pickleball, diving and weekend trips are where people get to know each other, and where a lot of the best introductions happen.',
        ],
      },
      {
        h: 'Próspera for founders, in more detail',
        p: [
          'Próspera has its own regulatory framework for business, designed to make starting a company quick. Its regulatory sandbox is what makes registration in as little as 40 minutes possible, and its tax system is simple, with rates as low as 1%–5% and minimal reporting.',
          'For many founders the attraction is not only the paperwork. It is being in a place where new ways of running companies and cities are being tried in practice, and meeting the people doing it. Próspera\'s legal status has been disputed in Honduras since 2022, so treat it as one option among several and get legal and tax advice for your own situation.',
        ],
      },
      {
        h: 'Roatán as a place to live',
        p: [
          'Roatán is the largest of Honduras\'s Bay Islands, a long, narrow island in the western Caribbean. It sits on the Mesoamerican Barrier Reef, the largest reef system in the Western Hemisphere, so the water is clear and the diving and snorkelling are some of the best in the region. English is widely spoken on the island, and US dollars are accepted in many places alongside the Honduran lempira.',
          'The weather is warm all year. The drier months are usually from around February to August, and the rainier season runs roughly from October to January. The Atlantic hurricane season officially runs from June to November.',
        ],
      },
      {
        h: 'What it costs, compared with staying home',
        p: [
          'A stay is $999 a month. That covers your private furnished studio, coworking with an ocean view, the pool, gym and sauna, internet at around 260 Mbps, the community and its events, and help with Próspera E-Residency. Food, flights and personal spending are on top.',
          'For founders coming from San Francisco, New York, London or Toronto, that is often less than rent alone at home, with a desk, a gym membership and a network included. A meal plan and help setting up a company are optional add-ons.',
        ],
      },
      {
        h: 'How to apply',
        p: [
          'Applications take a few minutes. Tell the team what you are building and when you would like to come. Someone reads every application and replies personally. Stays start from one month, and if your plans change the team will try to work out new dates with you.',
        ],
      },
    ],
    faq: [
      { q: 'Is Builders Node an accelerator or incubator?', a: 'No. It is coliving for founders and builders. There is no programme, no equity and nothing you have to attend.' },
      { q: 'Can I bring a co-founder?', a: 'Yes. Each person applies and has their own studio, and co-founders often come together to work side by side for a month.' },
      { q: 'What should I bring?', a: 'Your clothes and your laptop. Studios are fully furnished with a desk, chair, kitchen, AC and a washing machine.' },
    ],
  },

  'ai-founders': {
    sections: [
      {
        h: 'Why AI builders need a different kind of month',
        p: [
          'Work in AI moves in long arcs: reading papers, running experiments, waiting on training jobs, debugging evaluations, rewriting the pipeline. It rewards long blocks of concentration and punishes constant interruption. That is exactly what a city week tends to break up.',
          'At Builders Node your studio, desk and coworking space are in the same building, the internet is fast in both directions, and there is nothing to commute to. You can work deep for hours, and when you surface there are other people around who are working on similar problems.',
        ],
      },
      {
        h: 'Infrastructure for remote AI work',
        p: [
          'Most AI work today runs on remote compute, so what matters locally is a reliable, symmetric connection. With around 260 Mbps down and 250 Mbps up you can pull large model weights and datasets, push checkpoints, keep long SSH sessions to cloud GPUs and run video calls without fighting for bandwidth.',
        ],
        list: [
          'Fast, symmetric internet in your studio and the coworking space',
          'A proper desk and chair in your own apartment',
          'Coworking with an ocean view, a floor away',
          'US working hours for calls with investors and customers',
        ],
      },
      {
        h: 'Who you will meet',
        p: [
          'Members include AI researchers, machine learning engineers and founders building AI products, alongside founders in other fields, crypto builders and creators. That mix is useful: you get technical depth from people who know the field, and product and go-to-market perspective from people who do not live in it every day.',
          'Founder sessions are a good place to demo something rough and see how people react. Many members find their first users, testers or collaborators this way.',
        ],
      },
      {
        h: 'Turning research into a company',
        p: [
          'If you are moving from research or a side project to a company, Próspera can make the first legal step quick: a company can be registered in as little as 40 minutes through its regulatory sandbox, and members get help with Próspera E-Residency. Whether that structure suits you depends on where you and your investors are, so talk to a lawyer before deciding.',
        ],
      },
      {
        h: 'Balance that keeps you productive',
        p: [
          'Long build sessions are easier to sustain when the rest of life is easy. The gym and sauna are in the building, the pool is on the 8th floor, and the reef is a short ride away. Members often split the day: deep work in the morning, a swim or a game of pickleball in the afternoon, and another session in the evening.',
        ],
      },
    ],
    faq: [
      { q: 'Can I train models locally?', a: 'Your studio is a normal apartment, so most members use cloud compute and work over the fast connection rather than bringing their own GPU servers.' },
      { q: 'Are there other AI people there?', a: 'Yes. Members include AI researchers, engineers and founders, as well as builders in other fields.' },
      { q: 'Is it quiet enough for focused work?', a: 'Yes. You have a private studio, and nothing is mandatory, so you can keep your own schedule.' },
    ],
  },

  'software-engineers': {
    sections: [
      {
        h: 'A remote job, a different view',
        p: [
          'If you already work remotely, the hardest part of working from somewhere else is not the travel. It is keeping the job working: a stable connection, a real desk, a time zone your team can live with and a quiet place for calls. Builders Node is set up for exactly that, so you can spend a month or more by the Caribbean without your team noticing anything but a better background.',
        ],
      },
      {
        h: 'Your workday, hour by hour',
        p: [
          'A typical day for an engineer here: an early start at the desk in your studio or in the coworking space, stand-up at the same time as always, a long block of focused work, lunch, an afternoon of meetings or pairing, then the gym, the pool or a sunset swim. On Fridays the community often plans something for the weekend.',
          'Because Roatán stays on UTC−6 all year, there is no daylight-saving shuffle to explain to your team. In the northern winter you are on the same clock as Chicago, Dallas and Houston.',
        ],
      },
      {
        h: 'Practical things engineers ask about',
        list: [
          'Internet: around 260 Mbps down and 250 Mbps up',
          'Desk and chair in your own studio, plus coworking a floor away',
          'Kitchen in every studio and a supermarket about 10 minutes away',
          'Washing machine in the studio, so packing light is easy',
          'Gym, pool and sauna in the building for after work',
        ],
      },
      {
        h: 'Check with your employer first',
        p: [
          'Many companies allow remote work from abroad for a limited time, but policies vary: some limit the number of days, some need security sign-off, and some restrict certain countries for tax or compliance reasons. Ask your manager or HR before you book, and check how a stay abroad affects your own tax position.',
        ],
      },
      {
        h: 'Side projects and the next step',
        p: [
          'Many engineers come with a side project they never have time for at home. A month here, around founders and other builders, is often what turns it into something real. If it does, Próspera lets you register a company in as little as 40 minutes, and members get help with E-Residency.',
        ],
      },
    ],
    faq: [
      { q: 'Is the internet reliable enough for on-call?', a: 'The building has around 260 Mbps down and 250 Mbps up. As with anywhere, many engineers on call also keep a mobile data plan as a backup.' },
      { q: 'Are there other engineers?', a: 'Yes. Members include software engineers, AI researchers and founders, so there is usually someone to talk shop with.' },
      { q: 'Can I come for longer than a month?', a: 'Yes. One month is the minimum and many members stay longer.' },
    ],
  },

  'crypto-builders': {
    sections: [
      {
        h: 'Próspera and the crypto world',
        p: [
          'Próspera has long attracted attention from people in crypto. It is built around the idea that new rules can be written for a defined place, and its framework was designed to be friendly to new kinds of businesses. Bitcoin is accepted by some businesses around Próspera, and conversations about crypto, governance and new institutions are part of everyday life there.',
          'For builders, the appeal is being somewhere people already understand what you are doing, and where experiments in governance and finance are not abstract.',
        ],
      },
      {
        h: 'What you can build while you are here',
        p: [
          'Members use the time in different ways: shipping protocol upgrades, building wallets and tooling, running DAOs, writing research, or setting up the legal side of a project. The building gives you a quiet place to work and the community gives you people to test ideas on.',
        ],
        list: [
          'Focused engineering time with fast, symmetric internet',
          'Founder sessions to demo and get feedback',
          'Help with Próspera E-Residency',
          'Optional help setting up a company',
        ],
      },
      {
        h: 'Regulation: be careful and get advice',
        p: [
          'Crypto rules differ a lot between countries, and where you are a citizen and resident still matters even if your company is registered elsewhere. Próspera\'s legal status has also been disputed in Honduras since the country repealed its ZEDE law in 2022. Talk to a lawyer about your specific project before you rely on any jurisdiction, including Próspera.',
        ],
      },
      {
        h: 'Network states, startup societies and the people behind them',
        p: [
          'Many members are interested in the ideas behind network states and startup societies: communities that form around shared values and then build physical places to live and work. Builders Node is one of those places. Living here for a month is a practical way to see what works, what does not, and who is building it.',
        ],
      },
      {
        h: 'Life outside the code',
        p: [
          'Roatán sits on the Mesoamerican Barrier Reef. Members dive, snorkel, play pickleball, go to long-table community dinners and take weekend trips around the island. The pool and sauna are on the 8th floor of Duna Tower, where you live.',
        ],
      },
    ],
    faq: [
      { q: 'Can I pay in crypto?', a: 'Ask the team when you apply about the payment options currently available.' },
      { q: 'Does Builders Node give legal advice on crypto?', a: 'No. Members get help with Próspera E-Residency, but for legal or tax questions about your project you should talk to a qualified adviser.' },
      { q: 'Who else will be there?', a: 'Crypto builders, founders, engineers, AI researchers and creators.' },
    ],
  },

  'digital-nomads': {
    sections: [
      {
        h: 'Why Roatán works for nomads from North America',
        p: [
          'Many popular nomad bases are a long way from North America: Bali and Chiang Mai are a day of travel and 12 or more hours ahead. Roatán is a single nonstop flight from several US cities and Toronto, and it stays on UTC−6 all year, so your working day lines up with clients and teams across the US and Canada.',
          'It is also small and calm. There is no big-city traffic, the sea is never far away, and the reef is right offshore.',
        ],
      },
      {
        h: 'Roatán at a glance',
        list: [
          'The largest of Honduras\'s Bay Islands, in the western Caribbean',
          'On the Mesoamerican Barrier Reef, the largest reef system in the Western Hemisphere',
          'English widely spoken, alongside Spanish',
          'US dollars accepted in many places, alongside the lempira',
          'Warm all year; drier roughly February to August',
          'Airport: Juan Manuel Gálvez International (RTB)',
        ],
      },
      {
        h: 'Coliving vs an Airbnb on your own',
        p: [
          'You can rent a holiday apartment on Roatán, but you would be working from your kitchen table, sorting out internet yourself and spending evenings alone. Coliving gives you a furnished studio, a coworking space, a gym, a pool and a group of people to spend time with, for one monthly price.',
          'At Builders Node the community is built around founders and builders, so it suits nomads who are working on something of their own or who want to be around people who are.',
        ],
      },
      {
        h: 'Things to do on the island',
        list: [
          'Diving and snorkelling on the reef',
          'West Bay and West End beaches',
          'Pickleball and the gym in the building',
          'Community dinners and founder sessions',
          'Weekend trips around the island',
        ],
      },
      {
        h: 'Planning your stay',
        p: [
          'Stays start from one month. Many nomads come for one to three months, often over the North American winter. Check the entry rules for your passport before you book, keep your passport valid for at least six months after you arrive, and plan for health insurance that covers you abroad.',
        ],
      },
    ],
    faq: [
      { q: 'Is Roatán safe?', a: 'Like anywhere, use common sense. Many visitors spend time on the island every year. Check your government\'s travel advice before you go.' },
      { q: 'When is the best time to come?', a: 'The drier months are roughly February to August. Many nomads from North America come in winter.' },
      { q: 'Do I need a car?', a: 'No. Everything you need day to day is in the building, and taxis can take you around the island.' },
    ],
  },

  'content-creators': {
    sections: [
      {
        h: 'Why creators come to Roatán',
        p: [
          'Most creator houses are in big cities. Roatán gives you something different to film: turquoise water, coral reefs, jungle hills and sunsets over the sea, all within a short ride of your desk. And because you are living among founders and builders, there is always a story about someone making something.',
        ],
      },
      {
        h: 'A setup for publishing every day',
        list: [
          'Uploads at around 250 Mbps, so long videos go up quickly',
          'Your own studio for recording and editing',
          'Coworking with an ocean view for editing sessions',
          'A pool, gym and sauna in the building',
          'Reefs and beaches a short ride away',
        ],
      },
      {
        h: 'Collaborating with founders',
        p: [
          'Founders often need creators, and creators often want to understand how companies are built. Members collaborate on launch videos, podcasts, documentaries about Próspera and new cities, and their own channels. Founder sessions are a good place to find people with something interesting to say.',
        ],
      },
      {
        h: 'Filming respectfully',
        p: [
          'Builders Node is people\'s home. Ask before filming other members, and check with the team about filming in shared spaces. Most people are happy to help when asked.',
        ],
      },
      {
        h: 'Turning content into a business',
        p: [
          'If your channel is becoming a company, Próspera lets you register a business in as little as 40 minutes, and members get help with E-Residency. Talk to an adviser about how that fits with where you live and pay tax.',
        ],
      },
    ],
    faq: [
      { q: 'Can I fly a drone?', a: 'Drone rules depend on local regulations and where you fly. Check the rules before you fly, and ask the team about the building.' },
      { q: 'Are there other creators?', a: 'Yes. Members include content creators as well as founders, engineers and researchers.' },
      { q: 'Is there a quiet place to record?', a: 'Your private studio is yours, so you can record there.' },
    ],
  },

  'indie-hackers': {
    sections: [
      {
        h: 'The problem with building alone',
        p: [
          'Indie hackers and solo founders trade a team for freedom, and the cost is that nobody else keeps the momentum going. Weeks blur, the launch keeps slipping and it is easy to lose confidence. Being around other people who ship every week is one of the simplest fixes there is.',
        ],
      },
      {
        h: 'A month built for shipping',
        p: [
          'Members often set themselves a goal for the month: launch, reach a revenue number, finish a feature, or validate a new idea. With your home, desk and gym in one building and nothing mandatory on the calendar, you get far more hours of real work than at home.',
        ],
        list: [
          'Set a goal for the month and share it at a founder session',
          'Work in long, uninterrupted blocks',
          'Get honest feedback from other builders',
          'Launch before you leave',
        ],
      },
      {
        h: 'Costs that fit a bootstrapped budget',
        p: [
          '$999 a month includes your furnished studio, coworking, pool, gym, sauna, internet and the community. Cooking in your own kitchen keeps food costs down, and a meal plan is available as an add-on if you prefer not to cook.',
        ],
      },
      {
        h: 'Feedback from people who build',
        p: [
          'The people around you are founders, engineers, AI researchers and creators. Many have launched products, raised money or built audiences. Founder sessions and workshops give you a structured place to ask for feedback; dinners and the pool give you the informal version.',
        ],
      },
    ],
    faq: [
      { q: 'Do I need revenue or funding to apply?', a: 'No. Members include solo founders at every stage, including people working on their first product.' },
      { q: 'Is there accountability?', a: 'Nothing is mandatory, but founder sessions are a good place to share your goals and progress with other builders.' },
      { q: 'Can I work on more than one project?', a: 'Of course. Your time is your own.' },
    ],
  },
};
