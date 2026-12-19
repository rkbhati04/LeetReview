export function folderHandle(handle) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("LeetReview", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("settings");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("settings", handle ? "readwrite" : "readonly");
      const store = tx.objectStore("settings");
      const read = handle ? store.put(handle, "root") : store.get("root");
      tx.oncomplete = () => resolve(handle || read.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

export const mode = {mode:"readwrite"};
export const $ = id => document.getElementById(id);
export function report(message, state = "") {
  $("status").textContent = message;
  $("status").dataset.state = state;
}
