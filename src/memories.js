function transact(mode, operation) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('memory-garden', 1);
    open.onupgradeneeded = () => {
      open.result.createObjectStore('memories', { keyPath: 'id', autoIncrement: true });
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      try {
        const tx = db.transaction('memories', mode);
        tx.onabort = () => reject(tx.error);
        const request = operation(tx.objectStore('memories'));
        // A successful request can still be rolled back if the disk is full.
        tx.oncomplete = () => resolve(request.result);
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}

export async function loadMemories() {
  const rows = await transact('readonly', store => store.getAll());
  return rows.reverse();
}

export function saveMemory(memory) {
  return transact('readwrite', store => store.add(memory));
}

export function deleteMemory(id) {
  return transact('readwrite', store => store.delete(id));
}
