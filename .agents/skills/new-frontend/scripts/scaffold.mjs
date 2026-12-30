#!/usr/bin/env node
/**
 * Scaffold a new frontend project from Personal/frontend-boilerplate.
 *
 * Usage (from anywhere):
 *   node .agents/skills/new-frontend/scripts/scaffold.mjs <target-dir> [--name <package-name>] [--framework react|vue|both] [--force]
 *
 * Contract:
 * - Copies the template without node_modules, dist, coverage, .git, or screenshots.
 * - Sets package.json name, package-lock.json name, and index.html <title>.
 * - `--framework react|vue` prunes the other framework's source, tests, deps, and config.
 *   `vue` promotes vue.html to index.html so the Vue app is served at `/`.
 * - Refuses to write into a non-empty target unless --force is given.
 * - Never initializes git or edits the workspace registry; the skill body covers that.
 */
import {
  cpSync,
  existsSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = resolve(SCRIPT_DIR, '../../../..');
const TEMPLATE = join(WORKSPACE_ROOT, 'frontend-boilerplate');
const EXCLUDED = new Set([
  'node_modules',
  'dist',
  'coverage',
  '.git',
  '.vite',
  '.env',
  '.DS_Store',
  'storybook-static',
  'playwright-report',
  'test-results',
]);

function usage() {
  console.log(
    'Usage: node .agents/skills/new-frontend/scripts/scaffold.mjs <target-dir> [--name <package-name>] [--framework react|vue|both] [--force]',
  );
}

function fail(message) {
  console.error(`scaffold: ${message}`);
  process.exit(1);
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  usage();
  process.exit(args.length === 0 ? 1 : 0);
}

let targetArg;
let packageName;
let framework = 'both';
let force = false;

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (arg === '--name') {
    packageName = args[index + 1];
    index += 1;
    if (!packageName) fail('--name requires a value.');
  } else if (arg === '--framework') {
    framework = args[index + 1];
    index += 1;
    if (!['react', 'vue', 'both'].includes(framework)) {
      fail('--framework must be "react", "vue", or "both".');
    }
  } else if (arg === '--force') {
    force = true;
  } else if (arg.startsWith('-')) {
    fail(`unknown option "${arg}".`);
  } else if (!targetArg) {
    targetArg = arg;
  } else {
    fail(`unexpected argument "${arg}".`);
  }
}

if (!targetArg) fail('missing <target-dir>.');
if (!existsSync(join(TEMPLATE, 'package.json'))) {
  fail(`template not found at ${TEMPLATE}; expected the Personal workspace with frontend-boilerplate/.`);
}

const target = resolve(process.cwd(), targetArg);
const templateRelToTarget = relative(target, TEMPLATE);
if (
  target === TEMPLATE ||
  target === WORKSPACE_ROOT ||
  (templateRelToTarget && !templateRelToTarget.startsWith('..') && templateRelToTarget !== '')
) {
  fail('refusing to scaffold into the template, the workspace root, or a parent of the template.');
}

const fallbackName = basename(target)
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');
packageName = packageName ?? fallbackName;
if (!/^[a-z0-9][a-z0-9._-]*$/.test(packageName)) {
  fail(`invalid package name "${packageName}". Use lowercase letters, digits, ".", "_", or "-".`);
}

if (existsSync(target)) {
  if (!statSync(target).isDirectory()) fail(`target exists and is not a directory: ${target}`);
  const entries = readdirSync(target).filter((entry) => entry !== '.DS_Store');
  if (entries.length > 0 && !force) {
    fail(`target directory is not empty: ${target}. Use --force to overwrite matching files.`);
  }
}

cpSync(TEMPLATE, target, {
  recursive: true,
  filter: (source) => {
    const name = basename(source);
    if (EXCLUDED.has(name) || name.endsWith('.db') || name.endsWith('.db-journal')) return false;
    if (name.startsWith('.screenshot-')) return false;
    return true;
  },
});

function remove(relPath) {
  rmSync(join(target, relPath), { recursive: true, force: true });
}

function editFile(relPath, transform) {
  const file = join(target, relPath);
  if (!existsSync(file)) return;
  writeFileSync(file, transform(readFileSync(file, 'utf8')));
}

function rewriteJson(file, mutate) {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  mutate(data);
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}

function removeDeps(pkg, keys) {
  for (const key of keys) delete pkg.dependencies[key];
}

function removeDevDeps(pkg, keys) {
  for (const key of keys) delete pkg.devDependencies[key];
}

function pruneFramework() {
  if (framework === 'react') {
    for (const relPath of [
      'vue.html',
      'tsconfig.vue.json',
      'src/vue',
      'tests/vue',
      'src/vue-shims.d.ts',
      'tests/vue-shims.d.test.ts',
    ]) {
      remove(relPath);
    }
    rewriteJson(join(target, 'package.json'), (pkg) => {
      removeDeps(pkg, ['vue', 'vue-router', 'pinia', '@tanstack/vue-query', '@lucide/vue']);
      removeDevDeps(pkg, [
        '@vitejs/plugin-vue',
        'vue-tsc',
        '@vue/test-utils',
        'vue-eslint-parser',
        'eslint-plugin-vue',
        'eslint-plugin-vuejs-accessibility',
      ]);
      delete pkg.scripts['dev:vue'];
      pkg.scripts.typecheck = pkg.scripts.typecheck.replace(
        ' && vue-tsc --noEmit -p tsconfig.vue.json',
        '',
      );
    });
    editFile('vite.config.ts', (source) =>
      source
        .replace("import vue from '@vitejs/plugin-vue';\n", '')
        .replace('plugins: [react(), vue(), tailwindcss()]', 'plugins: [react(), tailwindcss()]')
        .replace("        vue: fileURLToPath(new URL('./vue.html', import.meta.url)),\n", ''),
    );
    editFile('eslint.config.js', (source) =>
      source
        .replace("import vue from 'eslint-plugin-vue';\n", '')
        .replace("import vueA11y from 'eslint-plugin-vuejs-accessibility';\n", '')
        .replace("  ...vue.configs['flat/recommended'],\n", '')
        .replace("        extraFileExtensions: ['.vue'],\n", '')
        .replace(
          /\n {2}\{\n {4}files: \['src\/vue\/\*\*\/\*\.vue', 'src\/vue\/\*\*\/\*\.ts'\],[\s\S]*?\n {2}\},/,
          '',
        )
        .replace(", 'src/vue-shims.d.ts'", ''),
    );
    editFile('src/test/setup.ts', (source) =>
      source
        .replace("import { enableAutoUnmount } from '@vue/test-utils';\n", '')
        .replace('  enableAutoUnmount(afterEach);\n\n', ''),
    );
    editFile('e2e/app.spec.ts', (source) => {
      const marker = "test.describe('Vue app', () => {";
      const index = source.indexOf(marker);
      return index > 0 ? `${source.slice(0, index).trimEnd()}\n` : source;
    });
    remove('package-lock.json');
  }

  if (framework === 'vue') {
    for (const relPath of [
      'src/App.tsx',
      'src/main.tsx',
      'src/components',
      'src/providers',
      'src/showcase',
      'src/hooks',
      'src/pages',
      'src/routes.tsx',
      'src/stores',
      'src/lib/reactQueryClient.ts',
      'tests/lib/reactQueryClient.test.ts',
      'tests/App.test.ts',
      'tests/main.test.ts',
      'tests/routes.test.tsx',
      'tests/pages',
      'tests/components',
      'tests/showcase',
      'tests/hooks',
      'tests/providers',
      'tests/stores',
      '.storybook',
      'stories',
    ]) {
      remove(relPath);
    }
    // Promote the Vue entry to index.html so the app serves at `/`.
    renameSync(join(target, 'vue.html'), join(target, 'index.html'));
    rewriteJson(join(target, 'package.json'), (pkg) => {
      removeDeps(
        pkg,
        [
          'react',
          'react-dom',
          'react-router-dom',
          'zustand',
          '@tanstack/react-query',
          'lucide-react',
          ...Object.keys(pkg.dependencies).filter((key) => key.startsWith('@radix-ui/')),
        ],
      );
      removeDevDeps(pkg, [
        '@types/react',
        '@types/react-dom',
        '@testing-library/jest-dom',
        '@testing-library/react',
        '@testing-library/user-event',
        '@vitejs/plugin-react',
        'eslint-plugin-jsx-a11y',
        'eslint-plugin-react-hooks',
        'eslint-plugin-react-refresh',
        'storybook',
        '@storybook/react-vite',
        'lucide-react',
      ]);
      delete pkg.scripts['dev:react'];
      delete pkg.scripts.storybook;
      delete pkg.scripts['build:storybook'];
      pkg.scripts.typecheck = pkg.scripts.typecheck.replace('tsc --noEmit && ', '');
    });
    editFile('vite.config.ts', (source) =>
      source
        .replace("import react from '@vitejs/plugin-react';\n", '')
        .replace('plugins: [react(), vue(), tailwindcss()]', 'plugins: [vue(), tailwindcss()]')
        .replace(
          / {2}build: \{\n {4}rollupOptions: \{\n {6}input: \{[\s\S]*?\n {6}\},\n {4}\},\n {2}\},\n/,
          '',
        ),
    );
    editFile('eslint.config.js', (source) =>
      source
        .replace("import jsxA11y from 'eslint-plugin-jsx-a11y';\n", '')
        .replace("import reactHooks from 'eslint-plugin-react-hooks';\n", '')
        .replace("import reactRefresh from 'eslint-plugin-react-refresh';\n", '')
        .replace(
          /\n {2}\{\n {4}files: \['src\/\*\*\/\*\.\{ts,tsx\}', 'tests\/\*\*\/\*\.ts'\],[\s\S]*?\n {2}\},/,
          '',
        ),
    );
    editFile('src/test/setup.ts', (source) =>
      source
        .replace("import '@testing-library/jest-dom/vitest';\n", '')
        .replace("import { cleanup } from '@testing-library/react';\n", '')
        .replace('    cleanup();\n', ''),
    );
    for (const tsconfig of ['tsconfig.server.json', 'tsconfig.vue.json']) {
      editFile(tsconfig, (source) =>
        source.replace(', "@testing-library/jest-dom"', '').replace('"@testing-library/jest-dom", ', ''),
      );
    }
    editFile(
      'tests/test/axe.test.ts',
      () => `import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '@/test/axe';

const Accessible = defineComponent({
  render: () => h('main', [h('h1', 'Accessible page')]),
});

const BrokenImage = defineComponent({
  render: () => h('img', { src: '/x.png' }),
});

describe('expectNoAxeViolations', () => {
  it('passes for an accessible fixture', async () => {
    const wrapper = mount(Accessible);
    await expectNoAxeViolations(wrapper.element as Element);
  });

  it('fails for a fixture with an axe violation', async () => {
    const wrapper = mount(BrokenImage);
    await expect(expectNoAxeViolations(wrapper.element as Element)).rejects.toThrow();
  });
});
`,
    );
    editFile('e2e/app.spec.ts', (source) => {
      const reactMarker = "test.describe('React app', () => {";
      const vueMarker = "test.describe('Vue app', () => {";
      const reactIndex = source.indexOf(reactMarker);
      const vueIndex = source.indexOf(vueMarker);
      let output =
        reactIndex >= 0 && vueIndex > reactIndex ? source.slice(vueIndex) : source;
      output = output
        .replaceAll("'/vue.html#/missing-route'", "'/#/missing-route'")
        .replaceAll("'/vue.html'", "'/'")
        .replace('/\\/vue\\.html#\\/$/', '/\\/#\\/$/');
      return output;
    });
    remove('package-lock.json');
  }
}

pruneFramework();

if (existsSync(join(target, 'package.json'))) {
  rewriteJson(join(target, 'package.json'), (pkg) => {
    pkg.name = packageName;
  });
}
if (existsSync(join(target, 'package-lock.json'))) {
  rewriteJson(join(target, 'package-lock.json'), (lock) => {
    lock.name = packageName;
    if (lock.packages && lock.packages['']) lock.packages[''].name = packageName;
  });
}

const title = packageName
  .split(/[._-]+/)
  .filter(Boolean)
  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  .join(' ');
for (const htmlFile of ['index.html', 'vue.html']) {
  const htmlPath = join(target, htmlFile);
  if (!existsSync(htmlPath)) continue;
  const html = readFileSync(htmlPath, 'utf8').replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
  writeFileSync(htmlPath, html);
}

console.log(
  `Created ${target} from the frontend boilerplate (package: ${packageName}, framework: ${framework}).`,
);
console.log('');
console.log('Next steps:');
console.log(`  cd ${JSON.stringify(target)}`);
console.log('  cp .env.example .env');
console.log('  npm install');
console.log('  npm run db:deploy');
console.log('  npm run check');
console.log('');
console.log('Then read README.md, retune src/styles/theme.css, and replace the showcase with your product UI.');
console.log(
  'If this is a standalone git project inside Personal/, register it in personal.code-workspace and the root .gitignore.',
);
