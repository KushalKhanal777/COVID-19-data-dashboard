import type { NewsArticle } from '../types.js'

const DAY = 24 * 60 * 60 * 1000

function iso(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * DAY).toISOString().replace('T', ' ').slice(0, 16)
}

export const FALLBACK_NEWS: NewsArticle[] = [
  {
    title: 'WHO declares end of COVID-19 as a global health emergency',
    description:
      'The WHO Director-General accepted the recommendation of the Emergency Committee and declared the pandemic no longer constitutes a public health emergency of international concern.',
    url: 'https://www.who.int/news/item/05-05-2023-statement-on-the-fifteenth-meeting-of-the-international-health-regulations-(2005)-emergency-committee-regarding-the-coronavirus-disease-(covid-19)-pandemic',
    image: '',
    source: 'World Health Organization',
    publishedAt: iso(1180),
    content: 'The emergency committee recommended that COVID-19 no longer meets the definition of a public health emergency of international concern.',
  },
  {
    title: 'Coronavirus disease (COVID-19): WHO fact sheet',
    description:
      'Overview of COVID-19 symptoms, transmission, prevention and vaccination from the World Health Organization, including the most recent guidance for the public.',
    url: 'https://www.who.int/news-room/fact-sheets/detail/coronavirus-disease-(covid-19)',
    image: '',
    source: 'World Health Organization',
    publishedAt: iso(600),
    content: 'WHO continues to monitor the situation and issues updated technical guidance as the virus evolves.',
  },
  {
    title: 'WHO says COVID no longer a global health emergency',
    description:
      'Reporting on the end of the public health emergency of international concern designation after more than three years of the pandemic.',
    url: 'https://www.reuters.com/world/who-says-covid-19-no-longer-global-health-emergency-2023-05-05/',
    image: '',
    source: 'Reuters',
    publishedAt: iso(1179),
    content: 'The WHO move comes as the coronavirus has killed more than 6.9 million people and infected more than 765 million globally.',
  },
  {
    title: 'Coronavirus (COVID-19) overview from the U.S. CDC',
    description:
      'The latest U.S. guidance on COVID-19 symptoms, testing, treatment, isolation and staying up to date with vaccination.',
    url: 'https://www.cdc.gov/coronavirus/2019-ncov/index.html',
    image: '',
    source: 'CDC',
    publishedAt: iso(500),
    content: 'CDC updated respiratory virus guidance reflects improved vaccination rates and lower risk of severe illness.',
  },
  {
    title: 'Coronavirus Pandemic (COVID-19) — Our World in Data',
    description:
      'Research and data to make progress against the world’s largest problems: global cases, deaths, and vaccination rates tracked over time.',
    url: 'https://ourworldindata.org/coronavirus',
    image: '',
    source: 'Our World in Data',
    publishedAt: iso(300),
    content: 'Explore charts and data on COVID-19 cases, deaths and vaccinations across countries and regions.',
  },
  {
    title: 'COVID-19: Cases in the United States',
    description:
      'A county-level map and trends of reported COVID-19 cases and deaths across the United States.',
    url: 'https://www.nytimes.com/interactive/2021/us/covid-cases.html',
    image: '',
    source: 'The New York Times',
    publishedAt: iso(1200),
    content: 'The Times continues to track the spread of the virus across U.S. counties.',
  },
  {
    title: 'Updated COVID-19 vaccines recommended for fall',
    description:
      'U.S. regulators and health authorities recommended updated COVID-19 booster formulations targeting currently circulating variants for the autumn vaccination campaign.',
    url: 'https://www.cdc.gov/vaccines/covid-19/',
    image: '',
    source: 'CDC',
    publishedAt: iso(400),
    content: 'Annual updates to the COVID-19 vaccine are expected to be offered alongside influenza vaccination.',
  },
]
