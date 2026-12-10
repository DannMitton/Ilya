async () => {
  const out = { localStorage: {}, idb: {} };
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); out.localStorage[k] = localStorage.getItem(k); }
  const open = (n) => new Promise((res, rej) => { const r = indexedDB.open(n); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  for (const { name } of await indexedDB.databases()) {
    const db = await open(name);
    out.idb[name] = { version: db.version, stores: {} };
    for (const s of db.objectStoreNames) {
      const tx = db.transaction(s, 'readonly');
      const st = tx.objectStore(s);
      const [keys, vals] = await Promise.all([
        new Promise((res) => { const r = st.getAllKeys(); r.onsuccess = () => res(r.result); }),
        new Promise((res) => { const r = st.getAll(); r.onsuccess = () => res(r.result); }),
      ]);
      out.idb[name].stores[s] = keys.map((k, i) => {
        let v = vals[i];
        const ser = (x) => JSON.stringify(x, (key, val) => {
          if (val instanceof ArrayBuffer) return { __bytes: val.byteLength };
          if (ArrayBuffer.isView(val)) return { __bytes: val.byteLength };
          if (val instanceof Blob) return { __blob: val.size, type: val.type };
          if (typeof val === 'string' && val.length > 400) return { __string: val.length, head: val.slice(0, 80) };
          return val;
        });
        return { key: k, value: JSON.parse(ser(v) ?? 'null') };
      });
    }
    db.close();
  }
  return out;
}
