const Database = require('better-sqlite3');
const db = new Database('./db/report.db', { readonly: true });

const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();

for (const { name } of tables) {
  const cols  = db.prepare(`PRAGMA table_info("${name}")`).all();
  const count = db.prepare(`SELECT COUNT(*) as n FROM "${name}"`).get().n;
  console.log(`\n── ${name} [${count} rows] ──`);
  console.log('  Columns:', cols.map(c => c.name).join(', '));

  // For every TEXT column that looks like a date, show min/max
  for (const c of cols) {
    if (/date|time|created|updated/i.test(c.name)) {
      const r = db.prepare(`SELECT MIN("${c.name}") as mn, MAX("${c.name}") as mx FROM "${name}"`).get();
      console.log(`  Date range [${c.name}]: ${r.mn} → ${r.mx}`);
    }
    if (/status|state|type|result/i.test(c.name)) {
      const vals = db.prepare(`SELECT DISTINCT "${c.name}" as v FROM "${name}" LIMIT 10`).all().map(r => r.v);
      console.log(`  Distinct [${c.name}]: ${vals.join(', ')}`);
    }
  }

  // Sample row
  const sample = db.prepare(`SELECT * FROM "${name}" LIMIT 1`).get();
  if (sample) console.log('  Sample:', JSON.stringify(sample));
}

db.close();
