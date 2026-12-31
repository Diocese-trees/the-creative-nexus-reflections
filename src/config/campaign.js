export const CAMPAIGN = {
  title: 'Reflections 2027',
  subtitle: 'Create your personal New Year carousel with The Creative Nexus.',
  cutoffIso: '2027-01-25T23:59:59+05:00',
  sheetUrl: 'https://docs.google.com/spreadsheets/d/1stLvoNw-GSioWbWWuRHf8xocVrOGclCrZ7iRWNobTl4',
  driveFolderUrl: 'https://drive.google.com/drive/folders/1HeAjAYylSKLDGSywR-GPJZtGgsln2Kr3',
  /**
   * Paste your deployed Google Apps Script Web App /exec URL here once deployed.
   */
  appsScriptUrl: 'https://script.google.com/macros/s/AKfycbxkapvMpcn-9fSkJMSlVut-M2BC_Mbe4YlQfO0w-FYbtOi-MkctleQ-UK0KL2ac8bInOQ/exec',
  maxFileSizeBytes: 10 * 1024 * 1024,
  allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
};

export function isCampaignOpen() {
  return new Date() <= new Date(CAMPAIGN.cutoffIso);
}

export function buildCaptions({ name, word, reflection, wish, instagram, linkedin }) {
  const cleanIg = instagram ? `@${instagram.replace(/^@/, '')}` : '';
  const cleanLi = linkedin ? `@${linkedin.replace(/^@/, '')}` : '';
  const safeWord = (word || 'Resilient').toUpperCase();
  const safeWish = wish || 'a sharper builder and kinder human';

  return {
    instagram: [
      `My word for 2027 is ${safeWord}. ${reflection || 'Carrying forward the lessons that shaped me this year.'} Here is to showing up with honesty and staying connected. ${cleanIg} #TheCreativeNexus #Reflections2027`,
      `Stepping into 2027 as ${name || 'myself'}, choosing to be ${safeWord.toLowerCase()}. Grateful for the rooms, the people, and the moments that kept me steady. ${cleanIg} #TCN #NewYear2027`,
      `Looking back with clarity and moving forward with purpose. In 2027 I want to become ${safeWish}. Built with @tcncreativenexus. ${cleanIg} #Reflections2027 #PersonalBrand`,
    ],
    linkedin: [
      `My reflection word for 2027 is ${safeWord}.\n\n${reflection || 'Last year taught me to value real work, real people, and steady progress.'}\n\nThis year, I am focused on becoming ${safeWish}. Thank you to everyone who stayed in my corner.\n\nCreated with The Creative Nexus. ${cleanLi}\n#TheCreativeNexus #Reflections2027 #Growth`,
      `A short pause before 2027 accelerates.\n\nI am ${name || 'a builder'} and my anchor word this year is ${safeWord}. No inflated promises. Just consistent effort, honest stories, and meaningful conversations.\n\nLet us connect if you are building something real this year. ${cleanLi}\n#Reflections2027 #Community`,
      `Honest reflections build stronger careers.\n\nWord for 2027: ${safeWord}\nGoal: ${safeWish}\n\nGrateful to The Creative Nexus for turning community reflection into visibility without gatekeepers. ${cleanLi}\n#PersonalBranding #TCN`,
    ],
  };
}
