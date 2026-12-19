export function problem(url, tabTitle = "") {
  const u = new URL(url);
  const match = u.pathname.match(/^\/problems\/([a-z0-9-]+)(?:\/|$)/);
  if (u.protocol !== "https:" || !/^(www\.)?leetcode\.(com|cn)$/.test(u.hostname) || !match) return null;
  const slug = match[1];
  const name = tabTitle.split(/\s+[-|–]\s+LeetCode/i)[0].trim();
  const title = name && !/leetcode|just a moment/i.test(name) ? name :
    slug.split("-").map(w => w.charAt(0).toUpperCase()+w.slice(1)).join(" ");
  return {slug, title, url: u.origin + "/problems/" + slug + "/"};
}

// This function runs in the active tab with no module scope.
export function extract() {
  const el = document.querySelector('[data-track-load="description_content"], [data-cy="question-content"], .question-content, .elfjS');
  if (!el || !el.textContent.trim()) return null;
  function render(node) {
    if (node.nodeType === 3) return node.textContent.replace(/\s+/g," ").replace(/([\\`*_[\]<>])/g,"\\$1");
    if (node.nodeType !== 1 || node.hidden) return "";
    const tag = node.localName;
    if (["style","script","button","noscript","svg"].includes(tag)) return "";
    if (tag === "img") return /^https?:/.test(node.src) ? "![Diagram]("+encodeURI(node.src)+")" : "";
    if (tag === "br") return "  \n";
    if (tag === "pre") return "\n\n````text\n"+node.innerText.trimEnd()+"\n````\n\n";
    if (tag === "code" && !node.querySelector("sup,sub")) return "`"+node.textContent+"`";
    const body = Array.from(node.childNodes,render).join("");
    if (tag === "sup" || tag === "sub") return "<"+tag+">"+body+"</"+tag+">";
    if (tag === "strong" || tag === "b") return "**"+body.trim()+"**"+(body.endsWith(" ")?" ":"");
    if (tag === "li") return (node.parentElement.localName==="ol"?"1. ":"- ")+body.trim().replace(/\n/g,"\n  ")+"\n";
    if (["p","div","ul","ol","h2","h3","tr"].includes(tag)) return "\n\n"+body.trim()+"\n\n";
    if (["td","th"].includes(tag)) return body+" | ";
    return body;
  }
  return {url: location.href, text:render(el).replace(/\n{3,}/g,"\n\n").trim()};
}

async function write(file, text) {
  const stream = await file.createWritable();
  try {
    await stream.write(text);
    await stream.close();
  } catch (error) {
    await stream.abort().catch(()=>{});
    throw error;
  }
}

export async function save(root, item, statement) {
  return navigator.locks.request("leetreview-save", async () => {
    const file = await root.getFileHandle("Revision.md",{create:true});
    const original = await file.getFile();
    const current = await original.text();
    const exists = current.split(/\r?\n/).some(line =>
      /^\s*[-*] \[[ xX]\]/.test(line) && line.includes("]("+item.url+")"));
    if (!exists) {
      const title = item.title.replace(/[\r\n]+/g," ").replace(/([\\[\]])/g,"\\$1");
      const prefix = !original.size ? "# LeetCode revision\n\n" : current.endsWith("\n") ? "" : "\n";
      const entry = prefix+"- [ ] ["+title+"]("+item.url+")\n";
      await write(file,new Blob([original,entry]));
    }
    const result = exists ? "Already on your checklist." : "Added to Revision.md.";
    if (!statement) return result;
    try {
      const dir = await root.getDirectoryHandle("Problems",{create:true});
      const question = await dir.getFileHandle(item.slug+".md",{create:true});
      if ((await question.getFile()).size) return result+" Kept the existing statement.";
      await write(question,"# "+item.title+"\n\n[Open on LeetCode]("+item.url+")\n\n"+statement+"\n\n## Revision notes\n");
      return result+" Saved Problems/"+item.slug+".md";
    } catch (error) {
      throw new Error(result+" Statement save failed. "+error.message);
    }
  });
}
