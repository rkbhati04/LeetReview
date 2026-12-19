import {folderHandle, mode, $, report} from "./shared.js";

let root;
async function showFolder() {
  root = await folderHandle();
  $("path").textContent = root ? root.name + "/Revision.md" : "No folder selected";
  const ready = root && await root.queryPermission(mode) === "granted";
  $("grant").hidden = !root || ready;
  if (ready) report("Ready. Open a LeetCode problem and click LeetReview in the toolbar.", "ok");
  else if (root) report("Reconnect to allow saving.");
}
function failed(error) {
  if (error.name !== "AbortError") report(error.message, "error");
}
$("choose").onclick = async () => {
  try {
    const folder = await window.showDirectoryPicker(mode);
    await folderHandle(folder);
    await showFolder();
  } catch (error) { failed(error); }
};
$("grant").onclick = async () => {
  try {
    await root.requestPermission(mode);
    await showFolder();
  } catch (error) { failed(error); }
};
showFolder().catch(failed);
