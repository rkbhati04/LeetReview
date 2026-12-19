import {problem, extract, save} from "./core.mjs";
import {folderHandle, mode, $, report} from "./shared.js";

$("folder").onclick = () => chrome.runtime.openOptionsPage();
function busy(value) {
  $("both").disabled = $("link").disabled = value;
}
async function start() {
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
  const item = tab.url && problem(tab.url, tab.title);
  $("title").textContent = item ? item.title : "Open a LeetCode problem";
  const root = await folderHandle();
  if (!root || await root.queryPermission(mode) !== "granted") {
    $("path").textContent = root ? root.name : "No folder selected";
    $("folder").textContent = root ? "Reconnect folder" : "Choose folder";
    report("Open folder settings above to enable saving.");
    return;
  }
  $("path").textContent = root.name+"/Revision.md";
  if (!item) return;
  busy(false);
  async function run(withText) {
    busy(true);
    report("Saving…");
    try {
      let statement;
      if (withText) {
        const [{result}] = await chrome.scripting.executeScript({target:{tabId:tab.id},func:extract});
        if (!result?.text || problem(result.url)?.url !== item.url)
          throw new Error("Open the Description tab, wait for the statement to load and retry. You can also save just the link.");
        statement = result.text;
      }
      report(await save(root,item,statement),"ok");
    } catch (error) { report(error.message+" Check folder settings if access changed.", "error"); }
    finally { busy(false); }
  }
  $("link").onclick = () => run(false);
  $("both").onclick = () => run(true);
}
start().catch(error=>report(error.message,"error"));
