const fs   = require('fs');
const os   = require('os');
const path = require('path');
const { execSync } = require('child_process');

const html   = fs.readFileSync('./index.html', 'utf8');
const blocks = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];

const b   = blocks[1];
let src   = b[2];

// Remove all template literal strings that contain HTML/CSS (they confuse --check with var(--)
// Replace backtick template literals with empty strings for syntax checking only
src = src.replace(/`[^`]*`/gs, '""');

src = src
  .replace('const CONFIG = {',
    'const AGENT_CONFIG={agent1Name:"",agent2Name:"",agent3Name:"",agentName:""};\nconst CONFIG = {')
  .replace(/document\.getElementById\([^)]+\)\.\w[\w.]+\s*=[^;]+;/g, ';');

const tmp = path.join(os.tmpdir(), 'check_index_html.js');
fs.writeFileSync(tmp, src, 'utf8');

try {
  execSync(`node --check "${tmp}"`, { stdio: 'pipe' });
  console.log('✔ JavaScript syntax OK (template literals stripped for check)');
} catch(e) {
  const stderr = e.stderr?.toString() || e.message;
  console.error('✗ Syntax error:\n', stderr);
  process.exit(1);
}
