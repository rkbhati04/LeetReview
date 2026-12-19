# LeetReview

Save LeetCode problems to a local Markdown checklist from Chrome. Keep just the link for a quick reminder, or capture the problem statement and add your own notes alongside it.

## Install in Chrome

1. Clone this repository or use **Code → Download ZIP** and extract it.
2. Open `chrome://extensions/` and enable **Developer mode**.
3. Click **Load unpacked** and select the [extension](extension/) folder containing `manifest.json`. Keep that folder in place.
4. Pin **LeetReview** from the Extensions menu. Click its icon and open **Choose folder**.
5. In the settings tab, click **Choose folder**, create a dedicated local folder such as `Revision`, and allow edits.

No build step or server is required.

## Save your first problem

Open [Two Sum](https://leetcode.com/problems/two-sum/) and click the toolbar icon. Keep the popup open until you see confirmation.

| Action | What gets saved |
| --- | --- |
| **Save link** | One unchecked item in `Revision.md` |
| **Save link + statement** | The checklist item and a file such as `Problems/two-sum.md` with a section for revision notes |

You can start with a link and add the statement later. For the second option, keep the **Description** tab open until the question loads.

### Example checklist

```markdown
# LeetCode revision

- [x] [Two Sum](https://leetcode.com/problems/two-sum/)
- [ ] [Reverse Integer](https://leetcode.com/problems/reverse-integer/)
```

Change `[ ]` to `[x]` in your editor when you finish revising. Saving the same problem again preserves the checkmark and skips any nonempty statement file. Keep the checklist link format intact so duplicate detection works. Reload files in your editor after saving from Chrome to avoid overwriting new entries.

## What the extension reads

- **activeTab** gives temporary access to the tab where you invoke the extension. The popup uses its title and URL to identify the problem.
- **scripting** runs the [extractor](extension/core.mjs) on demand for statement saves. It converts the rendered description, visible examples, explanations and constraints to Markdown. It skips the code editor, custom tests and hidden judge cases.
- **Folder access** lets Chrome write the checklist and individual files. [Folder settings](extension/folder.js) store a directory handle in IndexedDB in your browser profile.

LeetReview has no analytics or upload service. Diagrams are saved as remote links, so your Markdown viewer may fetch them when you open a file. Git ignores `Revision/`, `Revision.md` and `Problems/` to keep study files out of commits.

## Troubleshooting

| Symptom | What to try |
| --- | --- |
| Save buttons are disabled | Open a standard LeetCode problem URL and check the selected folder. |
| Chrome asks for access again | Open **Folder settings → Reconnect folder**. If you moved the folder, choose it again. |
| Statement is missing | Open **Description**, wait for it to load and retry. If LeetCode changed its markup, use **Save link** and check the selectors in [core.mjs](extension/core.mjs). |
| Math, tables or diagrams look different | Markdown conversion is approximate. Follow the original problem link for the full rendering. |

## Run the smoke test

With Node.js and Chrome installed, run these commands from the repository root. Set `CHROME_PATH` to the Chrome executable if it is outside the default Windows location.

```sh
npm install --no-save --package-lock=false playwright-core
node tests/check.cjs
```

The [test](tests/check.cjs) uses a temporary browser profile, sample HTML and browser-private storage. It checks URL cleanup, extraction, concurrent saves, duplicate detection and preservation of notes. `PASS extension` confirms Chrome loaded the extension. `PASS web fixture` means only the fallback web test ran. Neither mode tests the live LeetCode layout or the native folder picker.
