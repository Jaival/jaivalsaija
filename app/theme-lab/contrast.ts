// Theme-lab only. Prints every palette's contrast pairs; exits 1 on a fail.
/* eslint-disable no-console -- a CLI report */
// Run: bun app/theme-lab/contrast.ts
import { checks, contrast, palettes } from './palettes';

let failed = 0;
for (const p of palettes) {
  const rows = checks(p).map(([label, a, b, need]) => {
    const ratio = contrast(a, b);
    if (ratio < need) {
      failed++;
    }
    return `${ratio < need ? 'FAIL' : ' ok '} ${ratio.toFixed(2).padStart(5)} (>=${need}) ${label}`;
  });
  console.log(`\n${p.id} ${p.name} (${p.mode}${p.isNew ? ', new' : ''})`);
  console.log(rows.join('\n'));
}
console.log(`\n${failed} failing pair(s)`);
process.exit(failed ? 1 : 0);
