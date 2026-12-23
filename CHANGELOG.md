# Changelog

## 1.1.0

- No change to an operation, a field name, a stored value or an output shape. A saved workflow runs as before.
- Taskade Trigger: a new trigger is version 1.1, and shows the **Workspace or Folder Names or IDs** filter under **Options**. A saved trigger stays on version 1 and keeps the field and its value. The **Event** field now has the label **Trigger On**.
- The names of the actions in the nodes panel have no articles, for example "Create task". The [n8n UX guidelines](https://docs.n8n.io/connect/create-nodes/build-your-node/reference/ux-guidelines) ask for this.
- Task > Set Date and Task > Create: the message for a wrong date or position names the field, and the description gives the next step.
- The release checks run `@n8n/scan-community-package` 1.8.1 and `@n8n/node-cli` 1.7.4. Both report no warning.

## 1.0.3

- No change to the behavior of the node.
- The node codex files (`Taskade.node.json` and `TaskadeTrigger.node.json`) no longer have the `subcategories` key. n8n supports only `node`, `nodeVersion`, `codexVersion`, `categories`, `resources` and `alias` there.
- The source moved from the `packages/n8n-nodes-taskade` folder of `taskade/integrations` to its own repository, [taskade/n8n-nodes-taskade](https://github.com/taskade/n8n-nodes-taskade), laid out like the n8n node starter. The `repository`, `homepage` and `bugs` fields of `package.json`, the documentation links of the codex files and the credentials, and the README links point to the new repository.
- Releases publish from `.github/workflows/publish.yml` in the new repository, on a `v<version>` tag, with npm provenance.

## 1.0.2

- Fix: a list call stops when the API sends the same page again (the same last ID for the `after` cursor, or the same rows for `page`). Before, a response that ignored `page` or `after` made Return All and the project, member and template lists ask for pages forever.
- A list call reads at most 100 pages of 100 rows. Task > Get Many thus returns at most 10,000 tasks, also with Return All. The Return All field and the README state this cap.
- The release checks run the current n8n community package scanner (`@n8n/scan-community-package` 1.5.0) on the source and on the files that npm publishes.
- README: screenshots of the node, the trigger and an example workflow. The example and license links work on npmjs.com, and the n8n docs and help center links go to their final URLs. The compatibility line names `n8n-workflow` 2.49 and n8n 3.4.4.

## 1.0.1

- No change to the node. This release is the first one from GitHub Actions through npm trusted publishing (OIDC), with no npm token.
- The package now publishes with public access (`publishConfig.access`), which npm needs to make a provenance statement for a new package.

## 1.0.0

First npm release.

- All operations call the Taskade Public API v2.
- Credentials: personal access token and OAuth2.
- Task: Create, Update, Complete, Reopen, Delete, Move, Assign, Set Note, Set Date, Set Custom Field, Get Many.
- Project: Create, Create From Template, Copy, Get, Get Many, Complete, Restore, Enable Share Link.
- Agent: Prompt, Generate, Get, Get Many, Add Project Knowledge.
- Workspace and Folder: Get Many.
- Taskade Trigger: signed webhooks (`POST /webhooks`) with `X-Taskade-Signature-V2` checks that refuse a delivery more than 5 minutes old, and an optional workspace filter.
- Published from GitHub Actions with npm provenance.
