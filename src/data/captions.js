/**
 * 20 Instagram + 20 LinkedIn captions in the Brandvegen style:
 * direct, human, no buzzwords, no em dashes, no double slashes.
 */
export const IG_CAPTION_TEMPLATES = [
  '2027 word: {WORD}. {REFLECTION} Built with @tcncreativenexus. {IG} #Reflections2027 #TheCreativeNexus',
  'One word for 2027: {WORD}. I am {NAME}. Showing up as myself. {IG} #TCN #NewYear2027',
  'Less noise. More {word}. Stepping into 2027 with @tcncreativenexus. {IG} #Reflections2027',
  'Leaving 2026 lighter. Entering 2027 {word}. {WISH_LINE} {IG} #TheCreativeNexus',
  'I asked myself what matters next. The answer was simple: {WORD}. {IG} #Reflections2027',
  'Honest check-in before the year gets loud. Word: {WORD}. {REFLECTION} {IG} #TCN',
  'Not a resolution list. Just one anchor: {WORD}. {WISH_LINE} {IG} #NewYear2027',
  'My name is {NAME}. In 2027 I choose to be {word}. Tag someone keeping you steady. {IG} #TCN',
  'Grateful for the rooms that saw me before the results showed up. Word: {WORD}. {IG} #TheCreativeNexus',
  'One memory saved. One word chosen. {WORD}. On to 2027 with @tcncreativenexus. {IG} #Reflections2027',
  'No fake hype this year. Just {word} work and real people. {IG} #PersonalBrand #TCN',
  'What shaped me stays. What slowed me goes. Hello 2027. Word: {WORD}. {IG} #Reflections2027',
  'The people around you shape the year ahead. Grateful for @tcncreativenexus. Word: {WORD}. {IG}',
  'Proof that showing up works. Stepping into 2027 feeling {word}. {IG} #TheCreativeNexus',
  'I want this year to feel honest. Anchor word: {WORD}. {WISH_LINE} {IG} #Reflections2027',
  'Small promises kept daily beat loud plans. 2027 word: {WORD}. {IG} #TCN #NewYear2027',
  'Here is to becoming {WISH} without losing kindness. Word: {WORD}. {IG} #Reflections2027',
  'Good people do not need gatekeepers. They need visibility. Thank you @tcncreativenexus. {WORD}. {IG}',
  'A quiet pause for 2026. A clear step into 2027. Word: {WORD}. {IG} #TheCreativeNexus',
  'Personal brand starts with telling the truth. My 2027 word is {WORD}. {IG} #Reflections2027',
];

export const LI_CAPTION_TEMPLATES = [
  'My word for 2027 is {WORD}.\n\n{REFLECTION}\n\nThank you to everyone who stayed in my corner.\n\nCreated with The Creative Nexus. {LI}\n#Reflections2027 #TheCreativeNexus',
  'I skipped the 10-point resolution list this year.\n\nI picked one word instead: {WORD}.\n\n{WISH_LINE}\n\nI am {NAME}. Let us connect in 2027. {LI}\n#PersonalBranding #TCN',
  'Most people do not lack talent. They lack visibility and the right room.\n\nThat is why I built this reflection with The Creative Nexus.\n\n2027 word: {WORD}. {LI}\n#TheCreativeNexus #Reflections2027',
  'Before 2027 gets busy, here is an honest reset.\n\nName: {NAME}\nWord: {WORD}\nGoal: {WISH}\n\nHere is to real work and steady growth. {LI}\n#Growth #Community',
  'One lesson from 2026 that I refuse to forget:\n\n{REFLECTION}\n\nCarrying {word} energy into every room this year. {LI}\n#Reflections2027 #TheCreativeNexus',
  'Good networks are built on trust, not cold pitches.\n\nMy anchor for 2027 is {WORD}. Looking forward to meaningful conversations with builders and creators.\n\n{LI} #TCN #Networking',
  'No empty hype. Just one word: {WORD}.\n\nIn 2027, I am working toward becoming {WISH}.\n\nThank you to The Creative Nexus for the platform. {LI}\n#Reflections2027',
  'Your story is your strongest career asset.\n\nI put mine into 5 slides with The Creative Nexus. Word for 2027: {WORD}.\n\nDrop your 2027 word below. {LI}\n#PersonalBrand #TCN',
  'Quiet consistency compounds faster than loud announcements.\n\n2027 anchor: {WORD}.\nFocus: {WISH}.\n\nCreated with The Creative Nexus. {LI}\n#Reflections2027 #Career',
  'Reflecting on 2026 made one thing clear.\n\nThe right mentors and community change everything. My word for 2027 is {WORD}.\n\n{LI} #TheCreativeNexus #Community',
  'Here is to a year with fewer excuses and better habits.\n\nWord: {WORD}\nReflection: {REFLECTION}\n\nLet us build something honest in 2027. {LI}\n#Reflections2027',
  'Personal branding does not require perfection. It requires clarity.\n\nHere is mine for 2027.\nWord: {WORD}\nGoal: {WISH}\n\n{LI} #PersonalBranding #TCN',
  'A simple prompt from The Creative Nexus got me thinking.\n\nWho do I want to be by December 2027?\nAnswer: {word} and {WISH}.\n\n{LI} #Reflections2027',
  'I am {NAME}. This year I am betting on one quality: {WORD}.\n\nGrateful for every lesson, every mistake, and every friend who showed up.\n\n{LI} #TheCreativeNexus',
  'Community matters more than algorithms.\n\nBuilt my 2027 reflection with The Creative Nexus.\nWord: {WORD}\nGoal: {WISH}\n\n{LI} #TCN #Reflections2027',
  'If we have not worked together yet, say hello.\n\nEntering 2027 with one word in mind: {WORD}.\n{REFLECTION}\n\n{LI} #Networking #Reflections2027',
  'Visibility opens doors that hard work alone sometimes misses.\n\nSharing my 2027 word publicly: {WORD}.\nThank you to The Creative Nexus. {LI}\n#TheCreativeNexus #Visibility',
  'Growth gets easier when you stop chasing everything at once.\n\nOne word for 2027: {WORD}.\nOne direction: {WISH}.\n\n{LI} #Focus #Reflections2027',
  'Three things I am taking into 2027:\n\n1. Real relationships\n2. Steady output\n3. Being {word}\n\nCreated with The Creative Nexus. {LI}\n#TCN #NewYear2027',
  'Stepping into 2027 with clarity.\n\nMy word is {WORD}. My focus is {WISH}.\nSay goodbye to gatekeepers and keep building in public.\n\n{LI} #TheCreativeNexus #Reflections2027',
];

function fillTemplate(tpl, { name, word, reflection, wish, instagram, linkedin }) {
  const safeWord = (word || 'Resilient').trim();
  const safeName = (name || 'me').trim();
  const safeReflection = (reflection || 'Carrying forward the lessons that shaped me.').trim();
  const safeWish = (wish || 'a sharper builder and kinder human').trim();
  const ig = instagram ? `@${instagram.replace(/^@/, '')}` : '';
  const li = linkedin ? `@${linkedin.replace(/^@/, '')}` : '';

  return tpl
    .replaceAll('{NAME}', safeName)
    .replaceAll('{WORD}', safeWord.toUpperCase())
    .replaceAll('{word}', safeWord.toLowerCase())
    .replaceAll('{REFLECTION}', safeReflection)
    .replaceAll('{WISH}', safeWish)
    .replaceAll('{WISH_LINE}', `Aiming to become ${safeWish}.`)
    .replaceAll('{IG}', ig)
    .replaceAll('{LI}', li)
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function getCaption(platform, index, vars) {
  const list = platform === 'linkedin' ? LI_CAPTION_TEMPLATES : IG_CAPTION_TEMPLATES;
  const safeIdx = ((index % list.length) + list.length) % list.length;
  return fillTemplate(list[safeIdx], vars);
}

export function randomCaptionIndex(platform, previousIndex = -1) {
  const len = platform === 'linkedin' ? LI_CAPTION_TEMPLATES.length : IG_CAPTION_TEMPLATES.length;
  let next = Math.floor(Math.random() * len);
  if (next === previousIndex) next = (next + 1) % len;
  return next;
}
