import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_DIR = path.join(__dirname, 'src', 'engine');

const FILES = [
  'places-world.js',
  'birthplaces.js',
  'iztro-engine.js',
  'lunar.js',
  'astro.js',
  'bazhai.js',
  'meihua.js',
];

/** Load all browser IIFE bundles into an isolated, browser-like context. */
export function createContext() {
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    document: { documentElement: { lang: 'en' } },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  for (const file of FILES) {
    const code = fs.readFileSync(path.join(ENGINE_DIR, file), 'utf8');
    vm.runInContext(code, sandbox, { filename: file });
  }
  return sandbox;
}

const ctx = createContext();

/** Generate a complete Four Pillars & Zi Wei Dou Shu chart. */
export function generateChart(input) {
  return ctx.AeonAstro.generateChart(input);
}

export const AeonAstro = ctx.AeonAstro;
export const AeonLunar = ctx.AeonLunar;
export const AeonBazhai = ctx.AeonBazhai;
export const AeonMeihua = ctx.AeonMeihua;
export const AeonPlaces = ctx.AeonPlaces;
export const AeonBirthplaces = ctx.AeonBirthplaces;

export default { generateChart, createContext, AeonAstro, AeonLunar, AeonBazhai, AeonMeihua, AeonPlaces, AeonBirthplaces };
