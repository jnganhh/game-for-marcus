import { MathQuestion, QuestionInputMode, StrandId } from './types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function buildNumericChoices(correct: number, deltas: number[], formatter?: (n: number) => string): string[] {
  const fmt = formatter ?? ((n: number) => String(n));
  const set = new Set<string>([fmt(correct)]);
  for (const d of shuffle(deltas)) {
    if (set.size >= 4) break;
    const candidate = Number((correct + d).toFixed(2));
    const formatted = fmt(candidate);
    if (!set.has(formatted)) {
      set.add(formatted);
    }
  }
  let fallback = 1;
  while (set.size < 4) {
    const formatted = fmt(Number((correct + fallback).toFixed(2)));
    if (!set.has(formatted)) set.add(formatted);
    fallback += 1;
  }
  return shuffle(Array.from(set));
}

function uniqueId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

// ============================================================
// STRAND B: NUMBER (Kensington Market)
// ============================================================
function generateStrandB(difficulty: 'standard' | 'challenge', mode: QuestionInputMode): MathQuestion {
  const kind = pick(
    difficulty === 'challenge'
      ? ['bedmas_hard', 'fraction_ops', 'scientific', 'roots_combo', 'unit_rate']
      : ['bedmas', 'roots', 'fraction_ops', 'percent_of', 'scientific']
  );

  if (kind === 'bedmas' || kind === 'bedmas_hard') {
    const a = randInt(2, 6) * (Math.random() < 0.5 ? -1 : 1);
    const b = randInt(3, 8);
    const divisor = pick([2, 3, 4, 5]);
    const quotient = randInt(2, 6) * (Math.random() < 0.5 ? -1 : 1);
    const dividend = divisor * quotient;
    const extra = kind === 'bedmas_hard' ? randInt(2, 5) : 0;

    if (kind === 'bedmas_hard') {
      // a * (b - extra) + dividend / (-divisor)
      const inside = b - extra;
      const part1 = a * inside;
      const part2 = -quotient;
      const ans = part1 + part2;
      const expr = `(${a}) × (${b} - ${extra}) + (${dividend}) ÷ (${-divisor})`;
      return {
        id: uniqueId('b-bedmas-h'),
        strand: 'B',
        topic: 'Integer BEDMAS',
        difficulty,
        inputMode: mode,
        prompt: 'Evaluate the integer expression using BEDMAS:',
        expression: expr,
        answerDisplay: String(ans),
        numericValue: ans,
        choices: mode === 'mcq' ? buildNumericChoices(ans, [4, -4, 6, -6, 2 * part2, -part1]) : undefined,
        hint1: 'Follow BEDMAS: Brackets first, then Multiplication and Division from left to right, then Addition.',
        hint2: `First simplify (${b} - ${extra}) = ${inside}. Then compute (${a}) × ${inside} = ${part1} and (${dividend}) ÷ (${-divisor}) = ${part2}.`,
        workedSolution: `(${a}) × ${inside} + (${part2}) = ${part1} + (${part2}) = ${ans}.`,
      };
    } else {
      const part1 = a * b;
      const ans = part1 + quotient;
      const expr = `(${a}) × ${b} + (${dividend}) ÷ ${divisor}`;
      return {
        id: uniqueId('b-bedmas'),
        strand: 'B',
        topic: 'Integer BEDMAS',
        difficulty,
        inputMode: mode,
        prompt: 'Evaluate the integer expression using BEDMAS:',
        expression: expr,
        answerDisplay: String(ans),
        numericValue: ans,
        choices: mode === 'mcq' ? buildNumericChoices(ans, [3, -3, 6, -6, -2 * quotient, 2]) : undefined,
        hint1: 'Compute multiplication and division before adding the two results together.',
        hint2: `Calculate (${a}) × ${b} = ${part1}, and (${dividend}) ÷ ${divisor} = ${quotient}. Now add them!`,
        workedSolution: `${part1} + (${quotient}) = ${ans}.`,
      };
    }
  }

  if (kind === 'roots' || kind === 'roots_combo') {
    const r1 = randInt(4, 12);
    const sq1 = r1 * r1;
    const base = randInt(2, 6);
    const power = base * base;
    const subtract = kind === 'roots_combo';
    const ans = subtract ? sq1 / r1 - power : r1 + power;
    // Actually sq1 / r1 is r1; make roots_combo use r1 * 2 - power or r1 + base^2 - r2
    if (subtract) {
      const r2 = randInt(3, 9);
      const sq2 = r2 * r2;
      const ansCombo = r1 + base * base - r2;
      const expr = `√${sq1} + ${base}² - √${sq2}`;
      return {
        id: uniqueId('b-roots-c'),
        strand: 'B',
        topic: 'Square Roots & Exponents',
        difficulty,
        inputMode: mode,
        prompt: 'Evaluate the expression with square roots and powers:',
        expression: expr,
        answerDisplay: String(ansCombo),
        numericValue: ansCombo,
        choices: mode === 'mcq' ? buildNumericChoices(ansCombo, [2, -2, 4, -4, r2 * 2, -6]) : undefined,
        hint1: 'Evaluate each square root and exponent first before adding or subtracting.',
        hint2: `√${sq1} = ${r1}, ${base}² = ${power}, and √${sq2} = ${r2}. Combine ${r1} + ${power} - ${r2}.`,
        workedSolution: `${r1} + ${power} - ${r2} = ${ansCombo}.`,
      };
    }
    const expr = `√${sq1} + ${base}²`;
    return {
      id: uniqueId('b-roots'),
      strand: 'B',
      topic: 'Square Roots & Exponents',
      difficulty,
      inputMode: mode,
      prompt: 'Evaluate the expression:',
      expression: expr,
      answerDisplay: String(ans),
      numericValue: ans,
      choices: mode === 'mcq' ? buildNumericChoices(ans, [2, -2, 5, -5, base, -base]) : undefined,
      hint1: 'Find the positive number that multiplies by itself to make the square root, then evaluate the exponent.',
      hint2: `Since ${r1} × ${r1} = ${sq1}, √${sq1} = ${r1}. Also ${base}² = ${power}. Add ${r1} + ${power}.`,
      workedSolution: `√${sq1} + ${base}² = ${r1} + ${power} = ${ans}.`,
    };
  }

  if (kind === 'fraction_ops') {
    const scenarios = [
      { n1: 3, d1: 4, n2: 1, d2: 2, op: '+' as const },
      { n1: 5, d1: 6, n2: 1, d2: 3, op: '-' as const },
      { n1: 2, d1: 3, n2: 3, d2: 4, op: '×' as const },
      { n1: 3, d1: 5, n2: 5, d2: 6, op: '×' as const },
      { n1: 7, d1: 8, n2: 1, d2: 4, op: '-' as const },
      { n1: 2, d1: 5, n2: 3, d2: 10, op: '+' as const },
    ];
    const s = pick(scenarios);
    let num = 0;
    let den = 1;
    if (s.op === '+') {
      num = s.n1 * s.d2 + s.n2 * s.d1;
      den = s.d1 * s.d2;
    } else if (s.op === '-') {
      num = s.n1 * s.d2 - s.n2 * s.d1;
      den = s.d1 * s.d2;
    } else {
      num = s.n1 * s.n2;
      den = s.d1 * s.d2;
    }
    const g = gcd(num, den);
    const sn = num / g;
    const sd = den / g;
    const ansStr = sd === 1 ? `${sn}` : `${sn}/${sd}`;
    const decVal = Number((sn / sd).toFixed(4));
    const distractorCandidates = [
      `${sn + 1}/${sd}`,
      `${Math.max(1, sn - 1)}/${sd}`,
      `${sn}/${sd + 1}`,
      `${sn + 1}/${sd + 2}`,
      `${s.n1 + s.n2}/${s.d1 + s.d2}`,
    ];
    const choiceSet = new Set<string>([ansStr]);
    for (const c of distractorCandidates) {
      if (choiceSet.size < 4) choiceSet.add(c);
    }

    return {
      id: uniqueId('b-frac'),
      strand: 'B',
      topic: 'Rational Fraction Operations',
      difficulty,
      inputMode: mode,
      prompt: 'Compute and write your answer as a simplified fraction (or decimal):',
      expression: `${s.n1}/${s.d1} ${s.op} ${s.n2}/${s.d2}`,
      unitHint: 'e.g. 3/4 or 0.75',
      answerDisplay: ansStr,
      numericValue: decVal,
      tolerance: 0.01,
      acceptedStrings: [ansStr],
      choices: mode === 'mcq' ? shuffle(Array.from(choiceSet)) : undefined,
      hint1:
        s.op === '×'
          ? 'Multiply numerator by numerator and denominator by denominator, then simplify.'
          : 'Find a common denominator first, then combine the numerators and simplify.',
      hint2:
        s.op === '×'
          ? `(${s.n1} × ${s.n2}) / (${s.d1} × ${s.d2}) = ${num}/${den}. Divide top and bottom by ${g}.`
          : `Using denominator ${s.d1 * s.d2}, the numerator becomes ${s.n1 * s.d2} ${s.op} ${s.n2 * s.d1} = ${num}. Simplify ${num}/${den}.`,
      workedSolution: `${s.n1}/${s.d1} ${s.op} ${s.n2}/${s.d2} = ${num}/${den} = ${ansStr}.`,
    };
  }

  if (kind === 'scientific') {
    const coeff = pick([1.5, 2.4, 3.2, 4.5, 6.8, 7.5, 8.2]);
    const exp = pick([3, 4, 5]);
    const ans = Math.round(coeff * Math.pow(10, exp));
    return {
      id: uniqueId('b-sci'),
      strand: 'B',
      topic: 'Scientific Notation',
      difficulty,
      inputMode: mode,
      prompt: 'Write this scientific notation value in standard form:',
      expression: `${coeff} × 10^${exp}`,
      answerDisplay: ans.toLocaleString('en-CA'),
      numericValue: ans,
      choices:
        mode === 'mcq'
          ? buildNumericChoices(
              ans,
              [ans * 9, -Math.round(ans * 0.9), Math.round(ans * 0.1), Math.round(ans * 1.5)],
              (n) => Math.max(10, Math.round(n)).toLocaleString('en-CA')
            )
          : undefined,
      hint1: `Multiplying by 10^${exp} shifts the decimal point ${exp} places to the right.`,
      hint2: `Start with ${coeff} and move the decimal ${exp} places right, filling empty places with zeros.`,
      workedSolution: `${coeff} × 10^${exp} = ${coeff} × ${Math.pow(10, exp).toLocaleString('en-CA')} = ${ans.toLocaleString('en-CA')}.`,
    };
  }

  if (kind === 'unit_rate') {
    const packs = pick([4, 5, 6, 8]);
    const unitPrice = pick([1.5, 2.25, 2.5, 3.25, 3.5]);
    const total = Number((packs * unitPrice).toFixed(2));
    const targetQty = pick([10, 12]);
    const ans = Number((targetQty * unitPrice).toFixed(2));
    return {
      id: uniqueId('b-rate'),
      strand: 'B',
      topic: 'Proportional Reasoning',
      difficulty,
      inputMode: mode,
      prompt: `A Kensington bakery sells ${packs} empanadas for $${total.toFixed(2)}. At the same rate, how much do ${targetQty} empanadas cost?`,
      unitHint: 'Dollars (e.g. 25 or 25.00)',
      answerDisplay: `$${ans.toFixed(2)}`,
      numericValue: ans,
      tolerance: 0.02,
      choices:
        mode === 'mcq'
          ? buildNumericChoices(ans, [2.5, -2.5, 5, -5, unitPrice], (n) => `$${n.toFixed(2)}`)
          : undefined,
      hint1: 'First find the unit price for 1 empanada by dividing the total cost by the quantity.',
      hint2: `$${total.toFixed(2)} ÷ ${packs} = $${unitPrice.toFixed(2)} per empanada. Now multiply by ${targetQty}.`,
      workedSolution: `Unit price = $${total.toFixed(2)} ÷ ${packs} = $${unitPrice.toFixed(2)}. For ${targetQty}: $${unitPrice.toFixed(2)} × ${targetQty} = $${ans.toFixed(2)}.`,
    };
  }

  // percent_of
  const pct = pick([15, 20, 25, 30, 40, 60]);
  const whole = pick([40, 60, 80, 120, 160, 200]);
  const ans = (pct * whole) / 100;
  return {
    id: uniqueId('b-pct'),
    strand: 'B',
    topic: 'Percents & Proportional Reasoning',
    difficulty,
    inputMode: mode,
    prompt: `A Kensington vintage jacket originally costs $${whole}. You get ${pct}% off. How many dollars do you save?`,
    unitHint: 'Dollars',
    answerDisplay: `$${ans}`,
    numericValue: ans,
    choices: mode === 'mcq' ? buildNumericChoices(ans, [4, -4, 8, -6, 10], (n) => `$${n}`) : undefined,
    hint1: `Convert ${pct}% to a decimal (${pct / 100}) and multiply by $${whole}.`,
    hint2: `Compute ${(pct / 100).toFixed(2)} × ${whole} (or find 10% = ${whole / 10} first and scale it).`,
    workedSolution: `${pct}% of $${whole} = ${(pct / 100).toFixed(2)} × ${whole} = $${ans}.`,
  };
}

// ============================================================
// STRAND C: ALGEBRA (TTC Line 1 Subway)
// ============================================================
function generateStrandC(difficulty: 'standard' | 'challenge', mode: QuestionInputMode): MathQuestion {
  const kind = pick(
    difficulty === 'challenge'
      ? ['eq_both_sides', 'eq_brackets', 'pattern_rule', 'coding_loop', 'inequality']
      : ['eq_twostep', 'pattern_nth', 'coding_loop', 'inequality', 'eq_brackets']
  );

  if (kind === 'eq_twostep') {
    const m = randInt(2, 7);
    const x = randInt(-5, 11);
    const b = randInt(3, 15) * (Math.random() < 0.5 ? 1 : -1);
    const rhs = m * x + b;
    const bText = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    return {
      id: uniqueId('c-eq2'),
      strand: 'C',
      topic: 'Solving Linear Equations',
      difficulty,
      inputMode: mode,
      prompt: 'Solve for x:',
      expression: `${m}x ${bText} = ${rhs}`,
      unitHint: 'Value of x',
      answerDisplay: `x = ${x}`,
      numericValue: x,
      choices: mode === 'mcq' ? buildNumericChoices(x, [1, -1, 2, -2, 3, -3], (n) => `x = ${n}`) : undefined,
      hint1: `Undo the constant term (${bText}) on both sides first, then divide by ${m}.`,
      hint2: `${m}x = ${rhs} ${b >= 0 ? '-' : '+'} ${Math.abs(b)} = ${m * x}. Now divide ${m * x} by ${m}.`,
      workedSolution: `${m}x = ${m * x}, so x = ${m * x} ÷ ${m} = ${x}.`,
    };
  }

  if (kind === 'eq_brackets') {
    const a = randInt(2, 5);
    const x = randInt(-3, 9);
    const c = randInt(1, 6);
    const rhs = a * (x + c);
    return {
      id: uniqueId('c-eqbr'),
      strand: 'C',
      topic: 'Multi-Step Equations',
      difficulty,
      inputMode: mode,
      prompt: 'Solve the equation for x:',
      expression: `${a}(x + ${c}) = ${rhs}`,
      unitHint: 'Value of x',
      answerDisplay: `x = ${x}`,
      numericValue: x,
      choices: mode === 'mcq' ? buildNumericChoices(x, [1, -1, 2, -2, c, -c], (n) => `x = ${n}`) : undefined,
      hint1: `Either divide both sides by ${a} first, or expand ${a}(x + ${c}) using the distributive property.`,
      hint2: `Dividing both sides by ${a} gives x + ${c} = ${x + c}. Now subtract ${c} from both sides.`,
      workedSolution: `x + ${c} = ${rhs} ÷ ${a} = ${x + c}, so x = ${x + c} - ${c} = ${x}.`,
    };
  }

  if (kind === 'eq_both_sides') {
    const a = randInt(4, 8);
    const c = randInt(1, a - 2);
    const x = randInt(2, 9);
    const b = randInt(2, 10);
    const d = (a - c) * x + b;
    return {
      id: uniqueId('c-eqboth'),
      strand: 'C',
      topic: 'Variables on Both Sides',
      difficulty,
      inputMode: mode,
      prompt: 'Solve for x:',
      expression: `${a}x + ${b} = ${c}x + ${d}`,
      unitHint: 'Value of x',
      answerDisplay: `x = ${x}`,
      numericValue: x,
      choices: mode === 'mcq' ? buildNumericChoices(x, [1, -1, 2, -2, 3], (n) => `x = ${n}`) : undefined,
      hint1: `Collect the x-terms on the left by subtracting ${c}x from both sides, and move ${b} to the right.`,
      hint2: `(${a} - ${c})x = ${d} - ${b}, which simplifies to ${a - c}x = ${d - b}.`,
      workedSolution: `${a - c}x = ${d - b}, so x = ${d - b} ÷ ${a - c} = ${x}.`,
    };
  }

  if (kind === 'pattern_nth' || kind === 'pattern_rule') {
    const rate = randInt(3, 7);
    const start = randInt(2, 9);
    const t1 = rate * 1 + start;
    const t2 = rate * 2 + start;
    const t3 = rate * 3 + start;
    const t4 = rate * 4 + start;
    const nTarget = randInt(10, 15);
    const ans = rate * nTarget + start;
    return {
      id: uniqueId('c-pat'),
      strand: 'C',
      topic: 'Linear Patterns & Relations',
      difficulty,
      inputMode: mode,
      prompt: `A TTC passenger count grows in a linear pattern: ${t1}, ${t2}, ${t3}, ${t4}, ... What is Term ${nTarget}?`,
      expression: `Term 1 = ${t1}, Term 2 = ${t2}, Term 3 = ${t3}, Term 4 = ${t4}`,
      answerDisplay: String(ans),
      numericValue: ans,
      choices: mode === 'mcq' ? buildNumericChoices(ans, [rate, -rate, start, -start, 2]) : undefined,
      hint1: `Find the constant jump between terms (that is your multiplier m), then build the rule m·n + b.`,
      hint2: `Each term increases by +${rate}, and Term 0 would be ${t1} - ${rate} = ${start}. Plug n = ${nTarget} into ${rate}n + ${start}.`,
      workedSolution: `Rule is ${rate}n + ${start}. For n = ${nTarget}: ${rate}(${nTarget}) + ${start} = ${rate * nTarget} + ${start} = ${ans}.`,
    };
  }

  if (kind === 'coding_loop') {
    const init = randInt(3, 12);
    const step = randInt(2, 6);
    const reps = randInt(4, 7);
    const ans = init + step * reps;
    return {
      id: uniqueId('c-code'),
      strand: 'C',
      topic: 'Coding & Algorithms',
      difficulty,
      inputMode: mode,
      prompt: 'Trace this TTC signal algorithm. What is the final value of tokens?',
      expression: `tokens = ${init}  |  repeat ${reps} times: tokens = tokens + ${step}`,
      answerDisplay: String(ans),
      numericValue: ans,
      choices: mode === 'mcq' ? buildNumericChoices(ans, [step, -step, init, -2, step * 2]) : undefined,
      hint1: `The loop adds ${step} a total of ${reps} times to the starting value of ${init}.`,
      hint2: `Compute ${init} + (${reps} × ${step}) = ${init} + ${reps * step}.`,
      workedSolution: `Starting at ${init} and adding ${step} for ${reps} loops gives ${init} + ${reps * step} = ${ans}.`,
    };
  }

  // inequality (always clean MCQ or smallest integer typed)
  const m = randInt(2, 5);
  const k = randInt(3, 8);
  const b = randInt(2, 9);
  const rhs = m * k + b;
  const ans = k + 1;
  return {
    id: uniqueId('c-ineq'),
    strand: 'C',
    topic: 'Linear Inequalities',
    difficulty,
    inputMode: mode,
    prompt: `What is the SMALLEST whole number x that makes this inequality true?`,
    expression: `${m}x + ${b} > ${rhs}`,
    answerDisplay: String(ans),
    numericValue: ans,
    choices: mode === 'mcq' ? buildNumericChoices(ans, [-1, 1, 2, -2, 3]) : undefined,
    hint1: `Solve ${m}x + ${b} > ${rhs} just like an equation, then pick the first whole number strictly greater than the boundary.`,
    hint2: `Subtract ${b} to get ${m}x > ${m * k}, then divide by ${m}: x > ${k}. What whole number comes right after ${k}?`,
    workedSolution: `${m}x > ${rhs - b} ⇒ x > ${k}. Since x must be strictly greater than ${k}, the smallest whole number is ${ans}.`,
  };
}

// ============================================================
// STRAND D: DATA & PROBABILITY (High Park)
// ============================================================
function generateStrandD(difficulty: 'standard' | 'challenge', mode: QuestionInputMode): MathQuestion {
  const kind = pick(
    difficulty === 'challenge'
      ? ['mean_missing', 'compound_prob', 'median', 'scatter', 'bias_mcq']
      : ['mean', 'median', 'range', 'compound_prob', 'scatter']
  );

  if (kind === 'mean') {
    const mean = randInt(12, 24);
    const d1 = randInt(1, 5);
    const d2 = randInt(2, 6);
    const nums = shuffle([mean - d1, mean + d1, mean - d2, mean + d2, mean]);
    return {
      id: uniqueId('d-mean'),
      strand: 'D',
      topic: 'Mean (Average)',
      difficulty,
      inputMode: mode,
      prompt: `Daily sightings of High Park chipmunks over 5 days: ${nums.join(', ')}. What is the mean?`,
      answerDisplay: String(mean),
      numericValue: mean,
      choices: mode === 'mcq' ? buildNumericChoices(mean, [1, -1, 2, -2, 3]) : undefined,
      hint1: 'Add all 5 data values together, then divide the sum by 5.',
      hint2: `The sum of the 5 numbers is ${mean * 5}. Divide ${mean * 5} by 5.`,
      workedSolution: `Sum = ${mean * 5}. Mean = ${mean * 5} ÷ 5 = ${mean}.`,
    };
  }

  if (kind === 'mean_missing') {
    const targetMean = randInt(14, 22);
    const a = targetMean - randInt(2, 5);
    const b = targetMean + randInt(1, 4);
    const c = targetMean - randInt(1, 3);
    const missing = targetMean * 4 - (a + b + c);
    return {
      id: uniqueId('d-mean-miss'),
      strand: 'D',
      topic: 'Mean Problem Solving',
      difficulty,
      inputMode: mode,
      prompt: `Four Grenadier Pond quiz scores have a mean of ${targetMean}. Three scores are ${a}, ${b}, and ${c}. What is the 4th score?`,
      answerDisplay: String(missing),
      numericValue: missing,
      choices: mode === 'mcq' ? buildNumericChoices(missing, [2, -2, 4, -4, 1]) : undefined,
      hint1: `If 4 numbers have a mean of ${targetMean}, their total sum must be 4 × ${targetMean}.`,
      hint2: `Total needed = ${targetMean * 4}. Current sum = ${a} + ${b} + ${c} = ${a + b + c}. Subtract to find the 4th score.`,
      workedSolution: `4 × ${targetMean} = ${targetMean * 4}. Missing score = ${targetMean * 4} - ${a + b + c} = ${missing}.`,
    };
  }

  if (kind === 'median') {
    const base = randInt(10, 25);
    const sorted = [base - 6, base - 2, base, base + 3, base + 8];
    const scrambled = shuffle(sorted);
    return {
      id: uniqueId('d-median'),
      strand: 'D',
      topic: 'Median',
      difficulty,
      inputMode: mode,
      prompt: `Find the MEDIAN of these Toronto spring temperatures (°C): ${scrambled.join(', ')}.`,
      answerDisplay: String(base),
      numericValue: base,
      choices: mode === 'mcq' ? buildNumericChoices(base, [2, -2, 3, -4, 5]) : undefined,
      hint1: 'First sort all numbers from least to greatest, then find the exact middle value.',
      hint2: `Sorted order: ${sorted.join(', ')}. Pick the 3rd (middle) value.`,
      workedSolution: `Ordered list: ${sorted.join(', ')}. The middle value is ${base}.`,
    };
  }

  if (kind === 'range') {
    const low = randInt(4, 14);
    const high = low + randInt(11, 24);
    const nums = shuffle([low, low + 4, low + 7, high - 3, high]);
    const ans = high - low;
    return {
      id: uniqueId('d-range'),
      strand: 'D',
      topic: 'Range of a Data Set',
      difficulty,
      inputMode: mode,
      prompt: `Minutes spent walking High Park trails: ${nums.join(', ')}. What is the RANGE?`,
      answerDisplay: String(ans),
      numericValue: ans,
      choices: mode === 'mcq' ? buildNumericChoices(ans, [2, -2, 4, -3, low]) : undefined,
      hint1: 'Range equals the largest value minus the smallest value.',
      hint2: `Largest value is ${high} and smallest value is ${low}. Compute ${high} - ${low}.`,
      workedSolution: `Range = ${high} - ${low} = ${ans}.`,
    };
  }

  if (kind === 'scatter') {
    const trend = pick<'positive' | 'negative' | 'none'>(['positive', 'negative', 'none']);
    const labels =
      trend === 'positive'
        ? { x: 'Hours Studied', y: 'Quiz Score', ans: 'Positive correlation' }
        : trend === 'negative'
          ? { x: 'Outdoor Temp (°C)', y: 'Hot Cocoa Sold', ans: 'Negative correlation' }
          : { x: 'Shoe Size', y: 'TTC Wait Time', ans: 'No correlation' };
    return {
      id: uniqueId('d-scatter'),
      strand: 'D',
      topic: 'Scatter Plots & Trends',
      difficulty,
      inputMode: 'mcq',
      prompt: 'Inspect this High Park survey scatter plot. Which relationship does it show?',
      answerDisplay: labels.ans,
      choices: shuffle(['Positive correlation', 'Negative correlation', 'No correlation', 'Exact horizontal constant']),
      diagram: {
        type: 'scatter',
        trend,
        xLabel: labels.x,
        yLabel: labels.y,
      },
      hint1: 'Watch the overall direction of the dots as you scan from left to right.',
      hint2:
        trend === 'positive'
          ? 'As the x-value rises, the y-value generally rises upward to the right.'
          : trend === 'negative'
            ? 'As the x-value rises, the y-value generally falls downward to the right.'
            : 'The points are scattered with no clear upward or downward line.',
      workedSolution: `The points show a ${labels.ans.toLowerCase()} between ${labels.x} and ${labels.y}.`,
    };
  }

  if (kind === 'bias_mcq') {
    return {
      id: uniqueId('d-bias'),
      strand: 'D',
      topic: 'Sampling Bias & Data Literacy',
      difficulty,
      inputMode: 'mcq',
      prompt:
        'A student surveys only skaters at a High Park skatepark to find Toronto’s favourite sport. Why is this data biased?',
      answerDisplay: 'The sample is not representative of all Toronto residents',
      choices: shuffle([
        'The sample is not representative of all Toronto residents',
        'A bar graph was not used to display the results',
        'Skateparks do not allow surveys in Ontario',
        'The mode is always larger than the median',
      ]),
      hint1: 'Think about WHO was asked and whether they represent the whole city.',
      hint2: 'Surveying people already doing one specific sport over-represents fans of that sport.',
      workedSolution:
        'Sampling only at a skatepark creates selection bias because it does not represent all Toronto residents.',
    };
  }

  // compound_prob
  const scenarios = [
    {
      prompt: 'You flip a fair Canadian Toonie AND roll a standard 6-sided die. What is the probability of Heads AND rolling a 5?',
      num: 1,
      den: 12,
      hint1: 'For independent events, multiply their individual probabilities: P(A) × P(B).',
      hint2: 'P(Heads) = 1/2 and P(rolling 5) = 1/6. Multiply 1/2 × 1/6.',
      worked: 'P(Heads and 5) = 1/2 × 1/6 = 1/12.',
    },
    {
      prompt: 'A spinner has 4 equal sections (Red, Gold, Green, Teal). You spin it AND flip a fair coin. What is P(Gold and Tails)?',
      num: 1,
      den: 8,
      hint1: 'Multiply the probability of landing on Gold by the probability of flipping Tails.',
      hint2: 'P(Gold) = 1/4 and P(Tails) = 1/2. Multiply 1/4 × 1/2.',
      worked: 'P(Gold and Tails) = 1/4 × 1/2 = 1/8.',
    },
    {
      prompt: 'A bag has 2 red maple tokens and 3 gold tokens (5 total). You draw one, replace it, and draw again. What is P(Red, then Red)?',
      num: 4,
      den: 25,
      hint1: 'Because you replace the first token, both draws are independent with P(Red) = 2/5.',
      hint2: 'Multiply 2/5 × 2/5.',
      worked: 'P(Red then Red) = 2/5 × 2/5 = 4/25.',
    },
    {
      prompt: 'You roll a standard 6-sided die and flip a fair coin. What is the probability of rolling an EVEN number AND Heads?',
      num: 1,
      den: 4,
      hint1: 'Three of the six die faces are even (2, 4, 6), so P(Even) = 3/6 = 1/2.',
      hint2: 'Multiply P(Even) × P(Heads) = 1/2 × 1/2.',
      worked: 'P(Even and Heads) = 1/2 × 1/2 = 1/4.',
    },
  ];
  const sc = pick(scenarios);
  const ansStr = `${sc.num}/${sc.den}`;
  const decVal = Number((sc.num / sc.den).toFixed(4));
  const choiceSet = new Set<string>([ansStr, `${sc.num}/${sc.den * 2}`, `${sc.num + 1}/${sc.den}`, `${sc.num}/${Math.max(2, sc.den - 2)}`]);
  return {
    id: uniqueId('d-prob'),
    strand: 'D',
    topic: 'Compound Probability',
    difficulty,
    inputMode: mode,
    prompt: sc.prompt,
    unitHint: 'Fraction (e.g. 1/8)',
    answerDisplay: ansStr,
    numericValue: decVal,
    tolerance: 0.005,
    acceptedStrings: [ansStr],
    choices: mode === 'mcq' ? shuffle(Array.from(choiceSet)) : undefined,
    hint1: sc.hint1,
    hint2: sc.hint2,
    workedSolution: sc.worked,
  };
}

// ============================================================
// STRAND E: SPATIAL SENSE & GEOMETRY (Harbourfront & CN Tower)
// ============================================================
function generateStrandE(difficulty: 'standard' | 'challenge', mode: QuestionInputMode): MathQuestion {
  const kind = pick(
    difficulty === 'challenge'
      ? ['pythag_leg', 'cylinder_vol', 'circle_area', 'angles', 'pythag_hyp']
      : ['pythag_hyp', 'circle_circ', 'circle_area', 'angles', 'cartesian']
  );

  if (kind === 'pythag_hyp' || kind === 'pythag_leg') {
    const triples: [number, number, number][] = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [8, 15, 17],
      [9, 12, 15],
      [12, 16, 20],
    ];
    const [a, b, c] = pick(triples);
    if (kind === 'pythag_leg') {
      return {
        id: uniqueId('e-pyth-leg'),
        strand: 'E',
        topic: 'Pythagorean Theorem',
        difficulty,
        inputMode: mode,
        prompt: `A Harbourfront cable brace forms a right triangle with leg a = ${a} m and hypotenuse c = ${c} m. Find the missing leg b (in metres):`,
        unitHint: 'Metres',
        answerDisplay: `${b} m`,
        numericValue: b,
        choices: mode === 'mcq' ? buildNumericChoices(b, [1, -1, 2, -2, 3], (n) => `${n} m`) : undefined,
        diagram: { type: 'right-triangle', a: `${a} m`, b: '?', c: `${c} m` },
        hint1: 'Use a² + b² = c², so b² = c² - a², then take the square root.',
        hint2: `b² = ${c}² - ${a}² = ${c * c} - ${a * a} = ${b * b}. Take √${b * b}.`,
        workedSolution: `b = √(${c}² - ${a}²) = √(${c * c - a * a}) = ${b} m.`,
      };
    }
    return {
      id: uniqueId('e-pyth-hyp'),
      strand: 'E',
      topic: 'Pythagorean Theorem',
      difficulty,
      inputMode: mode,
      prompt: `A right triangle near the CN Tower plaza has legs ${a} m and ${b} m. Find the hypotenuse c (in metres):`,
      unitHint: 'Metres',
      answerDisplay: `${c} m`,
      numericValue: c,
      choices: mode === 'mcq' ? buildNumericChoices(c, [1, -1, 2, -2, 3], (n) => `${n} m`) : undefined,
      diagram: { type: 'right-triangle', a: `${a} m`, b: `${b} m`, c: '?' },
      hint1: 'Use the Pythagorean theorem: a² + b² = c².',
      hint2: `Compute ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}. Now take √${c * c}.`,
      workedSolution: `c = √(${a}² + ${b}²) = √${c * c} = ${c} m.`,
    };
  }

  if (kind === 'circle_circ') {
    const r = pick([4, 5, 6, 8, 10]);
    const ans = Number((2 * 3.14 * r).toFixed(2));
    return {
      id: uniqueId('e-circ'),
      strand: 'E',
      topic: 'Circle Circumference',
      difficulty,
      inputMode: mode,
      prompt: `The circular observation deck ring has radius r = ${r} m. Using π ≈ 3.14, find its circumference (in m):`,
      unitHint: 'Use π ≈ 3.14',
      answerDisplay: `${ans} m`,
      numericValue: ans,
      tolerance: 0.15,
      choices: mode === 'mcq' ? buildNumericChoices(ans, [3.14, -3.14, 6.28, -6.28], (n) => `${n} m`) : undefined,
      diagram: { type: 'circle', radiusLabel: `r = ${r} m`, mode: 'radius' },
      hint1: 'Circumference formula is C = 2 × π × r.',
      hint2: `Plug r = ${r} into C = 2 × 3.14 × ${r} = 3.14 × ${2 * r}.`,
      workedSolution: `C = 2 × 3.14 × ${r} = ${ans} m.`,
    };
  }

  if (kind === 'circle_area') {
    const r = pick([3, 4, 5, 6, 10]);
    const ans = Number((3.14 * r * r).toFixed(2));
    return {
      id: uniqueId('e-area'),
      strand: 'E',
      topic: 'Circle Area',
      difficulty,
      inputMode: mode,
      prompt: `A circular Harbourfront fountain has radius r = ${r} m. Using π ≈ 3.14, calculate its area (in m²):`,
      unitHint: 'Use π ≈ 3.14',
      answerDisplay: `${ans} m²`,
      numericValue: ans,
      tolerance: 0.25,
      choices: mode === 'mcq' ? buildNumericChoices(ans, [6.28, -6.28, 12.56, -10], (n) => `${n} m²`) : undefined,
      diagram: { type: 'circle', radiusLabel: `r = ${r} m`, mode: 'radius' },
      hint1: 'Area of a circle is A = π × r² (square the radius before multiplying by 3.14).',
      hint2: `First square the radius: ${r}² = ${r * r}. Now multiply 3.14 × ${r * r}.`,
      workedSolution: `A = 3.14 × ${r}² = 3.14 × ${r * r} = ${ans} m².`,
    };
  }

  if (kind === 'cylinder_vol') {
    const r = pick([2, 3, 4, 5]);
    const h = pick([5, 6, 8, 10]);
    const ans = Number((3.14 * r * r * h).toFixed(2));
    return {
      id: uniqueId('e-cyl'),
      strand: 'E',
      topic: 'Volume of a Cylinder',
      difficulty,
      inputMode: mode,
      prompt: `A cylindrical Harbourfront water pillar has radius ${r} m and height ${h} m. Using π ≈ 3.14, find its volume (in m³):`,
      unitHint: 'Use π ≈ 3.14',
      answerDisplay: `${ans} m³`,
      numericValue: ans,
      tolerance: 0.5,
      choices: mode === 'mcq' ? buildNumericChoices(ans, [31.4, -31.4, 62.8, -15.7], (n) => `${n} m³`) : undefined,
      diagram: { type: 'cylinder', radiusLabel: `r = ${r} m`, heightLabel: `h = ${h} m` },
      hint1: 'Volume of a cylinder is V = π × r² × h (area of the circular base times height).',
      hint2: `Compute r² × h = ${r * r} × ${h} = ${r * r * h}. Now multiply 3.14 × ${r * r * h}.`,
      workedSolution: `V = 3.14 × ${r}² × ${h} = 3.14 × ${r * r * h} = ${ans} m³.`,
    };
  }

  if (kind === 'angles') {
    const relation = pick<'supplementary' | 'complementary' | 'vertical'>(['supplementary', 'complementary', 'vertical']);
    const given =
      relation === 'complementary'
        ? pick([25, 32, 38, 45, 54, 65])
        : pick([42, 55, 68, 115, 128, 135]);
    const ans =
      relation === 'supplementary' ? 180 - given : relation === 'complementary' ? 90 - given : given;
    const prompt =
      relation === 'supplementary'
        ? `Two angles on a straight line are supplementary. One angle is ${given}°. Find the missing angle x:`
        : relation === 'complementary'
          ? `Two angles form a 90° right corner (complementary). One angle is ${given}°. Find angle x:`
          : `Two lines intersect forming opposite (vertical) angles. One angle is ${given}°. Find opposite angle x:`;
    return {
      id: uniqueId('e-ang'),
      strand: 'E',
      topic: 'Angle Relationships',
      difficulty,
      inputMode: mode,
      prompt,
      unitHint: 'Degrees',
      answerDisplay: `${ans}°`,
      numericValue: ans,
      choices: mode === 'mcq' ? buildNumericChoices(ans, [10, -10, 15, -15, 180 - ans === ans ? 20 : 180 - given - ans], (n) => `${Math.max(5, n)}°`) : undefined,
      diagram: { type: 'angles', givenAngle: given, relation },
      hint1:
        relation === 'supplementary'
          ? 'Angles on a straight line add up to 180°.'
          : relation === 'complementary'
            ? 'Complementary angles add up to 90°.'
            : 'Opposite (vertical) angles formed by intersecting lines are always equal!',
      hint2:
        relation === 'supplementary'
          ? `Compute 180° - ${given}°.`
          : relation === 'complementary'
            ? `Compute 90° - ${given}°.`
            : `Since opposite angles are equal, x equals ${given}°.`,
      workedSolution:
        relation === 'supplementary'
          ? `180° - ${given}° = ${ans}°.`
          : relation === 'complementary'
            ? `90° - ${given}° = ${ans}°.`
            : `Opposite angles are equal, so x = ${ans}°.`,
    };
  }

  // cartesian transformation
  const x0 = randInt(-4, 5);
  const y0 = randInt(-4, 5);
  const dx = randInt(2, 6);
  const dy = randInt(-5, -2);
  const nx = x0 + dx;
  const ny = y0 + dy;
  const ansStr = `(${nx}, ${ny})`;
  return {
    id: uniqueId('e-cart'),
    strand: 'E',
    topic: 'Cartesian Transformations',
    difficulty,
    inputMode: 'mcq',
    prompt: `A drone at (${x0}, ${y0}) translates ${dx} units RIGHT and ${Math.abs(dy)} units DOWN. What are its new coordinates?`,
    answerDisplay: ansStr,
    choices: shuffle([
      ansStr,
      `(${x0 - dx}, ${ny})`,
      `(${nx}, ${y0 - dy})`,
      `(${x0 + dy}, ${y0 + dx})`,
    ]),
    hint1: 'Moving RIGHT adds to the x-coordinate; moving DOWN subtracts from the y-coordinate.',
    hint2: `New x = ${x0} + ${dx} = ${nx}. New y = ${y0} - ${Math.abs(dy)} = ${ny}.`,
    workedSolution: `(${x0} + ${dx}, ${y0} - ${Math.abs(dy)}) = (${nx}, ${ny}).`,
  };
}

// ============================================================
// STRAND F: FINANCIAL LITERACY (Bay Street & PATH)
// ============================================================
function generateStrandF(difficulty: 'standard' | 'challenge', mode: QuestionInputMode): MathQuestion {
  const kind = pick(
    difficulty === 'challenge'
      ? ['hst_total', 'compound_interest', 'simple_interest', 'discount_hst', 'budget_weeks']
      : ['hst_total', 'simple_interest', 'unit_compare', 'budget_weeks', 'discount']
  );

  if (kind === 'hst_total') {
    const price = pick([20, 30, 40, 50, 60, 80, 100]);
    const tax = Number((price * 0.13).toFixed(2));
    const total = Number((price + tax).toFixed(2));
    return {
      id: uniqueId('f-hst'),
      strand: 'F',
      topic: 'Ontario 13% HST',
      difficulty,
      inputMode: mode,
      prompt: `You buy a Toronto hoodie on Bay Street for $${price.toFixed(2)}. Including Ontario’s 13% HST, what is the total cost?`,
      unitHint: 'Dollars (e.g. 56.50)',
      answerDisplay: `$${total.toFixed(2)}`,
      numericValue: total,
      tolerance: 0.02,
      choices: mode === 'mcq' ? buildNumericChoices(total, [1.3, -1.3, 3.0, -2.6, 5.2], (n) => `$${n.toFixed(2)}`) : undefined,
      hint1: 'Multiply the price by 0.13 to find Ontario HST, then add it to the price (or multiply directly by 1.13).',
      hint2: `13% of $${price} = $${tax.toFixed(2)}. Add $${price.toFixed(2)} + $${tax.toFixed(2)}.`,
      workedSolution: `HST = $${price} × 0.13 = $${tax.toFixed(2)}. Total = $${price.toFixed(2)} + $${tax.toFixed(2)} = $${total.toFixed(2)}.`,
    };
  }

  if (kind === 'simple_interest') {
    const P = pick([400, 500, 600, 800, 1000, 1200]);
    const r = pick([4, 5, 6, 8]);
    const t = pick([2, 3, 4]);
    const interest = (P * r * t) / 100;
    return {
      id: uniqueId('f-simple'),
      strand: 'F',
      topic: 'Simple Interest (I = Prt)',
      difficulty,
      inputMode: mode,
      prompt: `You invest $${P} in a savings account earning ${r}% simple interest per year for ${t} years. How much INTEREST do you earn?`,
      unitHint: 'Dollars',
      answerDisplay: `$${interest}`,
      numericValue: interest,
      choices: mode === 'mcq' ? buildNumericChoices(interest, [10, -10, 20, -20, P * 0.05], (n) => `$${n}`) : undefined,
      hint1: 'Use the simple interest formula: I = P × r × t (write the percent rate as a decimal).',
      hint2: `I = ${P} × ${(r / 100).toFixed(2)} × ${t}. One year earns $${(P * r) / 100}.`,
      workedSolution: `I = ${P} × ${(r / 100).toFixed(2)} × ${t} = $${interest}.`,
    };
  }

  if (kind === 'compound_interest') {
    const P = pick([500, 1000, 2000]);
    const r = 10; // clean 10% annual compounding for Grade 8 mental/paper math!
    const yr1 = P * 1.1;
    const yr2 = Number((yr1 * 1.1).toFixed(2));
    return {
      id: uniqueId('f-comp'),
      strand: 'F',
      topic: 'Compound Interest',
      difficulty,
      inputMode: mode,
      prompt: `You invest $${P} at ${r}% interest compounded annually for 2 years. What is the TOTAL balance after 2 years?`,
      unitHint: 'Dollars',
      answerDisplay: `$${yr2}`,
      numericValue: yr2,
      tolerance: 0.05,
      choices: mode === 'mcq' ? buildNumericChoices(yr2, [-P * 0.01, 20, -20, 50], (n) => `$${n}`) : undefined,
      hint1: 'With compound interest, Year 2 earns interest on BOTH the original amount and Year 1’s interest.',
      hint2: `After Year 1: $${P} × 1.10 = $${yr1}. Now multiply $${yr1} × 1.10 for Year 2.`,
      workedSolution: `Year 1 = $${yr1}. Year 2 = $${yr1} × 1.10 = $${yr2}.`,
    };
  }

  if (kind === 'discount' || kind === 'discount_hst') {
    const price = pick([50, 80, 100, 120]);
    const pctOff = pick([20, 25]);
    const sale = price * (1 - pctOff / 100);
    return {
      id: uniqueId('f-disc'),
      strand: 'F',
      topic: 'Sales & Discounts',
      difficulty,
      inputMode: mode,
      prompt: `A pair of winter boots in the PATH costs $${price} and goes on sale for ${pctOff}% off. What is the sale price (before tax)?`,
      unitHint: 'Dollars',
      answerDisplay: `$${sale}`,
      numericValue: sale,
      choices: mode === 'mcq' ? buildNumericChoices(sale, [5, -5, 10, -10, price - sale], (n) => `$${n}`) : undefined,
      hint1: `Subtract ${pctOff}% from 100% — you pay ${100 - pctOff}% of the original price.`,
      hint2: `Discount = $${price} × ${(pctOff / 100).toFixed(2)} = $${price - sale}. Subtract from $${price}.`,
      workedSolution: `Sale price = $${price} - $${price - sale} = $${sale}.`,
    };
  }

  if (kind === 'unit_compare') {
    return {
      id: uniqueId('f-unit'),
      strand: 'F',
      topic: 'Consumer Unit Pricing',
      difficulty,
      inputMode: 'mcq',
      prompt:
        'At St. Lawrence Market, Pack A has 6 bagels for $4.50 and Pack B has 8 bagels for $5.60. Which pack has the lower unit price?',
      answerDisplay: 'Pack B ($0.70 per bagel)',
      choices: shuffle([
        'Pack B ($0.70 per bagel)',
        'Pack A ($0.75 per bagel)',
        'Both have the exact same unit price',
        'Pack A ($0.65 per bagel)',
      ]),
      hint1: 'Divide each pack’s price by the number of bagels to compare cost per 1 bagel.',
      hint2: 'Pack A: $4.50 ÷ 6 = $0.75. Pack B: $5.60 ÷ 8 = $0.70.',
      workedSolution: 'Pack A is $0.75/bagel while Pack B is $0.70/bagel, so Pack B is the better deal.',
    };
  }

  // budget_weeks
  const earn = pick([45, 50, 60]);
  const spend = pick([15, 20, 25]);
  const net = earn - spend;
  const weeks = randInt(4, 8);
  const goal = net * weeks;
  return {
    id: uniqueId('f-budget'),
    strand: 'F',
    topic: 'Personal Budgeting',
    difficulty,
    inputMode: mode,
    prompt: `You earn $${earn}/week tutoring and spend $${spend}/week on snacks & transit. How many weeks will it take to save $${goal} for a bike?`,
    unitHint: 'Weeks',
    answerDisplay: `${weeks} weeks`,
    numericValue: weeks,
    choices: mode === 'mcq' ? buildNumericChoices(weeks, [1, -1, 2, -2, 3], (n) => `${Math.max(1, n)} weeks`) : undefined,
    hint1: 'First subtract weekly expenses from weekly income to find your net weekly savings.',
    hint2: `Net savings = $${earn} - $${spend} = $${net} per week. Divide $${goal} by $${net}.`,
    workedSolution: `Weekly savings = $${net}. Weeks needed = $${goal} ÷ $${net} = ${weeks} weeks.`,
  };
}

export function generateMathQuestion(
  strand: StrandId,
  difficulty: 'standard' | 'challenge',
  preferredMode?: QuestionInputMode
): MathQuestion {
  // Mix typed and multiple-choice smoothly:
  // Power Moves ('challenge') lean 60% typed, Standard leans 45% typed / 55% MCQ
  const mode: QuestionInputMode =
    preferredMode ?? (Math.random() < (difficulty === 'challenge' ? 0.58 : 0.45) ? 'typed' : 'mcq');

  switch (strand) {
    case 'B':
      return generateStrandB(difficulty, mode);
    case 'C':
      return generateStrandC(difficulty, mode);
    case 'D':
      return generateStrandD(difficulty, mode);
    case 'E':
      return generateStrandE(difficulty, mode);
    case 'F':
      return generateStrandF(difficulty, mode);
  }
}

function parseMathInputToNumber(raw: string): number | null {
  let cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/−/g, '-')
    .replace(/,/g, '')
    .replace(/^\s*[a-z]\s*=\s*/i, '') // strip "x ="
    .replace(/[$%°]/g, '')
    .replace(/\b(m²|m³|m2|m3|m|cm|weeks?|dollars?|units?)\b/gi, '')
    .trim();

  if (!cleaned) return null;

  // Handle fraction like "-3/4" or "11/8"
  const fracMatch = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
      return num / den;
    }
    return null;
  }

  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function checkAnswer(question: MathQuestion, userInput: string): boolean {
  const trimmed = userInput.trim();
  if (!trimmed) return false;

  if (question.inputMode === 'mcq') {
    return trimmed === question.answerDisplay;
  }

  if (question.acceptedStrings) {
    const norm = trimmed.replace(/\s+/g, '').toLowerCase();
    for (const acc of question.acceptedStrings) {
      if (norm === acc.replace(/\s+/g, '').toLowerCase()) return true;
    }
  }

  if (question.numericValue !== undefined) {
    const parsed = parseMathInputToNumber(trimmed);
    if (parsed !== null) {
      const tol = question.tolerance ?? 0.001;
      return Math.abs(parsed - question.numericValue) <= tol;
    }
  }

  return trimmed.toLowerCase() === question.answerDisplay.toLowerCase();
}
