const { execSync, spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const nodeBin = 'C:\\Users\\User\\AppData\\Local\\Programs\\DeepSeek Harness\\resources\\runtime\\primary-runtime\\dependencies\\node\\bin';

// Try to find pnpm.cmd or pnpm.ps1 in node_modules/.bin
const projectBin = 'D:\\User\\Desktop\\wishlist ux\\node_modules\\.bin';
try {
  const files = fs.readdirSync(projectBin);
  const pnpmFiles = files.filter(f => f.startsWith('pnpm'));
  console.log('Files starting with pnpm in .bin:', pnpmFiles);
} catch(e) {
  console.log('Cannot read .bin:', e.message);
}

// Check if pnpm is available via PATH
const result = spawnSync('pnpm', ['--version'], { encoding: 'utf8', timeout: 5000 });
if (result.status === 0) {
  console.log('pnpm found via PATH:', result.stdout.trim());
} else {
  console.log('pnpm not found via PATH, exit code:', result.status);
  console.log('stderr:', result.stderr);
}

// Try npm to install/link pnpm
console.log('\nNode version:', process.version);
console.log('Node path:', process.execPath);
