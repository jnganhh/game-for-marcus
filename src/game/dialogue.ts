import { RegionId } from './types';

export type DialogueTrigger =
  | 'intro'
  | 'player_hit'
  | 'player_streak'
  | 'finisher_ready'
  | 'player_miss'
  | 'enemy_low_hp'
  | 'enemy_attack';

export type SpeechMood = 'taunt' | 'nervous' | 'hyped' | 'playful';

const DISTRICT_BANTER: Record<string, string[]> = {
  kensington: [
    'Welcome to Augusta Ave—even the raccoons double-check their BEDMAS!',
    'Stuck behind a 510 Spadina streetcar? Good luck catching my numbers!',
    'Fresh Kensington patties and spicy fractions—bet you drop a negative sign!',
    'Green-bin patrol says nobody crosses Baldwin St without sharp math!',
  ],
  'ttc-line1': [
    'Attention passengers: holding at Bloor-Yonge until you solve for x!',
    'Presto card declined! Balance this linear equation to pass the gate!',
    'Next station is Union—if your slope and y-intercept stay on track!',
    'Signal delay on Line 1! Trace my loop faster than rush hour!',
  ],
  'high-park': [
    'HONK! The Grenadier Pond geese own this trail—what are your odds now?',
    'Sakura blossoms scatter everywhere—can you spot the real trend?',
    'No picnics near High Park until you ace Grade 8 probability!',
    'Line 2 Bloor-Danforth express! Watch out for outliers in the park!',
  ],
  harbourfront: [
    'The Centre Island ferry leaves in 5 minutes—measure that hypotenuse!',
    '356 metres up on the CN Tower EdgeWalk—don’t look down at your angles!',
    'Queens Quay breeze is picking up! Hold steady on your circle formulas!',
    'Lake Ontario waves can’t wash away a clean Pythagorean proof!',
  ],
  'bay-street': [
    'Lost in the PATH underground? Good luck finding the exit without HST math!',
    'Don’t forget Ontario’s 13% HST at St. Lawrence Market checkout!',
    'Compound interest never sleeps on Bay Street—let’s check your ledger!',
    'King Street rush hour! Spot the better unit price before the bell rings!',
  ],
  mississauga: [
    'Welcome to Square One—these twisting Absolute World towers bend geometry!',
    'Hurontario LRT coming through! Calculate that cylinder volume fast!',
    'Lakeshore West GO express—Peel Region angles hit harder than you think!',
    'Fifty-six storeys above Mississauga—hope your spatial sense is sharp!',
  ],
  vaughan: [
    'End of the Yellow Line at VMC! Ready for a 90-metre Leviathan drop?',
    'Highway 400 weekend traffic is wild—can your algebra keep up?',
    'Strap in at Canada’s Wonderland! My coaster loops test every equation!',
    'Vaughan Mills pace—let’s see if your pattern rule survives this climb!',
  ],
  thornhill: [
    'You just crossed Steeles Ave into Thornhill—905 fractions hit different!',
    'YRT Viva Blue express rolling down Yonge St—check your BEDMAS!',
    'Don River ravine raccoons never miss a square root in Thornhill!',
    'Stop by the Promenade—only clean ratios get past Yonge & Steeles!',
  ],
  markham: [
    'Lanterns are glowing on Unionville Main St—ready for a budget showdown?',
    'Pacific Mall bubble tea deal: 20% off plus 13% HST—do the math!',
    'Highway 7 tech corridor runs on precision—show me your financial literacy!',
    'Stouffville GO rolling into Markham—the Golden Abacus awaits!',
  ],
  'richmond-hill': [
    'Under the David Dunlap Observatory dome, every star forms a scatter plot!',
    'Lake Wilcox boardwalk geese are watching—calculate the compound odds!',
    'Viva Blue north to Hillcrest—don’t let a biased survey fool you!',
    'Richmond Hill stargazers demand spotless mean, median, and mode!',
  ],
  aurora: [
    'Climbing the Oak Ridges Moraine—hope your right triangles are steep enough!',
    'Barrie GO whistle blowing at Aurora Station—measure every metre!',
    'Crisp northern air up Yonge St—let’s test your circle and cylinder skills!',
    'The Aurora clock tower waits for nobody—solve that geometry!',
  ],
  newmarket: [
    'By Fairy Lake and historic Main Street—every Grade 8 strand is fair game!',
    'End of the northern line at Newmarket GO! Ready for the full 5-strand test?',
    'From Lake Ontario to Fairy Lake—show Newmarket your championship math!',
    'Historic Main Street crown is on the line—Number, Algebra, Data, Geometry & Finance!',
  ],
};

const REGION_ATTACK_LINES: Record<RegionId, string[]> = {
  downtown: [
    'Short-turning right into you like a 501 Queen streetcar!',
    'Watch the closing doors—incoming 416 strike!',
    'Rush hour at Yonge-Bloor—brace yourself!',
    'Straight off the CN Tower antenna—catch this!',
  ],
  west: [
    'Full speed down the QEW—here it comes!',
    'Wonderland coaster drop incoming—hold on tight!',
    'Twisting like the Absolute World skyline—brace for impact!',
    'Lakeshore West express coming through!',
  ],
  york: [
    'Full speed up Yonge Street—watch out!',
    'Viva express lane strike—no stopping now!',
    'Rolling down the Oak Ridges Moraine—brace yourself!',
    '905 power surge coming straight at you!',
  ],
};

const PLAYER_STREAK_LINES: string[] = [
  'Whoa—you’re moving faster than the UP Express to Pearson!',
  'Hold on! That streak is hotter than a fresh Kensington beef patty!',
  'Not even the 407 ETR is as smooth as your math right now!',
  'Wait a second—did you study at the Toronto Reference Library?!',
  'Yikes! You’re clearing problems faster than an express GO train!',
  'Okay, okay—that Grade 8 streak is seriously impressive!',
  'My Presto balance can’t keep up with your combo multiplier!',
];

const FINISHER_READY_LINES: string[] = [
  'Uh-oh… is the CN Tower glowing gold?! Not the 416 Finisher!',
  'Emergency brake on Line 1—their Combo Meter just hit 100%!',
  'Wait, wait! Can we settle this over a St. Lawrence butter tart instead?!',
  'Alert across the entire GTA—a 416 Finisher is fully charged!',
];

const ENEMY_LOW_HP_LINES: string[] = [
  'Hold the GO train—I’m barely hanging on here!',
  'Somebody call a 510 streetcar, I need a short-turn out of here!',
  'Phew! Lake Ontario wind couldn’t knock me back like your math!',
  'Still standing—barely! One more tough problem for the road!',
];

const PLAYER_MISS_LINES: string[] = [
  'Construction detour on Eglinton! Check the worked steps and roll back!',
  'Missed the Presto tap! Peek at the solution and nail the next one!',
  'Traffic jam on the DVP—take a breath and check the breakdown below!',
  'Close call! Even the TTC takes a quick signal pause—you’ve got the next one!',
];

function pickRandomExcluding(pool: string[], exclude?: string): string {
  if (pool.length === 0) return '';
  const candidates = exclude && pool.length > 1 ? pool.filter((line) => line !== exclude) : pool;
  const source = candidates.length > 0 ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export function pickEnemyDialogue(params: {
  districtId: string;
  region: RegionId;
  isBoss: boolean;
  trigger: DialogueTrigger;
  combo: number;
  enemyHpPct: number;
  lastLine?: string;
}): { text: string; mood: SpeechMood } {
  const { districtId, region, trigger, combo, enemyHpPct, lastLine } = params;
  const districtLines = DISTRICT_BANTER[districtId] ?? DISTRICT_BANTER.kensington;

  if (trigger === 'finisher_ready') {
    return {
      text: pickRandomExcluding(FINISHER_READY_LINES, lastLine),
      mood: 'nervous',
    };
  }

  if (trigger === 'player_miss') {
    return {
      text: pickRandomExcluding(PLAYER_MISS_LINES, lastLine),
      mood: 'playful',
    };
  }

  if (trigger === 'enemy_low_hp' || (trigger === 'player_hit' && enemyHpPct <= 35 && enemyHpPct > 0)) {
    return {
      text: pickRandomExcluding(ENEMY_LOW_HP_LINES, lastLine),
      mood: 'nervous',
    };
  }

  if (trigger === 'player_streak' || (trigger === 'player_hit' && combo >= 3)) {
    return {
      text: pickRandomExcluding(PLAYER_STREAK_LINES, lastLine),
      mood: 'hyped',
    };
  }

  if (trigger === 'enemy_attack') {
    const combined = [...REGION_ATTACK_LINES[region], ...districtLines];
    return {
      text: pickRandomExcluding(combined, lastLine),
      mood: 'taunt',
    };
  }

  // 'intro' or normal 'player_hit' -> district-specific Toronto/GTA banter
  return {
    text: pickRandomExcluding(districtLines, lastLine),
    mood: 'taunt',
  };
}
