// Every experiment in the Lab, in order. The nav tabs and home page read this.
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
    slug: 'words',
    title: 'Her Favorite Words',
    tab: 'Words',
    blurb: 'The words she reaches for most, era by era, sized by how often she sings them.',
    color: '#3D5FB8',
  },
  {
    no: '03',
    slug: 'topics',
    title: 'What She Writes About',
    tab: 'Topics',
    blurb: 'What every album track is actually about: love, yes, but also fame, family, friends, grief and herself.',
    color: '#00977A',
  },
] as const;
