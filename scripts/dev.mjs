// npm run dev also works on a fresh clone. Bootstrap only when dependencies are missing.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const {dependencies, devDependencies} = JSON.parse(readFileSync('package.json', 'utf8'));
const packages = Object.keys({...dependencies, ...devDependencies});
if (packages.some(name => !existsSync('node_modules/' + name + '/package.json'))) {
  console.log('正在按 package-lock.json 安装依赖…');
  execFileSync(process.execPath, [process.env.npm_execpath, 'ci', '--include=dev', '--no-audit', '--no-fund'],
    {stdio:'inherit', windowsHide:true});
}
await import('./assets.mjs');
