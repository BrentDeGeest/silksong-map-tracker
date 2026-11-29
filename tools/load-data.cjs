// Loads the app's data files in Node without a browser. Usage: const { AREAS, G, IT, GATES, NV, NE, WISH } = require('./load-data.cjs');
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const dir = path.resolve(__dirname, '../www/data');
const code = ['areas', 'groups', 'items', 'wishes', 'routes', 'gates'].map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n;\n')
  + '\n;globalThis.__d={AREAS,TRACKED,ROUTE,LM,G,IT,WISH,NV,NE,GATES};';
const ctx = vm.createContext({}); vm.runInContext(code, ctx);
module.exports = ctx.__d;
