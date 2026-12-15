const DB = 'carnet-recettes-web';
export function openStore() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('state');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(Error('Fermez les autres fenêtres du carnet puis réessayez.'));
  });
}
export async function read(db) {
  return new Promise((resolve, reject) => {
    const req = db.transaction('state').objectStore('state').get('recipes');
    req.onsuccess = () => resolve(req.result ?? []); req.onerror = () => reject(req.error);
  });
}
export async function write(db, recipes, expected) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('state', 'readwrite');
    const store = tx.objectStore('state');
    const req = store.get('recipes'); let conflict = false;
    req.onsuccess = () => {
      if (JSON.stringify(req.result ?? []) !== JSON.stringify(expected)) { conflict = true; tx.abort(); return; }
      store.put(recipes, 'recipes');
    };
    tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(conflict ? Error('Le carnet a changé dans une autre fenêtre. Exportez vos modifications si nécessaire, puis rechargez cette page avant de continuer.') : tx.error || Error('Enregistrement annulé.'));
  });
}
