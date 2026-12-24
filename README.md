# n8n-nodes-taskade

The official [Taskade](https://www.taskade.com) node for [n8n](https://n8n.io). Create and update tasks, build projects from Markdown or templates, prompt Taskade AI agents, and start workflows from Taskade events. The node runs on the [Taskade Public API v2](https://www.taskade.com/api/documentation/v2).

![The comment-to-agent example workflow: Taskade Trigger, then Agent > Prompt, then Task > Create](https://raw.githubusercontent.com/taskade/n8n-nodes-taskade/main/.github/images/example-workflow.png)

<img src="https://raw.githubusercontent.com/taskade/n8n-nodes-taskade/main/.github/images/node-panel.png" alt="The Taskade node with Task > Create selected" width="420"> <img src="https://raw.githubusercontent.com/taskade/n8n-nodes-taskade/main/.github/images/trigger-panel.png" alt="The Taskade Trigger with the Comment Created event" width="420">

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Trigger](#trigger) · [Examples](#examples) · [Compatibility](#compatibility) · [Resources](#resources)

## Installation

n8n has two kinds of community nodes: verified and unverified. This node is unverified today, and its verification by n8n is underway.

### Self-hosted n8n

You need the Owner or Admin role.

1. On n8n 3, set the environment variable `N8N_UNVERIFIED_PACKAGES_ENABLED=true` and restart n8n. Without it, n8n 3 refuses the node: "Package n8n-nodes-taskade is not vetted for installation". n8n 2 allows unverified nodes by default.
2. Go to **Instance settings > Community nodes** and select **Install**.
3. Enter `n8n-nodes-taskade`, agree to the risks, and select **Install**.

Keep the variable set. Without it, n8n 3 also does not load an unverified node that you installed before. The variable allows every unverified node on npm, not only this one.

If your n8n runs in queue mode, install the node [from the command line](https://docs.n8n.io/integrations/community-nodes/installation-and-management/manual-installation). For more, refer to the [n8n community nodes guide](https://docs.n8n.io/integrations/community-nodes/installation-and-management) and the [n8n environment variables for nodes](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes).

### n8n Cloud

n8n Cloud does not install an unverified node, so you cannot install this node there today. Use the [n8n recipe](https://github.com/taskade/integrations/blob/master/recipes/n8n.md) instead. It connects Taskade with the built-in n8n nodes.

After n8n verifies the node, you can search for **Taskade** in the nodes panel and install it there, on n8n Cloud and on self-hosted n8n.

## Credentials

The node supports two credential types. Select one in the **Authentication** field of the node.

### Taskade API (personal access token)

1. In Taskade, open **Settings > API** ([taskade.com/settings/api](https://www.taskade.com/settings/api)).
2. Create a personal access token. The token starts with `tskdp_`.
3. In n8n, create a **Taskade API** credential and paste the token.

The credential test lists your workspaces (`POST /listSpaces`).

### Taskade OAuth2 API

Use OAuth2 when each n8n user connects their own Taskade account.

1. In n8n, start a **Taskade OAuth2 API** credential and copy the **OAuth Redirect URL** that the form shows. On n8n Cloud it is `https://oauth.n8n.cloud/oauth2/callback`. On self-hosted n8n it is `https://<your-n8n-host>/rest/oauth2-credential/callback`.
2. In Taskade, open **Settings > API > OAuth2 Applications**, create an application, and add that redirect URL.
3. Copy the client ID and client secret into the n8n credential, then click **Connect my account**.

Access tokens expire after one hour, as the [Taskade authentication docs](https://www.taskade.com/docs/getting-started/authentication) state. n8n refreshes them for you.

## Operations

| Resource | Operations |
|---|---|
| Task | Create, Update, Complete, Reopen, Delete, Move, Assign, Set Note, Set Date, Set Custom Field, Get Many |
| Project | Create (from Markdown), Create From Template, Copy, Get, Get Many, Complete, Restore, Enable Share Link |
| Agent | Prompt, Generate (from a description), Get, Get Many, Add Project Knowledge |
| Workspace | Get Many |
| Folder | Get Many |

Notes:

- **Workspace or Folder** fields accept a workspace ID or a folder ID. The list shows both.
- **Project** fields list the projects you viewed most recently. Use **By URL** to paste a project link (`https://www.taskade.com/d/...`), or **By ID**.
- **Agent > Prompt** returns `{ agentId, response }`, where `response` is the answer of the agent.
- **Task > Set Custom Field** sends the value as a number to a number field, and as text to every other field. A select field takes the option ID, not its label.
- **Project > Enable Share Link** returns the existing link when the share link is already on.
- **Task > Update** and **Task > Set Note** take one line of text. The API rejects line breaks there.
- **Task > Get Many** reads at most 100 pages of 100 tasks, so it returns at most 10,000 tasks, also with **Return All**. If a project has more tasks, the node returns the first 10,000. A list also stops when the API sends the same page again.
- **Task > Set Date** uses the workflow timezone unless you set **Timezone**. A value with an offset (for example `2026-10-09T15:00:00Z`) is converted to that timezone.
- The Taskade node is `usableAsTool`. An n8n AI Agent can call it as a tool.

## Trigger

The **Taskade Trigger** node starts a workflow when one of these events occurs:

| Event | Payload fields |
|---|---|
| Task Due | `spaceId`, `spaceName`, `projectId`, `projectName`, `id`, `text`, `isCompleted`, `assignees`, `taskStartDate`, `taskStartTime`, `taskStartTimezone`, `taskEndDate`, `taskEndTime`, `taskEndTimezone` |
| Comment Created | `projectId`, `projectName`, `nodeId`, `nodeText`, `commenterDisplayName`, `commenterHandle`, `commentBody`, `commentBodyType`, `assignees`, `mentionedHandles` |
| Task Assigned | `projectId`, `projectName`, `assignerName`, `assignedNodes[]` (`nodeId`, `nodeText`, `isCompleted`, `assignees`) |
| Project Created | `spaceId`, `spaceName`, `projectId`, `projectName`, `creatorName` |
| Project Assigned | `spaceId`, `spaceName`, `projectId`, `projectName`, `assignerName`, `assigneeName`, `assigneeId` |
| Member Joined Project | `spaceId`, `projectId`, `projectName`, `joinerName`, `joinerUserId` |

How it works:

- When you activate the workflow, the node registers a signed webhook with `POST /webhooks`. When you deactivate it, the node deletes the webhook.
- Taskade signs each delivery with `X-Taskade-Timestamp` and `X-Taskade-Signature-V2: sha256=<HMAC-SHA256 of "<timestamp>.<body>">`. The node rejects a delivery with a wrong signature, or one more than 5 minutes old, with HTTP 401. A captured delivery therefore cannot be replayed later.
- **Options > Workspace or Folder Names or IDs** limits the events to some workspaces or folders. A workspace does not include its folders, so select each folder too. Leave it empty to get events from everything you can access. A trigger from a version before 1.1.0 shows this field directly below **Trigger On** and keeps its filter.

Requirements:

- Webhooks are available on the Taskade Pro plan and higher. On other plans, activation fails with HTTP 402.
- Taskade sends webhooks only to HTTPS URLs. Your n8n instance must be reachable over HTTPS (a `localhost` URL does not work).

## Examples

Import these workflows in n8n (**Workflows > Import from File**), then set your IDs and credentials:

- [`examples/comment-to-agent-task.json`](https://github.com/taskade/n8n-nodes-taskade/blob/main/examples/comment-to-agent-task.json): when someone comments on a task, a Taskade AI agent drafts a reply and the workflow adds it as a subtask.
- [`examples/weekly-project-digest.json`](https://github.com/taskade/n8n-nodes-taskade/blob/main/examples/weekly-project-digest.json): every Monday, collect the open tasks of a project and write them into a new digest project.

More ideas:

- Form or CRM lead > **Task > Create** in a pipeline project, then **Task > Assign** to the owner.
- **Task Due** trigger > Slack or email reminder to the assignees.
- Support email > **Agent > Prompt** for a triage answer > **Task > Set Custom Field** for priority.

## Compatibility

- n8n nodes API version 1. Built and tested against `n8n-workflow` 2.49. Both nodes and both credentials load in n8n 3.4.4.
- No runtime dependencies. The trigger uses the Node.js `crypto` module only.

## Development

```bash
npm install
npm run lint     # n8n-node lint (the n8n community node rules)
npm test         # vitest, with a mocked Taskade API
npm run build    # n8n-node build -> dist/
npm run dev      # start a local n8n with this node loaded (needs Docker or Podman)
```

Run the n8n community package scanner before a release. It lints the source and the files that npm publishes, with the rules that n8n uses for verification:

```bash
npm run build && npm run scan
```

The README screenshots are in `.github/images`. `n8n-node build` copies each PNG and SVG file outside a dot folder into `dist`, so a screenshot in another folder becomes part of the npm package.

### Release

The node publishes from GitHub Actions with npm provenance (`.github/workflows/publish.yml`). n8n requires this for verified nodes.

1. Bump `version` in `package.json` and `package-lock.json`, and add an entry to `CHANGELOG.md`.
2. Merge to `main`.
3. Push the tag `v<version>` from `main`, for example `git tag v1.0.3 && git push origin v1.0.3`.

The workflow publishes only when the tagged commit is on `main` and the tag equals `v` plus the `version` in `package.json`.

## Resources

- [Taskade Public API v2 reference](https://www.taskade.com/api/documentation/v2)
- [Taskade MCP server](https://github.com/taskade/mcp), for AI clients that speak the Model Context Protocol. The hosted server is `https://www.taskade.com/mcp`, and it works on every Taskade plan, Free included. The [MCP docs](https://www.taskade.com/docs/mcp) have the setup for each client.
- [Taskade CLI](https://github.com/taskade/cli): from a terminal, `npx @taskade/cli plug` lists your AI clients and the command to connect each one to the hosted server
- [Taskade agent skills](https://github.com/taskade/skills): `npx skills add taskade/skills`
- [Taskade app kit template](https://github.com/taskade/app-kit-template): a GitHub template for a Taskade Genesis app kit
- [Taskade developer docs](https://www.taskade.com/docs)
- [Taskade help center](https://help.taskade.com/en/)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes)

## License

[MIT](https://github.com/taskade/n8n-nodes-taskade/blob/main/LICENSE)
