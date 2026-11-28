import { DistrictDef, EnemyDef, StrandId } from './types';
import { DISTRICTS } from './worldData';

export interface BestiaryLoreEntry {
  habitat: string;
  weaknessStrands: StrandId[];
  weaknessFocus: string;
  lore: string;
  tacticTip: string;
}

export interface BestiaryRecord {
  enemy: EnemyDef;
  district: DistrictDef;
  meta: BestiaryLoreEntry;
}

export const BESTIARY_LORE: Record<string, BestiaryLoreEntry> = {
  'kens-1': {
    habitat: 'Spadina Ave & Dundas St W Overhead Wires',
    weaknessStrands: ['B'],
    weaknessFocus: 'Integer BEDMAS & Fraction Operations',
    lore: 'Born from stray voltage along the 510 Spadina streetcar cables, this crackling sprite loves scrambling checkout signs up and down Augusta Avenue. It flickers faster whenever commuters rush past without checking their order of operations.',
    tacticTip: 'Watch for Short-Turn Surge and use Guard & Counter to soften the jolt while keeping your combo alive.',
  },
  'kens-2': {
    habitat: 'Baldwin Street & Kensington Back Alleys',
    weaknessStrands: ['B'],
    weaknessFocus: 'Negative Integers & Rational Rates',
    lore: 'Decked out in a thrifted vintage denim vest, this famously clever Toronto trash-panda raids green bins for stray calculator batteries. Locals swear it can unlatch any compost lock unless distracted by tricky negative-number puzzles.',
    tacticTip: 'Its Snack Snatch drains 1 Focus—spend your Focus on Power Moves before it steals it.',
  },
  'kens-boss': {
    habitat: 'Kensington Market Rooftops',
    weaknessStrands: ['B'],
    weaknessFocus: 'Multi-Step BEDMAS, Exponents & Square Roots',
    lore: 'Self-proclaimed monarch of Toronto’s green-bin underworld, Baron BEDMAS wields a gleaming brass drafting compass found in a Kensington antique stall. He challenges every Grade 8 visitor to respect brackets and exponents before granting passage through the market.',
    tacticTip: 'Save Guard & Counter for his telegraphed Exponent Slam, and pierce his Parenthesis Parry with a 416 Finisher.',
  },
  'ttc-1': {
    habitat: 'Union Station & Bloor-Yonge Presto Gates',
    weaknessStrands: ['C'],
    weaknessFocus: 'One- & Two-Step Linear Equations',
    lore: 'Forged from retired subway turnstiles and stubborn Presto card readers, this clacking sentinel refuses to beep green until every unknown variable x is isolated cleanly. Rush-hour crowds groan whenever it locks the concourse gates.',
    tacticTip: 'Build your Combo Meter with clean standard Strikes so you can burst past its Red-Light Pulse.',
  },
  'ttc-2': {
    habitat: 'St. George Lower Bay Subway Tunnel',
    weaknessStrands: ['C'],
    weaknessFocus: 'Growing Patterns (y = mx + b) & Loop Tracing',
    lore: 'A glowing yellow-line phantom drifting through the quiet tunnels between Museum and St. George stations. It feeds on mysterious "signal delays at track level" and only fades when someone traces its looping code step by step.',
    tacticTip: 'Signal Drift saps Focus, so answer without hints to earn bonus Focus every second consecutive solve.',
  },
  'ttc-boss': {
    habitat: 'Line 1 Yonge-University Express Platform',
    weaknessStrands: ['C'],
    weaknessFocus: 'Slope, y-Intercept, Inequalities & Algorithms',
    lore: 'Clad in an immaculate transit trench coat and armed with a brass dispatch whistle, the Line-1 Conductor keeps Toronto’s busiest subway running on strict linear schedules. Only students who master rate of change and algebraic logic can earn the Signal Badge.',
    tacticTip: 'Brace with Guard & Counter against Express Charge (24+ DMG) and unleash your 416 Finisher when the meter hits 100%.',
  },
  'hp-1': {
    habitat: 'Grenadier Pond Picnic Lawns',
    weaknessStrands: ['D'],
    weaknessFocus: 'Mean, Median, Mode & Simple Probability',
    lore: 'Every Torontonian knows never to underestimate a Canada Goose guarding a lakeside path in High Park. This fearless feathered tactician honks loudly at anyone who mixes up mean and median while strolling past the waterfront.',
    tacticTip: 'Its Thunder Honk hits hard—keep an eye on the telegraph banner and Guard when it winds up.',
  },
  'hp-2': {
    habitat: 'High Park Hillside Sakura Trails',
    weaknessStrands: ['D'],
    weaknessFocus: 'Scatter Plots, Correlations & Outliers',
    lore: 'Awakening each spring when High Park’s famous cherry blossoms bloom, this mischievous breeze-spirit swirls pink petals into confusing scatter plots. Calmly spotting positive, negative, or zero correlation makes its gusty illusions vanish.',
    tacticTip: 'Watch out for Outlier Swirl draining Focus; steady streak solves restore Focus quickly.',
  },
  'hp-boss': {
    habitat: 'Grenadier Pond Wooden Boathouse',
    weaknessStrands: ['D'],
    weaknessFocus: 'Compound Probability & Detecting Data Bias',
    lore: 'Crowned with pond reeds and carrying twin twenty-sided maple dice, the Oracle of Grenadier Pond presides over every game of chance in Toronto’s west end. It respects neither lucky guesses nor biased surveys—only rock-solid Grade 8 data analysis.',
    tacticTip: 'Guard against Outlier Tidal Wave and use a charged Finisher to cut straight through its Pond Mist shield.',
  },
  'harb-1': {
    habitat: 'Jack Layton Ferry Terminal & Queens Quay',
    weaknessStrands: ['E'],
    weaknessFocus: 'Pythagorean Theorem & Right Triangles',
    lore: 'Constructed from weathered pier timber and a giant ship’s brass compass, this lumbering navigator measures straight-line distances across Toronto Harbour to Centre Island. It won’t lower the gangplank until you calculate the exact hypotenuse in metres.',
    tacticTip: 'Use Guard & Counter on its Pier Slam to turn its slow, heavy swings to your advantage.',
  },
  'harb-2': {
    habitat: 'CN Tower EdgeWalk Pod (356 m Elevation)',
    weaknessStrands: ['E'],
    weaknessFocus: 'Circle Area, Circumference & Cylinder Volume',
    lore: 'Hovering 356 metres above Bremner Boulevard in Lake Ontario’s brisk winds, this sleek telemetry drone maps circular observation decks and cylindrical elevator shafts. A single miscalculation of radius versus diameter sends its scanners haywire.',
    tacticTip: 'Double-check whether a circle problem gives radius or diameter—clean solves keep your Crit streak rolling.',
  },
  'harb-boss': {
    habitat: 'CN Tower SkyPod Glass Floor',
    weaknessStrands: ['E'],
    weaknessFocus: 'Pythagorean Theorem, Circles, Cylinders & Angles',
    lore: 'Floating above the sparkling downtown skyline, Archon Pythagoras embodies the engineering geometry that holds Toronto’s tallest landmark steady in Lake Ontario gales. Only crisp spatial reasoning can topple its crystalline right-triangle barrier.',
    tacticTip: 'Hypotenuse Cleave is one of Downtown’s hardest hits—Guard it cleanly and counter-attack with Power Surge.',
  },
  'bay-1': {
    habitat: 'King & Bay Financial District Towers',
    weaknessStrands: ['F'],
    weaknessFocus: 'Ontario 13% HST & Percentage Discounts',
    lore: 'Rolling through the glass towers of Bay Street with a glowing LED stock ribbon for a visor, this snappy automaton quizzes lunch-hour shoppers on Ontario’s 13% Harmonized Sales Tax. It shorts out the instant your receipt balances to the nearest cent.',
    tacticTip: 'Remember that adding 13% HST multiplies the subtotal by 1.13—clean mental math builds fast Combo streaks.',
  },
  'bay-2': {
    habitat: 'PATH Underground Shopping Concourse',
    weaknessStrands: ['F'],
    weaknessFocus: 'Unit Pricing, Budgets & Fine-Print Fees',
    lore: 'Lurking near confusing intersections of Toronto’s 30-kilometre underground PATH network, this pinstriped trickster hides sneaky surcharges inside bulk-pack labels. Calculating cost per 100 grams or per item unmasks it immediately.',
    tacticTip: 'Spend Focus on Power Moves early before its Interest Siphon chips away at your Focus pool.',
  },
  'bay-boss': {
    habitat: 'Bay Street Underground Gold Vault',
    weaknessStrands: ['F'],
    weaknessFocus: 'Simple vs. Compound Interest & Smart Borrowing',
    lore: 'Seated atop gleaming stacks of Canadian Loonies beneath Bay Street, the Interest Tycoon built an empire out of unexamined borrowing terms and compounding debt. Defeating this downtown mogul proves you can budget and calculate interest like a pro.',
    tacticTip: 'Stock a St. Lawrence Butter Tart or Maple Hot Cocoa before challenging the Vault, and always Guard Compound Crush.',
  },
  'miss-1': {
    habitat: 'Hurontario St & Square One Transit Hub',
    weaknessStrands: ['E'],
    weaknessFocus: 'Circle Measurements & Angle Relationships',
    lore: 'Patrolling Mississauga’s bustling City Centre along the Hurontario corridor, this agile MiWay alignment scout projects luminous geometric grids over Celebration Square. It loves challenging westbound travellers with supplementary and vertical angle puzzles.',
    tacticTip: 'Keep your streak active to trigger Critical Hits before its Overpass Drop lands.',
  },
  'miss-boss': {
    habitat: 'Absolute World Twisting Towers (56 Storeys)',
    weaknessStrands: ['E'],
    weaknessFocus: '3D Cylinder Volume, Circles & Transformations',
    lore: 'Inspired by Mississauga’s iconic curving skyline, the Spiral Tower Architect twists coordinate planes and cylindrical blueprints 56 storeys into the Peel Region sky. Only steady Grade 8 spatial sense can straighten out its helical designs.',
    tacticTip: 'Combine a 3+ answer streak with Power Move to outpace its Cylinder Crush.',
  },
  'vaug-1': {
    habitat: 'Vaughan Metropolitan Centre Line-1 Terminus',
    weaknessStrands: ['C'],
    weaknessFocus: 'Multi-Step Linear Equations & Pattern Rules',
    lore: 'Standing watch at the gleaming northern terminus of TTC Line 1 near Highway 7, this upgraded fare-gate guardian checks every commuter’s algebra before allowing buses onward to Vaughan Mills. It hums with high-speed Highway 400 energy.',
    tacticTip: 'Use standard Strikes to build a quick +15% to +25% streak bonus, then Guard its Hwy 400 Rush.',
  },
  'vaug-boss': {
    habitat: 'Canada’s Wonderland Coaster Skyline',
    weaknessStrands: ['C'],
    weaknessFocus: 'Equations, Linear Inequalities & Loop Code',
    lore: 'Commanding a towering 90-metre steel roller coaster above Maple and Vaughan, the Coaster Calculus Conductor turns track hills into steep linear equations and repeating code loops. Mastering slope and nth-term rules brings its runaway train to a smooth halt.',
    tacticTip: 'Save your 416 Finisher to shatter its Steel Brace shield and avoid taking full damage from Hyper-Drop.',
  },
  'thorn-1': {
    habitat: 'Promenade Mall & Yonge–Steeles Corridor',
    weaknessStrands: ['B'],
    weaknessFocus: 'Fractions, Ratios & Unit Rates',
    lore: 'Darting across Steeles Avenue between Toronto and York Region, this nimble suburban raccoon snatches bakery price tags and scrambles recipe fractions along Centre Street. Sharp ratio comparisons send it scampering back toward the Don River ravine.',
    tacticTip: 'Keep your Focus ready for a clean Power Move to outrace its 407 Express Slam.',
  },
  'thorn-boss': {
    habitat: 'Yonge & Steeles Border Overpass',
    weaknessStrands: ['B'],
    weaknessFocus: 'Exponents, Square Roots & Scientific Notation',
    lore: 'Wearing a Viva Blue scarf and guarding the bustling gateway between the 416 and 905, the Baron of Yonge & Steeles tests northern travellers with layered BEDMAS and scientific notation. Precision arithmetic earns its golden compass seal.',
    tacticTip: 'Guard its telegraphed Exponent Avalanche and heal up between turns if needed.',
  },
  'mark-1': {
    habitat: 'Highway 7 Plazas & Pacific Mall Night Market',
    weaknessStrands: ['F'],
    weaknessFocus: 'Discounts, Ontario 13% HST & Unit Price',
    lore: 'Zooming past Markham’s glowing bubble tea shops and neon night-market stalls, this speedy receipt-printer bot stacks multi-item discounts with 13% HST at lightning speed. Catching the true after-tax total short-circuits its barcode scanner.',
    tacticTip: 'Its Service Fee drains Focus—use Focus early and rely on clean solves to recharge.',
  },
  'mark-boss': {
    habitat: 'Historic Unionville Main Street & Toogood Pond',
    weaknessStrands: ['F'],
    weaknessFocus: 'Compound Interest, Savings Goals & Budgets',
    lore: 'An emerald-and-gold clockwork dragon coiled gracefully above Unionville’s heritage lantern-lit Main Street, powered by a colossal floating abacus. It guards Markham’s financial wisdom and yields its Jade Badge only to savvy planners who conquer compound interest.',
    tacticTip: 'Unleash your 416 Finisher when it raises Jade Barrier, and always Guard its exponential Compounding Roar.',
  },
  'rh-1': {
    habitat: 'Lake Wilcox Boardwalk & Oak Ridges',
    weaknessStrands: ['D'],
    weaknessFocus: 'Compound Probability & Central Tendency',
    lore: 'Patrolling the breezy lakeside boardwalk at Lake Wilcox in Richmond Hill, this bold northern goose challenges joggers to calculate multi-stage probability odds on the fly. Even seasoned locals give its booming echo honk plenty of room.',
    tacticTip: 'Watch for Echo Honk and counter-strike while keeping your consecutive streak unbroken.',
  },
  'rh-boss': {
    habitat: 'David Dunlap Observatory Great Dome',
    weaknessStrands: ['D'],
    weaknessFocus: 'Scatter Trends, Missing Mean Values & Survey Bias',
    lore: 'Gazing out from Richmond Hill’s historic silver observatory dome, this starlight scholar charts constellations as giant scatter plots and weighs cosmic probabilities. Spot the hidden outliers and unbiased samples to claim the Star-Chart Badge.',
    tacticTip: 'Guard against Probability Eclipse (33+ DMG) and bring Maple Hot Cocoa to offset Telescope Drift.',
  },
  'aur-1': {
    habitat: 'Oak Ridges Moraine Hiking Trails',
    weaknessStrands: ['E'],
    weaknessFocus: 'Pythagorean Theorem & Elevation Triangles',
    lore: 'Assembled from glacial boulders along the rolling Oak Ridges Moraine trails, this towering stone guardian tests hikers on slope lengths and right-triangle distances in metres. Solve its elevation geometry to clear the woodland path.',
    tacticTip: 'Its Ridge Quake packs heavy force—Guard on heavy turns to stay healthy for the district boss.',
  },
  'aur-boss': {
    habitat: 'Aurora GO Heritage Station Platform',
    weaknessStrands: ['E'],
    weaknessFocus: '3D Volume, Circles, Angles & Coordinate Shifts',
    lore: 'Standing sentry beside the Barrie Line tracks in historic downtown Aurora, this veteran rail warden runs precision measurement checks on every southbound commuter express. Only rock-solid Grade 8 geometry earns the Oak Ridges Crest.',
    tacticTip: 'Build your Combo Meter cleanly on early turns so you can drop a massive 416 Finisher after guarding GO Express Surge.',
  },
  'newm-1': {
    habitat: 'Fairy Lake Park & Holland River Trail',
    weaknessStrands: ['B', 'C', 'D', 'E', 'F'],
    weaknessFocus: 'All Five Ontario Grade 8 Strands (B–F)',
    lore: 'Crowned with a golden maple crest along the peaceful shores of Fairy Lake in Newmarket, this regal goose refuses to specialize in just one topic. It throws surprise questions from every Ontario Grade 8 math strand to test all-round readiness.',
    tacticTip: 'Stay adaptable across all five strands—your +5% per-solve streak bonus works regardless of which strand appears.',
  },
  'newm-boss': {
    habitat: 'Historic Main Street Newmarket Clock Tower',
    weaknessStrands: ['B', 'C', 'D', 'E', 'F'],
    weaknessFocus: 'Complete Ontario Grade 8 Mastery (Strands B–F)',
    lore: 'The legendary chromatic dragon uniting every transit line from Lake Ontario to northern York Region. Perched above Newmarket’s heritage Main Street, the Northern 905 Grandmaster tests Number, Algebra, Data, Geometry, and Financial Literacy in one thrilling finale.',
    tacticTip: 'Equip permanent gear from the St. Lawrence Supply Shop, guard GTA Overdrive, and chain a 416 Finisher for the victory.',
  },
};

export function getAllBestiaryRecords(): BestiaryRecord[] {
  const records: BestiaryRecord[] = [];
  for (const district of DISTRICTS) {
    for (const enemy of district.encounters) {
      const meta = BESTIARY_LORE[enemy.id] ?? {
        habitat: district.neighborhoodTag,
        weaknessStrands: district.mixedStrands ? ['B', 'C', 'D', 'E', 'F'] : [district.strand],
        weaknessFocus: district.strandTitle,
        lore: district.flavorIntro,
        tacticTip: 'Build your Combo Meter with accurate solves and Guard heavy telegraphed strikes.',
      };
      records.push({ enemy, district, meta });
    }
  }
  return records;
}
