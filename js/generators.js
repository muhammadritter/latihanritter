/*
 * Generator soal otomatis — Latihan TOEFL ITP Ritter
 * Setiap fungsi membuat soal baru secara acak dari pola yang sudah diperiksa,
 * sehingga soal tidak pernah persis sama.
 * Format soal: { id, section, topic, prompt, options, answer, explain, generated }
 * answer = indeks opsi yang benar (aplikasi akan mengacak urutan opsi).
 */
(function (root) {
  'use strict';

  const R = () => Math.random();
  const pick = (a) => a[Math.floor(R() * a.length)];
  const shuffle = (a) => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function mcq(id, section, topic, prompt, correct, distractors, explain) {
    return {
      id, section, topic, prompt,
      options: [correct].concat(distractors.slice(0, 3)),
      answer: 0, explain, generated: true
    };
  }

  /* ---------- 1. Gerund vs to-infinitive (2.9) ---------- */
  const ACTS = [
    { b: 'review', ing: 'reviewing', v3: 'reviewed', o: 'the draft contract' },
    { b: 'sign', ing: 'signing', v3: 'signed', o: 'the agreement' },
    { b: 'revise', ing: 'revising', v3: 'revised', o: 'the budget' },
    { b: 'approve', ing: 'approving', v3: 'approved', o: 'the proposal' },
    { b: 'submit', ing: 'submitting', v3: 'submitted', o: 'the report' },
    { b: 'renew', ing: 'renewing', v3: 'renewed', o: 'the license' },
    { b: 'amend', ing: 'amending', v3: 'amended', o: 'the articles of association' },
    { b: 'hire', ing: 'hiring', v3: 'hired', o: 'a new consultant' },
    { b: 'reduce', ing: 'reducing', v3: 'reduced', o: 'operating costs' },
    { b: 'check', ing: 'checking', v3: 'checked', o: 'the shipping documents' }
  ];
  const SUBJ = ['The manager', 'The committee', 'Our client', 'The new director', 'The auditor', 'The legal team', 'The board'];
  const GER_V = [['avoided', 'avoid'], ['considered', 'consider'], ['postponed', 'postpone'], ['delayed', 'delay'],
    ['finished', 'finish'], ['suggested', 'suggest'], ['recommended', 'recommend'], ['discussed', 'discuss']];
  const INF_V = [['agreed', 'agree'], ['decided', 'decide'], ['refused', 'refuse'], ['planned', 'plan'],
    ['promised', 'promise'], ['failed', 'fail'], ['managed', 'manage'], ['offered', 'offer'], ['hoped', 'hope'], ['wanted', 'want']];

  function genGerInf() {
    const s = pick(SUBJ), a = pick(ACTS), ger = R() < 0.5;
    const v = ger ? pick(GER_V) : pick(INF_V);
    const correct = ger ? a.ing : 'to ' + a.b;
    const wrong = ger ? ['to ' + a.b, a.b, a.v3] : [a.ing, a.b, a.v3];
    const why = ger
      ? `Kata kerja <b>${v[1]}</b> selalu diikuti gerund (V-ing): ${v[0]} <b>${a.ing}</b>. (Rumus 2.9)`
      : `Kata kerja <b>${v[1]}</b> selalu diikuti to + V1: ${v[0]} <b>to ${a.b}</b>. (Rumus 2.9)`;
    return mcq(`gen:gi:${v[1]}:${a.b}:${s}`, 'structure', 'Gerund / to-infinitive',
      `${s} ${v[0]} ____ ${a.o}.`, correct, wrong, why);
  }

  /* ---------- 2. Present perfect + since/for ---------- */
  const PP = [
    { v3: 'worked', s: 'works', b: 'work', ing: 'working', r: 'for this company' },
    { v3: 'lived', s: 'lives', b: 'live', ing: 'living', r: 'in Semarang' },
    { v3: 'managed', s: 'manages', b: 'manage', ing: 'managing', r: 'the regional office' },
    { v3: 'led', s: 'leads', b: 'lead', ing: 'leading', r: 'the legal team' },
    { v3: 'taught', s: 'teaches', b: 'teach', ing: 'teaching', r: 'at the university' },
    { v3: 'served', s: 'serves', b: 'serve', ing: 'serving', r: "as the company's legal adviser" }
  ];
  const PP_S = ['Mr. Hadi', 'Ms. Sari', 'Our director', 'The consultant', 'Dr. Lestari'];
  const PP_T = ['since 2019', 'since 2021', 'for five years', 'for more than a decade', 'since last January'];

  function genPresentPerfect() {
    const s = pick(PP_S), v = pick(PP), t = pick(PP_T);
    const wrong = sample(['have ' + v.v3, v.s, 'will ' + v.b, 'is ' + v.ing], 3);
    return mcq(`gen:pp:${v.b}:${s}:${t}`, 'structure', 'Present perfect (since/for)',
      `${s} ____ ${v.r} ${t}.`, 'has ' + v.v3, wrong,
      `Ada keterangan <b>${t}</b> → present perfect. Subjek tunggal → <b>has + V3</b>: has ${v.v3}. (Bagian 1)`);
  }

  /* ---------- 3. Past perfect + by the time ---------- */
  const PF_ARR = ['the auditors', 'the inspectors', 'the investors', 'the guests', 'the regulators'];
  const PF_S = ['the secretary', 'the staff', 'our team', 'the legal officer'];
  const PF_A = [
    { v3: 'prepared', ing: 'preparing', o: 'all the documents' },
    { v3: 'signed', ing: 'signing', o: 'the contracts' },
    { v3: 'checked', ing: 'checking', o: 'the invoices' },
    { v3: 'printed', ing: 'printing', o: 'the reports' },
    { v3: 'collected', ing: 'collecting', o: 'the permits' }
  ];

  function genPastPerfect() {
    const arr = pick(PF_ARR), s = pick(PF_S), a = pick(PF_A);
    return mcq(`gen:pf:${arr}:${s}:${a.v3}`, 'structure', 'Past perfect (by the time)',
      `By the time ${arr} arrived, ${s} ____ ${a.o}.`, 'had ' + a.v3,
      ['has ' + a.v3, 'will have ' + a.v3, 'is ' + a.ing],
      'Pola <b>By the time + S + V2</b> → klausa lainnya memakai past perfect: <b>had + V3</b>. (Bagian 1)');
  }

  /* ---------- 4. Future perfect ---------- */
  const FP_T = ['By the end of next month', 'By December 2027', 'By the time the contract expires', 'By next Friday'];
  const FP_A = [
    { s: 'the contractor', v3: 'completed', s3: 'completes', o: 'the new terminal' },
    { s: 'the auditors', v3: 'finished', s3: 'finishes', o: 'the annual audit' },
    { s: 'the company', v3: 'paid', s3: 'pays', o: 'off its bank loan' },
    { s: 'our team', v3: 'reviewed', s3: 'reviews', o: 'all the draft agreements' }
  ];

  function genFuturePerfect() {
    const t = pick(FP_T), a = pick(FP_A);
    return mcq(`gen:fp:${t}:${a.s}`, 'structure', 'Future perfect',
      `${t}, ${a.s} ____ ${a.o}.`, 'will have ' + a.v3,
      ['has ' + a.v3, 'had ' + a.v3, a.s3],
      `Keterangan <b>${t}</b> menunjuk batas waktu di masa depan → future perfect: <b>will have + V3</b>. (Bagian 1)`);
  }

  /* ---------- 5. Conditional sentences ---------- */
  const COND = [
    { p: 'If the company had hired a better lawyer, it ____ the case.', c: 'would have won', w: ['will win', 'has won', 'would has won'], t: 3 },
    { p: 'If the supplier had delivered on time, we ____ the project last month.', c: 'would have finished', w: ['will finish', 'have finished', 'would has finished'], t: 3 },
    { p: 'If she had studied harder, she ____ the exam.', c: 'would have passed', w: ['will pass', 'has passed', 'would has passed'], t: 3 },
    { p: 'If the parties had read the clause carefully, they ____ the dispute.', c: 'would have avoided', w: ['will avoid', 'have avoided', 'would has avoided'], t: 3 },
    { p: 'If the ship had left earlier, it ____ the storm.', c: 'would have escaped', w: ['will escape', 'has escaped', 'would has escaped'], t: 3 },
    { p: 'If I ____ the director, I would approve the budget.', c: 'were', w: ['am', 'will be', 'have been'], t: 2 },
    { p: 'If the company ____ more capital, it would build a new refinery.', c: 'had', w: ['has', 'will have', 'having'], t: 2 },
    { p: 'If we ____ a bigger office, we would hire more staff.', c: 'had', w: ['have', 'will have', 'having'], t: 2 },
    { p: 'If the price of oil ____ lower, more people would travel.', c: 'were', w: ['is', 'will be', 'has been'], t: 2 },
    { p: 'If the buyer pays on time, we ____ the cargo tomorrow.', c: 'will ship', w: ['would have shipped', 'shipped', 'had shipped'], t: 1 },
    { p: 'If it rains this afternoon, the inspection ____ postponed.', c: 'will be', w: ['would have been', 'was', 'had been'], t: 1 },
    { p: 'If you sign the agreement today, the payment ____ next week.', c: 'will arrive', w: ['would have arrived', 'arrived', 'had arrived'], t: 1 }
  ];
  const COND_WHY = {
    1: 'Conditional tipe 1: <b>If + S + V1(s/es), S + will + V1</b>. (Rumus 2.6)',
    2: 'Conditional tipe 2 (tidak nyata sekarang): <b>If + S + V2/were, S + would + V1</b>. (Rumus 2.6)',
    3: 'Conditional tipe 3 (tidak nyata masa lalu): <b>If + S + had + V3, S + would have + V3</b>. (Rumus 2.6)'
  };
  function genConditional() {
    const q = pick(COND);
    return mcq(`gen:cd:${q.p}`, 'structure', 'Conditional', q.p, q.c, q.w, COND_WHY[q.t]);
  }

  /* ---------- 6. Subject-verb agreement ---------- */
  const PN = ['employees', 'applicants', 'investors', 'shareholders', 'contractors', 'suppliers', 'students', 'passengers'];
  const SN = ['manager', 'director', 'chairman', 'supervisor', 'project leader'];
  const SVA = [
    () => ({ p: `The number of ${pick(PN)} in this region ____ increasing every year.`, c: 'is', w: ['are', 'were', 'have been'], why: '<b>The number of</b> + jamak → kata kerja tunggal.' }),
    () => ({ p: `A number of ${pick(PN)} ____ waiting outside the meeting room.`, c: 'are', w: ['is', 'was', 'has been'], why: '<b>A number of</b> (= banyak) + jamak → kata kerja jamak.' }),
    () => ({ p: `Each of the ${pick(PN)} ____ required to sign the form.`, c: 'is', w: ['are', 'were', 'have been'], why: '<b>Each of the</b> + jamak → kata kerja tunggal.' }),
    () => ({ p: `The ${pick(SN)}, along with two assistants, ____ expected at the hearing.`, c: 'is', w: ['are', 'were', 'have been'], why: 'Frasa <b>along with …</b> diabaikan; ikuti subjek pertama yang tunggal.' }),
    () => ({ p: `Neither the ${pick(PN)} nor the ${pick(SN)} ____ aware of the new policy.`, c: 'was', w: ['were', 'are', 'have been'], why: '<b>Neither … nor</b> → kata kerja mengikuti subjek terdekat (tunggal).' }),
    () => ({ p: `Either the ${pick(SN)} or the ${pick(PN)} ____ going to present the report.`, c: 'are', w: ['is', 'was', 'has been'], why: '<b>Either … or</b> → kata kerja mengikuti subjek terdekat (jamak).' }),
    () => ({ p: `The list of ${pick(PN)} ____ on the director's desk.`, c: 'is', w: ['are', 'were', 'have been'], why: 'Subjek inti <b>The list</b> tunggal; abaikan frasa "of …".' }),
    () => ({ p: 'The information about the new regulations ____ available online.', c: 'is', w: ['are', 'were', 'have been'], why: '<b>Information</b> tak terhitung → kata kerja tunggal.' }),
    () => ({ p: `There ____ several ${pick(PN)} waiting in the lobby.`, c: 'are', w: ['is', 'was', 'has been'], why: '<b>There + be</b> mengikuti kata benda sesudahnya (jamak).' })
  ];
  function genSVA() {
    const q = pick(SVA)();
    return mcq(`gen:sva:${q.p}`, 'structure', 'Subject-verb agreement', q.p, q.c, q.w, q.why + ' (Rumus 2.2)');
  }

  /* ---------- 7. Konjungsi vs preposisi ---------- */
  const CONTRAST = [
    { np: 'the heavy rain', cl: 'it rained heavily', res: 'the inspection continued as planned' },
    { np: 'the high price', cl: 'the price was high', res: 'the company signed the contract' },
    { np: 'his lack of experience', cl: 'he had little experience', res: 'he won the tender' },
    { np: 'the strict deadline', cl: 'the deadline was strict', res: 'the team finished the report on time' }
  ];
  const CAUSE = [
    { np: 'the late shipment', cl: 'the shipment arrived late', res: 'the buyer claimed compensation' },
    { np: 'the storm', cl: 'a storm hit the port', res: 'all loading activities were suspended' },
    { np: 'the new regulation', cl: 'a new regulation was issued', res: 'the company revised its contracts' },
    { np: 'the price increase', cl: 'prices increased', res: 'sales dropped sharply' }
  ];
  function genConnector() {
    const kind = pick(['cNP', 'cCL', 'kNP', 'kCL']);
    if (kind === 'cNP') {
      const x = pick(CONTRAST);
      return mcq(`gen:cn:${kind}:${x.np}`, 'structure', 'Konjungsi vs preposisi',
        `____ ${x.np}, ${x.res}.`, 'Despite', ['Although', 'Even though', 'Because'],
        'Setelah titik kosong hanya ada frasa benda (tanpa kata kerja) dan maknanya bertentangan → <b>Despite</b>. (Rumus 2.5)');
    }
    if (kind === 'cCL') {
      const x = pick(CONTRAST);
      return mcq(`gen:cn:${kind}:${x.cl}`, 'structure', 'Konjungsi vs preposisi',
        `____ ${x.cl}, ${x.res}.`, 'Although', ['Despite', 'In spite of', 'Because of'],
        'Setelah titik kosong ada klausa (S + V) dan maknanya bertentangan → <b>Although</b>. (Rumus 2.5)');
    }
    if (kind === 'kNP') {
      const x = pick(CAUSE);
      return mcq(`gen:cn:${kind}:${x.np}`, 'structure', 'Konjungsi vs preposisi',
        `____ ${x.np}, ${x.res}.`, 'Because of', ['Because', 'Although', 'Even though'],
        'Setelah titik kosong hanya ada frasa benda dan maknanya sebab → <b>Because of</b>. (Rumus 2.5)');
    }
    const x = pick(CAUSE);
    return mcq(`gen:cn:${kind}:${x.cl}`, 'structure', 'Konjungsi vs preposisi',
      `____ ${x.cl}, ${x.res}.`, 'Because', ['Because of', 'Despite', 'Due to'],
      'Setelah titik kosong ada klausa (S + V) dan maknanya sebab → <b>Because</b>. (Rumus 2.5)');
  }

  /* ---------- 8. Perbandingan ---------- */
  const CMP = [
    { n: 'route', c: 'shorter', w: ['more shorter', 'shortest', 'more short'] },
    { n: 'method', c: 'more efficient', w: ['efficienter', 'most efficient', 'more efficienter'] },
    { n: 'contract', c: 'more detailed', w: ['detaileder', 'most detailed', 'more detaileder'] },
    { n: 'office', c: 'larger', w: ['more larger', 'largest', 'more large'] },
    { n: 'system', c: 'more reliable', w: ['reliabler', 'most reliable', 'more reliabler'] },
    { n: 'machine', c: 'faster', w: ['more faster', 'fastest', 'more fast'] },
    { n: 'proposal', c: 'cheaper', w: ['more cheaper', 'cheapest', 'more cheap'] },
    { n: 'solution', c: 'better', w: ['more better', 'best', 'gooder'] }
  ];
  const SUP = [
    { c: 'largest', w: ['most large', 'larger', 'more large'] },
    { c: 'most expensive', w: ['expensivest', 'more expensive', 'most expensivest'] },
    { c: 'most complex', w: ['complexest', 'more complex', 'most complexest'] },
    { c: 'biggest', w: ['most big', 'bigger', 'more big'] }
  ];
  function genComparison() {
    if (R() < 0.6) {
      const x = pick(CMP);
      return mcq(`gen:cmp:${x.n}`, 'structure', 'Perbandingan',
        `The new ${x.n} is ____ than the old one.`, x.c, x.w,
        'Ada <b>than</b> → bentuk comparative: adj-er (kata pendek) atau more + adj (kata panjang), tidak boleh ganda. (Rumus 2.10)');
    }
    const x = pick(SUP);
    return mcq(`gen:sup:${x.c}`, 'structure', 'Perbandingan',
      'This is the ____ project the company has ever handled.', x.c, x.w,
      'Ada <b>the … ever</b> → superlative: the + adj-est / the most + adj. (Rumus 2.10)');
  }

  /* ---------- 9. Pasif ---------- */
  const PSV = [
    { d: 'contract', v3: 'signed', ing: 'signing', ag: 'the notary' },
    { d: 'report', v3: 'reviewed', ing: 'reviewing', ag: 'the auditor' },
    { d: 'budget', v3: 'approved', ing: 'approving', ag: 'the board' },
    { d: 'vessel', v3: 'inspected', ing: 'inspecting', ag: 'the surveyor' },
    { d: 'agreement', v3: 'drafted', ing: 'drafting', ag: 'the legal team' }
  ];
  function genPassive() {
    const x = pick(PSV), k = pick(['past', 'cont', 'perf']);
    if (k === 'past') {
      return mcq(`gen:psv:${k}:${x.d}`, 'structure', 'Kalimat pasif',
        `The ${x.d} ____ by ${x.ag} yesterday.`, 'was ' + x.v3, [x.v3, 'was ' + x.ing, 'has ' + x.v3],
        'Subjek dikenai tindakan + <b>yesterday</b> → pasif simple past: <b>was/were + V3</b>. (Bagian 1)');
    }
    if (k === 'cont') {
      return mcq(`gen:psv:${k}:${x.d}`, 'structure', 'Kalimat pasif',
        `The ${x.d} ____ by ${x.ag} right now.`, 'is being ' + x.v3, ['is ' + x.ing, 'being ' + x.v3, 'has ' + x.v3],
        'Sedang dikerjakan saat ini + pasif → <b>am/is/are + being + V3</b>. (Bagian 1)');
    }
    return mcq(`gen:psv:${k}:${x.d}`, 'structure', 'Kalimat pasif',
      `The ${x.d} has already ____ by ${x.ag}.`, 'been ' + x.v3, [x.v3, 'being ' + x.v3, 'be ' + x.v3],
      'Present perfect pasif: <b>has/have + been + V3</b>. (Bagian 1)');
  }

  /* ---------- 10. Subjunctive ---------- */
  const SJV = ['recommended', 'insisted', 'required', 'suggested', 'demanded', 'proposed'];
  const SJP = ['the director', 'the contractor', 'each employee', 'the buyer'];
  const SJA = [
    { b: 'submit', s: 'submits', ing: 'submitting', o: 'the report before Friday' },
    { b: 'sign', s: 'signs', ing: 'signing', o: 'the agreement immediately' },
    { b: 'attend', s: 'attends', ing: 'attending', o: 'the safety training' },
    { b: 'pay', s: 'pays', ing: 'paying', o: 'the deposit in advance' }
  ];
  const SJADJ = ['essential', 'important', 'necessary', 'vital', 'imperative'];
  function genSubjunctive() {
    const p = pick(SJP), a = pick(SJA);
    if (R() < 0.5) {
      const v = pick(SJV);
      return mcq(`gen:sj:${v}:${p}:${a.b}`, 'structure', 'Subjunctive',
        `The board ${v} that ${p} ____ ${a.o}.`, a.b, [a.s, 'to ' + a.b, a.ing],
        `Kata kerja usulan (<b>${v}</b>) + that + S + <b>V1 tanpa -s</b>. (Rumus 2.7)`);
    }
    const adj = pick(SJADJ);
    return mcq(`gen:sj:${adj}:${p}:${a.b}`, 'structure', 'Subjunctive',
      `It is ${adj} that ${p} ____ ${a.o}.`, a.b, [a.s, 'to ' + a.b, a.ing],
      `<b>It is ${adj} that</b> + S + <b>V1 tanpa -s</b>. (Rumus 2.7)`);
  }

  /* ---------- 11. Relative pronoun ---------- */
  const REL = [
    { p: 'The lawyer ____ drafted the agreement is my colleague.', c: 'who', w: ['which', 'whom', 'whose'], why: 'Orang sebagai subjek klausa → <b>who</b>.' },
    { p: 'The engineer ____ inspected the platform has resigned.', c: 'who', w: ['which', 'whom', 'whose'], why: 'Orang sebagai subjek klausa → <b>who</b>.' },
    { p: 'The officer ____ handled our case was very helpful.', c: 'who', w: ['which', 'whom', 'whose'], why: 'Orang sebagai subjek klausa → <b>who</b>.' },
    { p: 'The company ____ license expired was fined.', c: 'whose', w: ['who', 'which', 'whom'], why: 'Kepemilikan (license milik company) → <b>whose + kata benda</b>.' },
    { p: 'The employee ____ laptop was stolen reported it to security.', c: 'whose', w: ['who', 'which', 'whom'], why: 'Kepemilikan → <b>whose + kata benda</b>.' },
    { p: 'The client ____ contract we reviewed called this morning.', c: 'whose', w: ['who', 'which', 'whom'], why: 'Kepemilikan → <b>whose + kata benda</b>.' },
    { p: 'The contract, ____ was signed in 2020, expires next year.', c: 'which', w: ['that', 'who', 'what'], why: 'Benda, setelah koma → <b>which</b> (that tidak boleh setelah koma).' },
    { p: 'The new terminal, ____ cost two million dollars, opened in May.', c: 'which', w: ['that', 'who', 'what'], why: 'Benda, setelah koma → <b>which</b>.' },
    { p: 'This regulation, ____ took effect last year, applies to all exporters.', c: 'which', w: ['that', 'who', 'what'], why: 'Benda, setelah koma → <b>which</b>.' },
    { p: 'The candidate ____ we interviewed yesterday has accepted the offer.', c: 'whom', w: ['which', 'whose', 'what'], why: 'Orang sebagai objek (we interviewed him) → <b>whom</b>.' },
    { p: 'The witness ____ the judge questioned was nervous.', c: 'whom', w: ['which', 'whose', 'what'], why: 'Orang sebagai objek (the judge questioned him) → <b>whom</b>.' }
  ];
  function genRelative() {
    const q = pick(REL);
    return mcq(`gen:rel:${q.p}`, 'structure', 'Relative clause', q.p, q.c, q.w, q.why + ' (Rumus 2.3)');
  }

  const STRUCTURE_GENS = [genGerInf, genPresentPerfect, genPastPerfect, genFuturePerfect, genConditional,
    genSVA, genConnector, genComparison, genPassive, genSubjunctive, genRelative];

  function generateStructure() {
    return pick(STRUCTURE_GENS)();
  }

  /* ---------- Written Expression: mutasi kalimat ---------- */
  // base.text memuat 4 bagian dalam [kurung siku] dalam bentuk benar.
  // base.errors = [{p, w, why}] : bagian p diganti w (salah).
  function parseSegments(text) {
    const parts = [];
    const re = /\[([^\]]+)\]/g;
    let last = 0, m;
    while ((m = re.exec(text)) !== null) {
      parts.push({ t: text.slice(last, m.index) });
      parts.push({ u: m[1] });
      last = re.lastIndex;
    }
    parts.push({ t: text.slice(last) });
    return parts;
  }

  function generateWritten(base, errorIndex) {
    const e = errorIndex == null ? pick(base.errors) : base.errors[errorIndex];
    const segs = parseSegments(base.text);
    let k = -1;
    const out = segs.map((s) => {
      if (s.u === undefined) return s;
      k++;
      return k === e.p ? { u: e.w, fix: s.u } : { u: s.u };
    });
    return {
      id: `we:${base.id}:${e.p}`,
      baseId: base.id,
      section: 'written',
      topic: base.topic || 'Written Expression',
      segments: out,
      answer: e.p,
      fix: segs.filter((s) => s.u !== undefined)[e.p].u,
      wrong: e.w,
      explain: e.why
    };
  }

  /* ---------- Kosakata & idiom ---------- */
  function clustersOf(v) {
    return v.cl ? v.cl.split('|') : [v.w];
  }
  function compatible(a, b) {
    if (a.w === b.w) return false;
    const ca = clustersOf(a), cb = clustersOf(b);
    if (ca.some((c) => cb.includes(c))) return false;
    if (a.syn.some((s) => b.syn.includes(s))) return false;
    if (a.syn.includes(b.w) || b.syn.includes(a.w)) return false;
    return true;
  }
  function pickDistractors(target, list, n) {
    const out = [];
    // Utamakan pengecoh dengan kelas kata yang sama (seperti soal TOEFL asli).
    const pool = shuffle(list);
    const ordered = target.pos
      ? pool.filter((c) => c.pos === target.pos).concat(pool.filter((c) => c.pos !== target.pos))
      : pool;
    for (const c of ordered) {
      if (out.length >= n) break;
      if (!compatible(target, c)) continue;
      if (out.some((o) => !compatible(o, c))) continue;
      out.push(c);
    }
    return out;
  }

  function normVocab(raw) {
    return raw.map((r) => ({ w: r[0], pos: r[1], arti: r[2], syn: r[3].split(',').map((s) => s.trim()), cl: r[4] || '' }));
  }

  function generateVocab(vocabRaw) {
    const list = normVocab(vocabRaw);
    const t = pick(list);
    const ds = pickDistractors(t, list, 3);
    const type = pick(['syn', 'syn', 'rev', 'arti']);
    if (type === 'syn') {
      const correct = pick(t.syn);
      return mcq(`gen:voc:syn:${t.w}:${correct}`, 'vocab', 'Sinonim',
        `Kata <b>${t.w}</b> (${t.pos}) paling dekat maknanya dengan…`, correct, ds.map((d) => pick(d.syn)),
        `<b>${t.w}</b> = ${t.arti}. Sinonim: ${t.syn.join(', ')}.`);
    }
    if (type === 'rev') {
      const s = pick(t.syn);
      return mcq(`gen:voc:rev:${t.w}:${s}`, 'vocab', 'Sinonim',
        `Kata mana yang paling dekat maknanya dengan <b>${s}</b>?`, t.w, ds.map((d) => d.w),
        `<b>${t.w}</b> = ${t.arti}; sinonimnya: ${t.syn.join(', ')}.`);
    }
    return mcq(`gen:voc:arti:${t.w}`, 'vocab', 'Arti kata',
      `Arti kata <b>${t.w}</b> (${t.pos}) adalah…`, t.arti, ds.map((d) => d.arti),
      `<b>${t.w}</b> = ${t.arti}. Sinonim TOEFL: ${t.syn.join(', ')}.`);
  }

  function generateIdiom(idiomsRaw) {
    const list = idiomsRaw.map((r) => ({ w: r[0], arti: r[1], syn: [r[1]], cl: r[2] || '' }));
    const t = pick(list);
    const ds = pickDistractors(t, list, 3);
    return mcq(`gen:idm:${t.w}`, 'vocab', 'Idiom (Listening)',
      `Dalam percakapan, ungkapan <b>"${t.w}"</b> berarti…`, t.arti, ds.map((d) => d.arti),
      `<b>${t.w}</b> = ${t.arti}.`);
  }

  // Ulangi pembuatan soal sampai 4 opsinya unik (pengaman tambahan).
  function uniqueOptions(fn) {
    return function () {
      let q;
      for (let i = 0; i < 20; i++) {
        q = fn.apply(null, arguments);
        const set = new Set(q.options.map((o) => String(o).trim().toLowerCase()));
        if (set.size === q.options.length && q.options.length === 4) return q;
      }
      return q;
    };
  }

  const api = {
    generateStructure: uniqueOptions(generateStructure),
    generateWritten,
    generateVocab: uniqueOptions(generateVocab),
    generateIdiom: uniqueOptions(generateIdiom),
    parseSegments,
    STRUCTURE_GENS, shuffle, sample, pick, cap
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TOEFLGen = api;
})(typeof window !== 'undefined' ? window : globalThis);
