const {chromium} = require("playwright-core");
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert/strict");
(async()=>{
 const ctx = await chromium.launchPersistentContext('',{ignoreDefaultArgs:['--disable-extensions'],executablePath:process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",args:["--enable-unsafe-extension-debugging"]});
 try {
 const cdp=await ctx.browser().newBrowserCDPSession();
 const dir=path.resolve(__dirname,"../extension");
 const {id}=await cdp.send("Extensions.loadUnpacked",{path:dir}).catch(e=>{console.log(e.message);return {}});
 const origin=id?"chrome-extension://"+id:"https://local.test";

 const page=await ctx.newPage();
 page.on("pageerror",e=>console.error(e.message));
 if(!id) await page.route(origin+"/**",r=>r.fulfill({path:path.join(dir,path.basename(r.request().url()))}));
 await page.goto(origin+"/folder.html");
 console.log("Settings",await page.locator("body").innerText());
 await page.evaluate(async()=>{
 const {folderHandle}=await import("./shared.js");
 const root=await navigator.storage.getDirectory();
 await folderHandle(root);
 });
 await page.reload();
 await page.waitForFunction(()=>document.querySelector("#path").innerText.includes("Revision.md"),null,{timeout:3000});
 const result=await page.evaluate(async()=>{
 const {problem,save,extract}=await import("./core.mjs");
 const {folderHandle}=await import("./shared.js");
 const root=await folderHandle();
 const item=problem("https://leetcode.com/problems/two-sum/submissions/123/?a=1","Two Sum - LeetCode");
 const empty=extract();
 document.body.innerHTML='<div data-track-load="description_content"><p>Given <code>nums</code> and a target.</p><pre>Input: [2,7]\nOutput: [0,1]</pre><ul><li>10<sup>4</sup></li></ul></div>';
 const statement=extract().text;
 await Promise.all([save(root,item),save(root,item)]);
 const index=await root.getFileHandle("Revision.md");
 async function read(f){return (await f.getFile()).text()}
 async function replace(f,text){const s=await f.createWritable();await s.write(text);await s.close()}
 await replace(index,(await read(index)).replace("[ ]","[x]")+"My notes");
 await save(root,item,statement);
 const file=await (await root.getDirectoryHandle("Problems")).getFileHandle("two-sum.md");
 await replace(file,(await read(file))+"Use a map.");
 await save(root,item,"replacement");
 await save(root,problem("https://leetcode.com/problems/reverse-integer/description/"));
 return {empty,invalid:problem("https://example.com/problems/test"),list:await read(index),text:await read(file)};
 });
 console.log(result);
 assert.equal(result.empty,null);assert.equal(result.invalid,null);
 assert.equal(result.list.split("two-sum").length,2);
 assert.ok(result.list.includes("[x] [Two Sum](https://leetcode.com/problems/two-sum/)\nMy notes\n- [ ] [Reverse Integer]"));
 for(const value of ["Given `nums`","Output: [0,1]","10<sup>4</sup>","Use a map."]) assert.ok(result.text.includes(value));
 console.log("PASS",id?"extension":"web fixture");
 }finally{await ctx.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
