// Every experiment in the Lab, most interesting first. The nav tabs and home
// page read this. Each page's "No." kicker comes from here too.
export const EXPERIMENTS = [
  {
    no: '01',
    slug: 'swear-jar',
    title: 'The Swear Jar',
    tab: 'Swear Jar',
    blurb: 'Every curse word, album by album. Ten years squeaky clean, then folklore happened.',
    color: '#B8336A',
  },
  {
    no: '02',
    slug: 'topics',
    title: 'What She Writes About',
    tab: 'Topics',
    blurb: 'What every album track is actually about: love, yes, but also fame, family, friends, grief and herself.',
    color: '#00977A',
  },
  {
    no: '03',
    slug: 'bridges',
    title: 'The Bridge Report',
    tab: 'Bridges',
    blurb: 'Her famous bridges, measured: how long they run, how often they show up, and exactly where they land.',
    color: '#6a4ce2',
  },
  {
    no: '04',
    slug: 'you-and-i',
    title: 'From You to I',
    tab: 'You & I',
    blurb: 'Early songs talk to “you”. Later ones talk about “I”. The pronoun shift, album by album.',
    color: '#257de0',
  },
  {
    no: '05',
    slug: 'places',
    title: 'Places She Sings About',
    tab: 'Places',
    blurb: 'Every real place she names, on a map. New York down to Cornelia Street, London down to Highgate.',
    color: '#008a17',
  },
  {
    no: '06',
    slug: 'colors',
    title: 'Her Color Palette',
    tab: 'Colors',
    blurb: 'Every color word she sings, from all that red on Red to the lavender and maroon of Midnights.',
    color: '#C8302F',
  },
  {
    no: '07',
    slug: 'words',
    title: 'Her Favorite Words',
    tab: 'Words',
    blurb: 'The words she reaches for most, era by era, sized by how often she sings them.',
    color: '#3D5FB8',
  },
] as const;

export const experimentNo = (slug: string) => EXPERIMENTS.find((e) => e.slug === slug)!.no;
