export const categories = { ADP: 'AdP', PATISSERIE: 'Pâtisserie', CUISINE: 'Cuisine', DESSERT: 'Dessert' };
export const key = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const format = n => new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 3}).format(n);
export function positive(s) {
  const t = String(s).trim().replace(',', '.');
  if (!/^\+?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(t)) return null;
  const n = Number(t); return Number.isFinite(n) && n > 0 ? n : null;
}
export function factor(s) { const n = positive(s); return n >= .01 && n <= 100 ? n : null; }
export function webUrl(s) {
  s = s.trim(); if (!s) return '';
  if (s.length > 4096 || /[\s\u0000-\u001f\u007f]/u.test(s)) throw Error('Lien web invalide.');
  const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : `https://${s}`);
  if (!['http:', 'https:'].includes(u.protocol) || !u.hostname || u.username || u.password) throw Error('Lien web invalide.');
  return u.href;
}
export function scaleStep(text, f) {
  return text.replace(/(?<![\d.,])(\d+(?:[.,]\d+)?)\s*(kg|mg|g|ml|cl|dl|l|grammes?|kilogrammes?|millilitres?|centilitres?|d[eé]cilitres?|litres?)\b/gi,
    (_, n, unit) => `${format(Number(n.replace(',', '.')) * f)} ${unit}`);
}
function string(v, label, optional = false) {
  if (v === undefined && optional) return '';
  if (typeof v !== 'string' || v.length > 50000) throw Error(`${label} : texte invalide ou trop long.`);
  return v;
}
function id(v) { if (!Number.isSafeInteger(v) || v < 1) throw Error('Identifiant invalide ou trop grand.'); return v; }
export function validate(recipes) {
  if (!Array.isArray(recipes) || recipes.length > 2000) throw Error('Maximum : 2 000 recettes.');
  const ids = new Set(recipes.map(r => id(r.id)));
  if (ids.size !== recipes.length) throw Error('Identifiants en double.');
  return recipes.map((r, index) => {
    try {
      const title = string(r.title, 'Titre'); if (!title.trim()) throw Error('Titre obligatoire.');
      if (!Object.hasOwn(categories, r.category)) throw Error('Catégorie inconnue.');
      if (!Array.isArray(r.ingredients) || !r.ingredients.length || r.ingredients.length > 500) throw Error('Il faut entre 1 et 500 ingrédients.');
      const ingredients = r.ingredients.map((i, k) => {
        const name = string(i.name, 'Ingrédient'), unit = string(i.unit, 'Unité');
        if (!name.trim() || !unit.trim()) throw Error(`Ingrédient ${k + 1} : nom et unité obligatoires (unité libre, par exemple « au goût »).`);
        if (i.amount != null && (typeof i.amount !== 'number' || !Number.isFinite(i.amount) || i.amount <= 0)) throw Error(`Ingrédient ${k + 1} : quantité positive ou vide.`);
        return { name, amount: i.amount ?? null, unit, group: string(i.group, 'Groupe', true) };
      });
      if (!Array.isArray(r.steps) || !r.steps.length || r.steps.length > 500) throw Error('Il faut entre 1 et 500 étapes de préparation.');
      const steps = r.steps.map(s => { s = string(s, 'Préparation'); if (!s.trim()) throw Error('Étape vide.'); return s; });
      const relatedIds = r.relatedIds ?? [];
      if (!Array.isArray(relatedIds) || relatedIds.length > 2000 || relatedIds.some(x => !ids.has(id(x)))) throw Error('Une recette liée manque dans le fichier.');
      return {id: id(r.id), title, category: r.category, ingredients, steps, description: string(r.description, 'Description', true), notes: string(r.notes, 'Notes', true), source: string(r.source, 'Source', true), webUrl: webUrl(string(r.webUrl, 'Lien', true)), relatedIds};
    } catch (e) { throw Error(`Recette ${index + 1} (${r.title || 'sans titre'}) : ${e.message}`); }
  });
}
export function decode(text) {
  if (new TextEncoder().encode(text).length > 5 * 1024 * 1024) throw Error('Le fichier dépasse 5 Mo.');
  const root = JSON.parse(text.trim().replace(/^\uFEFF/, ''));
  if (!Array.isArray(root) && (root?.format !== 'CarnetRecettes' || root?.version !== 1)) throw Error('Choisissez un export JSON CarnetRecettes, version 1.');
  return validate(Array.isArray(root) ? root : root.recipes);
}
export function encode(recipes) { return JSON.stringify({format: 'CarnetRecettes', version: 1, exportedAt: new Date().toISOString(), recipes: validate(recipes)}, null, 2); }
function core(r) { return JSON.stringify({...r, id: 0, relatedIds: []}); }
export function plan(existing, incoming) {
  incoming = validate(incoming); let next = Math.max(0, ...existing.map(r => r.id));
  const allocate = () => id(++next), mapping = new Map(), added = new Set();
  for (const r of incoming) {
    const same = existing.find(e => core(e) === core(r));
    mapping.set(r.id, same ? same.id : allocate()); if (!same) added.add(r.id);
  }
  let changed;
  do {
    changed = false;
    for (const r of incoming.filter(r => !added.has(r.id))) {
      const e = existing.find(e => e.id === mapping.get(r.id));
      if (JSON.stringify(e.relatedIds) !== JSON.stringify(r.relatedIds.map(i => mapping.get(i)))) {
        mapping.set(r.id, allocate()); added.add(r.id); changed = true;
      }
    }
  } while (changed);
  const additions = incoming.filter(r => added.has(r.id)).map(r => ({...r, id: mapping.get(r.id), relatedIds: r.relatedIds.map(i => mapping.get(i))}));
  if (existing.length + additions.length > 2000) throw Error('Le carnet dépasserait 2 000 recettes.');
  return {additions, skipped: incoming.length - additions.length};
}
