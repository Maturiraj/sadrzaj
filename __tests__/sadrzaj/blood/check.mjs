import { check, print } from './check-port.mjs';
await check('practice.blood', 'atomic_practice', ref => {
  const cases = ref.atomicPractice.questions.map(q => ({
    code: print(`option_ids(${q.options.length})`),
    expected: q.options.map(o => o.id).join(','),
  }));
  for (const n of [0,1,2,3,5,10,20]) {
    cases.push({code: print(`option_ids(${n})`),
      expected: Array.from({length:n}, (_,i) => 'o'+(i+1)).join(',')});
  }
  return cases;
});
