// Hand-labeled topics for every standard-album track. Each song gets one main
// topic (what it is mostly about) and optional secondary ones. These are
// editorial judgment calls; open a PR if you'd file a song differently.
//
// Topic order = categorical color slot order (validated palette, fixed order).
export const TOPICS = [
  { id: 'heartbreak', label: 'Heartbreak & exes', color: '#257de0', partner: true, blurb: 'Breakups, longing, cheating, the one that got away.' },
  { id: 'fame', label: 'Fame & the industry', color: '#f47230', partner: false, blurb: 'Critics, feuds, the press, her masters, fans and the stage.' },
  { id: 'family', label: 'Family', color: '#00b894', partner: false, blurb: 'Parents, grandparents, illness and growing up at home.' },
  { id: 'friends', label: 'Friends & rivals', color: '#f2a600', partner: false, blurb: 'Best friends, lost friends, and the women she fought with.' },
  { id: 'romance', label: 'Falling in love', color: '#ee7fac', partner: true, blurb: 'Crushes, devotion and happy-ever-afters.' },
  { id: 'characters', label: 'Characters & stories', color: '#008a17', partner: false, blurb: 'Songs told through other people: real, historical or invented.' },
  { id: 'self', label: 'Herself', color: '#6a4ce2', partner: false, blurb: 'Identity, anxiety, self-worth, growing up.' },
  { id: 'society', label: 'The world', color: '#ec4647', partner: false, blurb: 'Sexism, politics, LGBTQ+ rights and the places she loves.' },
] as const;

export type TopicId = (typeof TOPICS)[number]['id'];

// era id -> [title, main topic, secondary topics?]
type Row = [string, TopicId, TopicId[]?];
export const SONG_TOPICS: Record<string, Row[]> = {
  debut: [
    ['Tim McGraw', 'heartbreak'], ['Picture to Burn', 'heartbreak'], ['Teardrops on My Guitar', 'heartbreak'],
    ['A Place in This World', 'self'], ['Cold As You', 'heartbreak'], ['The Outside', 'self'],
    ['Tied Together with a Smile', 'friends', ['self']], ['Stay Beautiful', 'romance'], ["Should've Said No", 'heartbreak'],
    ["Mary's Song (Oh My My My)", 'characters', ['romance']], ['Our Song', 'romance'],
  ],
  fearless: [
    ['Fearless', 'romance'], ['Fifteen', 'self', ['friends']], ['Love Story', 'romance'], ['Hey Stephen', 'romance'],
    ['White Horse', 'heartbreak'], ['You Belong With Me', 'romance'], ['Breathe', 'friends'], ['Tell Me Why', 'heartbreak'],
    ["You're Not Sorry", 'heartbreak'], ['The Way I Loved You', 'heartbreak'], ['Forever & Always', 'heartbreak'],
    ['The Best Day', 'family'], ['Change', 'self', ['fame']],
  ],
  'speak-now': [
    ['Mine', 'romance'], ['Sparks Fly', 'romance'], ['Back to December', 'heartbreak'], ['Speak Now', 'romance', ['characters']],
    ['Dear John', 'heartbreak'], ['Mean', 'fame'], ['The Story of Us', 'heartbreak'], ['Never Grow Up', 'self', ['family']],
    ['Enchanted', 'romance'], ['Better Than Revenge', 'friends', ['heartbreak']], ['Innocent', 'fame'], ['Haunted', 'heartbreak'],
    ['Last Kiss', 'heartbreak'], ['Long Live', 'fame', ['friends']],
  ],
  red: [
    ['State of Grace', 'romance'], ['Red', 'heartbreak'], ['Treacherous', 'romance'], ['I Knew You Were Trouble.', 'heartbreak'],
    ['All Too Well', 'heartbreak'], ['22', 'friends'], ['I Almost Do', 'heartbreak'],
    ['We Are Never Ever Getting Back Together', 'heartbreak'], ['Stay Stay Stay', 'romance'], ['The Last Time', 'heartbreak'],
    ['Holy Ground', 'heartbreak'], ['Sad Beautiful Tragic', 'heartbreak'], ['The Lucky One', 'fame', ['characters']],
    ['Everything Has Changed', 'romance'], ['Starlight', 'characters', ['romance']], ['Begin Again', 'romance'],
  ],
  '1989': [
    ['Welcome to New York', 'society'], ['Blank Space', 'fame', ['romance']], ['Style', 'romance'], ['Out of the Woods', 'heartbreak'],
    ['All You Had to Do Was Stay', 'heartbreak'], ['Shake It Off', 'fame'], ['I Wish You Would', 'heartbreak'],
    ['Bad Blood', 'friends', ['fame']], ['Wildest Dreams', 'romance'], ['How You Get the Girl', 'romance'], ['This Love', 'romance'],
    ['I Know Places', 'romance', ['fame']], ['Clean', 'self', ['heartbreak']],
  ],
  reputation: [
    ['...Ready for It?', 'romance'], ['End Game', 'romance', ['fame']], ['I Did Something Bad', 'fame'], ["Don't Blame Me", 'romance'],
    ['Delicate', 'romance', ['fame']], ['Look What You Made Me Do', 'fame'], ['So It Goes...', 'romance'], ['Gorgeous', 'romance'],
    ['Getaway Car', 'heartbreak'], ['King of My Heart', 'romance'], ['Dancing With Our Hands Tied', 'romance'], ['Dress', 'romance'],
    ["This Is Why We Can't Have Nice Things", 'fame', ['friends']], ['Call It What You Want', 'romance', ['fame']],
    ["New Year's Day", 'romance'],
  ],
  lover: [
    ['I Forgot That You Existed', 'fame'], ['Cruel Summer', 'romance'], ['Lover', 'romance'], ['The Man', 'society', ['fame']],
    ['The Archer', 'self'], ['I Think He Knows', 'romance'], ['Miss Americana & The Heartbreak Prince', 'society', ['romance']],
    ['Paper Rings', 'romance'], ['Cornelia Street', 'romance'], ['Death by a Thousand Cuts', 'heartbreak'], ['London Boy', 'romance'],
    ["Soon You'll Get Better", 'family'], ['False God', 'romance'], ['You Need to Calm Down', 'society', ['fame']],
    ['Afterglow', 'romance'], ['ME!', 'self'], ["It's Nice to Have a Friend", 'friends', ['romance']], ['Daylight', 'romance', ['self']],
  ],
  folklore: [
    ['the 1', 'heartbreak'], ['cardigan', 'characters', ['heartbreak']], ['the last great american dynasty', 'characters'],
    ['exile', 'heartbreak'], ['my tears ricochet', 'fame', ['heartbreak']], ['mirrorball', 'self', ['fame']], ['seven', 'friends', ['family']],
    ['august', 'characters', ['romance']], ['this is me trying', 'self'], ['illicit affairs', 'characters', ['heartbreak']],
    ['invisible string', 'romance'], ['mad woman', 'society', ['fame']], ['epiphany', 'family', ['society']],
    ['betty', 'characters', ['romance']], ['peace', 'romance', ['fame']], ['hoax', 'heartbreak'],
  ],
  evermore: [
    ['willow', 'romance'], ['champagne problems', 'characters', ['heartbreak']], ['gold rush', 'romance'],
    ["'tis the damn season", 'characters', ['heartbreak']], ['tolerate it', 'heartbreak', ['characters']],
    ['no body, no crime', 'characters', ['friends']], ['happiness', 'heartbreak'], ['dorothea', 'friends', ['characters']],
    ['coney island', 'heartbreak'], ['ivy', 'characters', ['romance']], ['cowboy like me', 'characters', ['romance']],
    ['long story short', 'self', ['fame']], ['marjorie', 'family'], ['closure', 'heartbreak'], ['evermore', 'self'],
  ],
  midnights: [
    ['Lavender Haze', 'romance', ['fame']], ['Maroon', 'heartbreak'], ['Anti-Hero', 'self'], ['Snow on the Beach', 'romance'],
    ["You're on Your Own, Kid", 'self', ['fame']], ['Midnight Rain', 'heartbreak', ['self']], ['Question...?', 'heartbreak'],
    ['Vigilante Shit', 'friends'], ['Bejeweled', 'self'], ['Labyrinth', 'romance'], ['Karma', 'fame'], ['Sweet Nothing', 'romance'],
    ['Mastermind', 'romance'],
  ],
  ttpd: [
    ['Fortnight', 'heartbreak'], ['The Tortured Poets Department', 'romance'], ['My Boy Only Breaks His Favorite Toys', 'heartbreak'],
    ['Down Bad', 'heartbreak'], ['So Long, London', 'heartbreak'], ['But Daddy I Love Him', 'fame', ['romance']],
    ['Fresh Out the Slammer', 'romance'], ['Florida!!!', 'self'], ['Guilty as Sin?', 'romance'],
    ["Who's Afraid of Little Old Me?", 'fame'], ['I Can Fix Him (No Really I Can)', 'romance'], ['loml', 'heartbreak'],
    ['I Can Do It With a Broken Heart', 'fame', ['self']], ['The Smallest Man Who Ever Lived', 'heartbreak'],
    ['The Alchemy', 'romance'], ['Clara Bow', 'fame'],
  ],
  showgirl: [
    ['The Fate of Ophelia', 'romance'], ['Elizabeth Taylor', 'fame', ['romance']], ['Opalite', 'romance'], ['Father Figure', 'fame'],
    ['Eldest Daughter', 'self', ['romance']], ['Ruin the Friendship', 'friends'], ['Actually Romantic', 'friends', ['fame']],
    ['Wish List', 'romance'], ['Wood', 'romance'], ['CANCELLED!', 'friends', ['fame']], ['Honey', 'romance'],
    ['The Life of a Showgirl', 'fame', ['characters']],
  ],
};

// Queer themes and readings. Two very different kinds of claim, kept apart:
// "text" = LGBTQ+ themes are in the lyrics themselves.
// "reading" = a popular fan interpretation; the lyrics allow it, nothing confirms it.
// Neither is a claim about Taylor's own life.
export const QUEER: { title: string; era: string; kind: 'text' | 'reading'; why: string }[] = [
  { title: 'Welcome to New York', era: '1989', kind: 'text', why: 'Celebrates New York as a place where anyone can love whoever they want, same-sex couples included.' },
  { title: 'You Need to Calm Down', era: 'lover', kind: 'text', why: 'An outright LGBTQ+ rights anthem that even name-checks GLAAD.' },
  { title: 'betty', era: 'folklore', kind: 'reading', why: "Written from a teenage boy's point of view, but sung by a woman to a girl, so many fans hear a love song between two girls." },
  { title: 'dorothea', era: 'evermore', kind: 'reading', why: 'A tender song to a hometown girl who left. Read by many fans as more than friendship.' },
  { title: 'seven', era: 'folklore', kind: 'reading', why: 'A childhood best friend she wanted to rescue; fans often read it as a first, unnamed crush.' },
  { title: 'ivy', era: 'evermore', kind: 'reading', why: 'Forbidden love where the secret lover is never gendered, a staple of queer readings of evermore.' },
  { title: 'Cruel Summer', era: 'lover', kind: 'reading', why: 'Secret love, hiding and fear of being found out, which many queer fans relate to.' },
  { title: 'Dress', era: 'reputation', kind: 'reading', why: 'A charged song about wanting someone as more than a best friend; often cited in queer readings of reputation.' },
];
