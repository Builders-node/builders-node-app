/**
 * Longer copy for the glossary entries: history, how the idea works in
 * practice, criticisms and examples, added after each entry's own sections.
 */
import type { FAQ } from '@/components/FAQSection';
import type { Section } from '../landings';

export const GLOSSARY_EXTRA: Record<string, { sections: Section[]; faq: FAQ[] }> = {
  coliving: {
    sections: [
      {
        h: 'A short history',
        p: [
          'People have always shared homes, but modern coliving has two main roots. One is cohousing, which began in Denmark in the late 1960s and 1970s: private homes grouped around shared kitchens, gardens and common rooms, run by the residents. The other is the hacker houses and startup houses of the 2000s and 2010s, where young founders shared big houses in places like San Francisco to save money and work together.',
          'In the 2010s companies began to professionalise the idea, building or converting whole buildings into furnished rooms with shared spaces, all-in pricing and community managers. Remote work then turned coliving into a way to live in new places for a month or more at a time.',
        ],
      },
      {
        h: 'What is usually included',
        list: [
          'A private, furnished room or studio',
          'Utilities, internet and cleaning of shared areas',
          'Shared spaces such as kitchens, lounges or coworking',
          'Events and a community manager or team',
          'Flexible terms, often from one month',
        ],
      },
      {
        h: 'Coliving vs other options',
        p: [
          'Compared with a normal rental, coliving trades some space and privacy for flexibility, furniture and a community. Compared with a hotel, it is cheaper for longer stays and more social. Compared with a hostel, it gives you a private space and a stable group of people rather than a constant turnover. Compared with an Airbnb, it adds the people, the workspace and the events that a holiday apartment does not.',
        ],
      },
      {
        h: 'How to choose a coliving space',
        list: [
          'Who lives there: travellers, students, professionals or founders',
          'How private your space is: shared room, private room or own studio',
          'What is included in the price, and what costs extra',
          'Internet speed and a real place to work',
          'Minimum stay and how flexible the dates are',
          'How residents are chosen: open booking or by application',
        ],
      },
      {
        h: 'Themed and purpose-built coliving',
        p: [
          'The fastest-growing kind of coliving is built around a shared purpose. Some spaces bring together artists, some researchers, some people learning a language. Founder coliving, like Builders Node, brings together people building companies, so the community itself becomes part of the work: feedback, introductions, accountability and friendships with people who understand what you are doing.',
        ],
      },
    ],
    faq: [
      { q: 'Is coliving cheaper than renting?', a: 'It depends on the city and what is included. Coliving often costs more per square metre but includes furniture, utilities, internet, workspace and community.' },
      { q: 'Do I share a bathroom in coliving?', a: 'It depends on the space. At Builders Node every member has a private studio with its own bathroom and kitchen.' },
      { q: 'Is coliving good for couples?', a: 'Some spaces welcome couples; ask the operator. At Builders Node, ask the team when you apply.' },
    ],
  },

  prospera: {
    sections: [
      {
        h: 'How Próspera came about',
        p: [
          'In 2013 Honduras passed a law allowing Zones for Employment and Economic Development, known by their Spanish initials as ZEDEs. These zones could have their own rules for business, courts and administration, within Honduras. Próspera was one of the first projects set up under that law, on the island of Roatán, and began operating around 2020.',
          'The idea draws on earlier thinking about charter cities and special economic zones: that a defined area with clear, modern rules can attract investment and create jobs faster than reforming a whole country.',
        ],
      },
      {
        h: 'How it works for companies',
        p: [
          'Companies in Próspera can choose from a menu of regulatory options, including using the rules of other established jurisdictions for some areas, within limits set by Próspera\'s own framework. A regulatory sandbox makes it possible to register a business in as little as 40 minutes, and the tax system is simple, with rates as low as 1%–5% and minimal reporting.',
          'This has attracted startups in fields such as biotech, fintech, crypto and real estate. Startups in Próspera have raised over $50 million.',
        ],
      },
      {
        h: 'The legal dispute',
        p: [
          'Próspera is controversial. In 2022 Honduras\'s Congress repealed the ZEDE law, and in 2024 the country\'s Supreme Court ruled ZEDEs unconstitutional. Próspera\'s developers argue that the original law guaranteed their framework for decades and have brought an international arbitration claim against the Honduran government. The outcome is still unclear.',
          'Critics in Honduras have raised concerns about sovereignty, land and who benefits. Supporters argue that it brings investment, jobs and new ideas. If you are thinking of relying on Próspera\'s framework, get independent legal advice and follow the news.',
        ],
      },
      {
        h: 'What Próspera looks like on the ground',
        p: [
          'Próspera is on Roatán, the largest of Honduras\'s Bay Islands, near the island\'s airport. Duna Tower, where Builders Node is, is one of its main buildings: a residential tower with apartments, coworking, a pool, gym and sauna. Around it are offices, construction and a growing community of founders, residents and visitors.',
        ],
      },
      {
        h: 'Próspera E-Residency',
        p: [
          'You do not need to live in Próspera to use it. Próspera E-Residency lets people register and run companies there remotely. Builders Node members get help with E-Residency as part of their stay.',
        ],
      },
    ],
    faq: [
      { q: 'Is Próspera a country?', a: 'No. It is a privately governed jurisdiction on Roatán, inside Honduras, whose legal status is disputed.' },
      { q: 'Who runs Próspera?', a: 'It is developed by a private company and governed under its own framework, with a council and rules that companies and residents agree to.' },
      { q: 'Can I visit Próspera?', a: 'Yes. Builders Node offers coliving in Duna Tower in Próspera, from one month.' },
    ],
  },

  'e-residency': {
    sections: [
      {
        h: 'Where the idea of e-residency comes from',
        p: [
          'The best-known e-residency programme is Estonia\'s, launched in 2014, which lets people around the world start and run an Estonian company online. Próspera\'s E-Residency applies a similar idea to Próspera: a way for people who do not live there to take part in its framework and run companies there.',
        ],
      },
      {
        h: 'Who uses it',
        list: [
          'Founders who want to register a company in Próspera',
          'Remote businesses that want a simple, low-tax structure',
          'Projects that want to use Próspera\'s regulatory sandbox',
          'People who plan to spend time in Próspera without living there full time',
        ],
      },
      {
        h: 'How it fits with your home country',
        p: [
          'E-residency is about running a company, not about where you live. Your citizenship and your personal tax residency are still set by the countries involved, and many countries tax companies controlled by their residents even if those companies are registered abroad. A good adviser can tell you how this works for you.',
        ],
      },
      {
        h: 'Risks to understand',
        p: [
          'Because Próspera\'s legal status has been disputed in Honduras since 2022, think about how that could affect a company registered there, and what would happen if the rules changed. Many founders use Próspera alongside a company in a more established jurisdiction rather than instead of one.',
        ],
      },
    ],
    faq: [
      { q: 'Is Próspera E-Residency the same as Estonian e-residency?', a: 'No. They are separate programmes. Próspera\'s is for its own framework.' },
      { q: 'Can I open a bank account with E-Residency?', a: 'Banking depends on the bank and your circumstances. Ask an adviser.' },
      { q: 'How long does it take?', a: 'Builders Node members get help with the process during their stay; timings depend on your case.' },
    ],
  },

  'startup-society': {
    sections: [
      {
        h: 'Where the term comes from',
        p: [
          'The phrase became common in the 2010s among people interested in new cities, charter cities and network states. The Startup Societies Foundation, and later writers such as Balaji Srinivasan, used it for small, opt-in communities that try out new ways of living and governing, the way a startup tries out a new product.',
        ],
      },
      {
        h: 'Examples of the idea in practice',
        list: [
          'Special jurisdictions such as Próspera on Roatán',
          'Pop-up cities, where people live together for a few weeks or months, such as Zuzalu in Montenegro in 2023',
          'Long-running coliving communities built around shared values',
          'Projects like Network School, linked to the network state movement',
        ],
      },
      {
        h: 'Why people join them',
        p: [
          'Most members are not trying to start a country. They want to live among people who share their interests, work on ambitious projects and see new ideas tested in practice. A startup society gives them a place to do that, for a month or for years.',
        ],
      },
      {
        h: 'Criticisms',
        p: [
          'Critics argue that some startup societies serve mainly wealthy outsiders, can conflict with local communities and governments, and may promise more than they deliver. Supporters answer that experiments are how better institutions are found, and that joining is always voluntary. Both views are worth hearing.',
        ],
      },
      {
        h: 'Living in one',
        p: [
          'At Builders Node, the startup society is practical: founders, engineers, researchers and creators living in Duna Tower in Próspera, working on their own projects and sharing dinners, workshops and weekends. Stays start from one month.',
        ],
      },
    ],
    faq: [
      { q: 'What is the difference between a startup society and a charter city?', a: 'A charter city is a new city with its own legal charter. A startup society is broader: any opt-in community experimenting with new ways of living, with or without its own legal rules.' },
      { q: 'Are startup societies legal?', a: 'Most are ordinary communities inside existing countries and follow local law. Special jurisdictions like Próspera depend on agreements with the host country.' },
      { q: 'Who joins startup societies?', a: 'Often founders, engineers, researchers and creators interested in new ideas about how to live and work.' },
    ],
  },

  'network-state': {
    sections: [
      {
        h: 'The steps Balaji describes',
        p: [
          'In The Network State, Balaji Srinivasan sets out a path. First, a founder gathers an online community around a shared purpose. The community learns to act together, building trust and an internal economy. Then members start meeting in person and buying or renting places to live, sometimes spread across many countries. Over time, as the community grows, it seeks recognition from existing states.',
        ],
      },
      {
        h: 'Key terms',
        list: [
          'Startup society: an early, smaller version of the idea',
          'Network union: a community that acts together, for example to buy or build',
          'Network archipelago: physical locations spread across many places, linked online',
          'Network state: the end goal, with recognition from existing countries',
        ],
      },
      {
        h: 'Real projects connected to the idea',
        p: [
          'Most real-world projects are small steps rather than states. Balaji\'s Network School, launched in 2024 in Southeast Asia, brings people together to study and build in person. Pop-up cities like Zuzalu gather a community in one place for a few weeks. Places like Próspera, with their own regulatory frameworks, are often discussed as possible homes for such communities.',
        ],
      },
      {
        h: 'Criticism and debate',
        p: [
          'The idea is debated. Critics ask who network states would really serve, how they would relate to existing citizens and governments, and whether online communities can hold together in the physical world. Supporters argue that the internet already lets people form communities around shared values, and that giving them places to live is a natural next step.',
        ],
      },
      {
        h: 'How Builders Node fits',
        p: [
          'Builders Node is not a network state. It is a coliving community in Próspera where people interested in these ideas, along with founders, engineers and creators, can live and work together for a month or more, and see for themselves what a new kind of community feels like.',
        ],
      },
    ],
    faq: [
      { q: 'Is the book free?', a: 'The Network State has been made available to read free online, as well as in print.' },
      { q: 'Does any network state exist yet?', a: 'Not in the full sense Balaji describes. Most projects are early experiments, such as startup societies and pop-up cities.' },
      { q: 'How is this related to crypto?', a: 'Many people in the movement come from crypto, and the book discusses using blockchains for records, payments and governance.' },
    ],
  },

  'charter-city': {
    sections: [
      {
        h: 'Paul Romer\'s argument',
        p: [
          'In a widely watched 2009 talk, the economist Paul Romer, who later won the Nobel Prize, argued that rules matter as much as technology for growth, and that it is very hard to change a country\'s rules all at once. His proposal was to start new cities with good rules on empty land, invite people to move there by choice, and let success spread.',
        ],
      },
      {
        h: 'Examples and precedents',
        list: [
          'Shenzhen, a special economic zone from 1980, often cited as the model',
          'Hong Kong, as an example of a city with different rules from its neighbours',
          'Dubai\'s free zones, with their own business rules and courts',
          'Honduras\'s attempts at new jurisdictions, from 2011 onwards',
          'Próspera on Roatán, set up under Honduras\'s ZEDE law',
        ],
      },
      {
        h: 'Charter cities in Honduras',
        p: [
          'Honduras tried to create a charter city in 2011 with support from Romer, but the courts struck the law down in 2012. A new law creating ZEDEs followed in 2013, and Próspera was set up under it. That law was repealed in 2022 and the Supreme Court later declared ZEDEs unconstitutional, which is why Próspera\'s legal status is disputed today.',
        ],
      },
      {
        h: 'Arguments for and against',
        p: [
          'Supporters say charter cities can create jobs, attract investment and show what better rules look like in practice. Critics worry about sovereignty, the rights of people already living on the land, and who controls the new rules. The history in Honduras shows how much depends on the agreement with the host country and on local support.',
        ],
      },
      {
        h: 'Organisations working on the idea',
        p: [
          'The Charter Cities Institute, founded in 2017, researches and promotes charter cities and advises governments on how to design them. Many new-city projects around the world, from Africa to Latin America, draw on the same ideas.',
        ],
      },
    ],
    faq: [
      { q: 'What is the difference between a charter city and a special economic zone?', a: 'A special economic zone usually changes a few rules, such as taxes or customs. A charter city aims for a whole city with its own wider set of rules.' },
      { q: 'Did Paul Romer stay involved in Honduras?', a: 'He supported the early 2011 plan but stepped away from the project in 2012.' },
      { q: 'Are there charter cities today?', a: 'Several projects describe themselves that way, and Próspera is often cited as one, though its legal status is disputed.' },
    ],
  },

  'digital-nomad': {
    sections: [
      {
        h: 'Where the term comes from',
        p: [
          'The phrase was popularised by the 1997 book Digital Nomad by Tsugio Makimoto and David Manners, who predicted that technology would let people work from anywhere. It took broadband, laptops, cloud software and, above all, the shift to remote work after 2020 for the lifestyle to become common.',
        ],
      },
      {
        h: 'Kinds of digital nomads',
        list: [
          'Remote employees working for a company based somewhere else',
          'Freelancers and consultants with clients around the world',
          'Founders and indie hackers running their own businesses',
          'Creators earning from content, courses or communities',
        ],
      },
      {
        h: 'Digital nomad visas',
        p: [
          'Many countries now offer visas aimed at remote workers, letting people stay for longer than a tourist visit while working for employers or clients abroad. Requirements usually include proof of income and health insurance. For short stays, many nomads travel on tourist entry instead; check whether working remotely is allowed on the entry you use.',
        ],
      },
      {
        h: 'Taxes and admin',
        p: [
          'Being a nomad does not mean you stop paying tax. Where you owe tax depends on your citizenship, where you are resident and how long you spend in each country. US citizens, for example, are taxed on worldwide income wherever they live. Talk to an adviser who understands remote work.',
        ],
      },
      {
        h: 'The hardest part: community',
        p: [
          'Most experienced nomads say the hardest thing is not the travel or the admin. It is loneliness and the constant effort of starting over. That is why coliving has grown alongside nomadism: it gives you a ready-made group of people in each new place. At Builders Node that group is founders, engineers, researchers and creators.',
        ],
      },
    ],
    faq: [
      { q: 'How do digital nomads earn money?', a: 'Through remote jobs, freelancing, running their own companies or creating content.' },
      { q: 'What do digital nomads need most?', a: 'Reliable internet, a good place to work, a workable time zone, flexible housing and a community.' },
      { q: 'Is Roatán good for digital nomads?', a: 'It suits nomads who work with North America: UTC−6 all year, nonstop flights from several US cities and Toronto, and founder coliving at Builders Node.' },
    ],
  },
};
