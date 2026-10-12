import { performance } from 'node:perf_hooks';
import { formatTicket as agy } from './agy-cli/formatTicket.js';
import { formatTicket as manual } from './manual/formatTicket.js';
import { formatTicket as kilo } from './kilo-code/formatTicket.js';

const ITERATIONS = 1_000_000;
const eventName = 'Concierto';
const date = '2026-12-25';

function run(fn, name) {
  const start = performance.now();
  for (let i = 0; i < ITERATIONS; i++) fn(eventName, date);
  const end = performance.now();
  const total = (end - start).toFixed(2);
  const perOp = ((end - start) / ITERATIONS * 1000).toFixed(4);
  console.log(`${name}: ${total} ms total, ${perOp} µs/op`);
  return end - start;
}

console.log(`Iteraciones: ${ITERATIONS.toLocaleString()}\n`);
const tAgy = run(agy, 'agy-cli  ');
const tManual = run(manual, 'manual  ');
const tKilo = run(kilo, 'kilo-code');

console.log('\nComparación (faster = mayor):');
console.log(`  agy-cli vs manual:   ${(tManual / tAgy).toFixed(2)}x`);
console.log(`  agy-cli vs kilo-code: ${(tKilo / tAgy).toFixed(2)}x`);
console.log(`  manual vs kilo-code: ${(tKilo / tManual).toFixed(2)}x`);