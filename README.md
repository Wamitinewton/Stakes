<p align="center">
  <img src="docs/images/banner.png" alt="Stakes: know what's riding on every work item" width="720">
</p>

# Stakes

Your backlog says Low. Your customers say otherwise.

Stakes is an Atlassian Forge app that scores every Jira work item by the business evidence behind it: the deals it blocks, the customers waiting on it, the support requests piling up, the conversations about it, the goals it serves and the deadlines closing in. It finds the bugs that are costing you revenue, lets a person fix the priority with a full audit trail, and tells everyone who was waiting when the work ships.

![The Stakes backlog: PAY-198 is marked Low but scores 83, with US$316K at risk](docs/images/backlog.png)

Built for Codegeist 2026 on Forge, Teamwork Graph, Rovo, Forge LLMs and MCP.

**[Install Stakes on your Atlassian site][install]**

## What it does

### See the stakes

Every issue gets a Stakes Score from 0 to 100. The issue panel shows where each point comes from across six signals, and every number links back to its source: a deal, a customer, a support request, a message or a goal.

![The issue panel explains the score and why the issue matters, with every claim citing a source](docs/images/issue-panel.png)

![Score history and the 19 pieces of evidence behind one issue](docs/images/evidence.png)

### Decide with evidence

The backlog page ranks open work by score and flags two things Jira can't see on its own:

- **Silent fires:** high stakes, low priority.
- **Phantom priorities:** marked High with nothing behind them.

Select the issues and Stakes shows every change before it writes anything. Nothing happens until you confirm, and each change leaves an audit comment with the evidence and the approver's name.

![Stakes lists every priority change and waits for confirmation](docs/images/confirm-priorities.png)

Release and customer views show what a version unblocks and who is waiting on it, and sprint planning fills the team's capacity with the highest-stakes work.

| Release what-if | Sprint plan |
|---|---|
| ![Cutting PAY-198 from release 2026.12 leaves US$480K blocked](docs/images/release.png) | ![Sprint planning fills 34 of 34 points with the highest-stakes work](docs/images/sprint-plan.png) |

### Close the loop

When a fix reaches Done, Stakes drafts a notice for the account owners and the customers who were waiting. A person reads it, clicks Send and confirms exactly what gets posted. Every week, a Confluence digest records what shipped, how much revenue it unblocked and which fires are still burning.

| Ship notice | Weekly digest |
|---|---|
| ![Stakes asks for confirmation before posting the ship notice](docs/images/ship-notice.png) | ![The weekly Confluence digest](docs/images/confluence-digest.png) |

### Ask anywhere

Stakes Analyst, a Rovo agent, answers questions like "What is Kilima Freight waiting on?" or "What should we fix first?" with sources for every claim. The same read-only tools are available to external AI assistants as seven MCP tools, and a Confluence macro puts a live release ranking on any planning page. A read-only Jira field makes the score searchable in JQL.

![Stakes Analyst in Rovo, answering with two open issues and US$280K at risk](docs/images/rovo.png)

## Try it

You need an Atlassian site where you're an organization admin. A Forge demo site (`forge site provision`) works well because it includes Rovo.

1. **[Install Stakes][install]** on your site and approve the requested scopes. Confluence is optional.
2. **Create two empty projects**: a Jira Scrum project with the key `PAY` and a Jira Service Management project with the key `HELP`.
3. **Load the demo company.** Open **Apps → Stakes settings → Data**, choose `PAY` and `HELP`, click **Load demo data** and keep the page open for about a minute. This adds a fictional company, Orbit Pay, with 25 issues, 15 support requests, 8 customers, 12 deals, a release, two sprints and 30 days of score history. Everything it creates is labelled `stakes-demo`, and **Remove demo data** takes it all away again.
4. **Open PAY → Stakes.** The CSV export bug at the top of the backlog is a silent fire. Open it to see the score, the six signals and the evidence behind them.

From there, try the **Releases**, **Customers** and **Sprint plan** tabs, ask Stakes Analyst a question in Rovo, or search in JQL:

```jql
"Stakes Score[Number]" >= 55 ORDER BY "Stakes Score[Number]" DESC
```

## How the score works

The score is plain, deterministic arithmetic. AI never calculates or changes it.

| Signal | What it measures | Default weight |
|---|---|---:|
| Revenue at risk | Open deal value weighted by stage probability, plus revenue from customers renewing within 90 days | 0.35 |
| Support pressure | Open linked support requests, weighted by priority and age; escalations count double | 0.20 |
| Customer reach | Customers waiting on the issue, weighted by tier | 0.15 |
| Conversation heat | Messages mentioning the issue in the last 30 days | 0.10 |
| Goal alignment | A linked goal, worth more when that goal is at risk or off track | 0.10 |
| Urgency | Days until the nearest deal close, renewal or SLA breach | 0.10 |

Revenue, support, reach and conversation are log-scaled against the project's own 95th percentile, so a project of small deals doesn't make everything look urgent. The six normalised signals then go into one weighted sum:

$$
\text{Score} = \mathrm{round}\left(100 \sum_{k} w_k n_k\right), \qquad \sum_{k} w_k = 1
$$

Admins can change the weights. The full specification, including a worked example, is in [`docs/scoring.md`](docs/scoring.md).

## Architecture

Stakes is two Forge apps. The core app, `stakes`, holds every surface and declares no external network access at all. The optional `stakes-bridge` app handles live HubSpot sync and Slack delivery, and talks to the core only through typed Jira issue properties and Teamwork Graph objects.

![Stakes architecture: surfaces, Forge backend, Atlassian platform and the optional bridge](docs/images/architecture.png)

- **Surfaces:** a UI Kit issue panel, settings page and Confluence macro, a React and Atlaskit backlog page, a Rovo agent and seven MCP tools.
- **Backend:** Forge functions split into pure scoring code with no Forge imports, services that orchestrate, and adapters that are the only code allowed to touch Atlassian APIs. Lint rules and architecture tests enforce the split.
- **Teamwork Graph:** a connector pushes customers and deals into the graph, linked to the work items they depend on, and the app reads those relationships back as the signed-in user.
- **AI:** Forge LLMs write the summaries and drafts. A numeric guard checks every figure against the evidence and falls back to a plain template if one doesn't match.

More detail is in [`docs/architecture.md`](docs/architecture.md).

## Privacy and data

- The core app sends nothing outside Atlassian. Its data lives in Forge storage, Teamwork Graph and Jira issue properties.
- Graph and user-facing reads run with the viewer's own permissions, so nobody sees evidence they couldn't open themselves.
- Rovo actions and MCP tools are read-only. Every write to Jira happens in the app, after a person confirms it.
- Logs carry ids and counts only: no customer names, deal values, ticket text or prompts.
- HubSpot and Slack tokens for the optional bridge live in Forge secret storage.

See [`docs/security.md`](docs/security.md) for the full picture.

## Development

The repository is an npm workspace:

| Path | Contents |
|---|---|
| `apps/stakes` | The core Forge app |
| `apps/stakes/static/backlog` | The backlog page (React, Vite, Atlaskit) |
| `apps/stakes-bridge` | The optional HubSpot and Slack bridge |
| `packages/contracts` | Shared types and schemas |
| `docs` | Engineering documentation |

```bash
npm ci                 # install, and build packages/contracts
npm run typecheck
npm run lint           # includes the layer rules
npm test               # more than 700 tests
```

To run your own copy, register the app with `forge register` in `apps/stakes`, then `forge deploy` and `forge install`. [`docs/development.md`](docs/development.md) covers the setup step by step.

## Team

Built by [Newton Wamiti](https://github.com/Wamitinewton) and [Ian Dancan](https://github.com/Dancan254).

## Licence

[MIT](LICENSE)

[install]: https://developer.atlassian.com/console/install/f756c1f8-9daa-4487-8fd6-b441969bae13?signature=AYABeE3XzqFZDylnxJdUVl1g12MAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBbLb5dlVjDY8onxd441Yj1QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDGZRigUoTBvDCUbptQIBEIA7oDvmEZyP15pYuNd1MiMB0X04C%2BaXN4wq%2BpkVlkiLTcX2OA5tUoQ2zjAzKq6r7JFqEDiyhWg%2FdeLleswAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGkfvuMFneQRM0sXymrFWHoAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM9LvZ8Hw4%2B6Gx0dyVAgEQgDuLQglQ6d%2F%2BCqDoJUVDFGlhwP9VNLj8XFxp%2BJGrgfWMyYIqFYXo6yZK1dPhjZiBT6nGvlujkN6JVW8GWgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAUHBlOtwXCmWtVi9OLwYBiMAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAykMVXWKRFqmLhGEP8CARCAO%2Bu7pFpplw1Fp%2BVKCrdlx%2FzS77QxiqMVtDEoLzu%2BAQIubqr3TsVXVqnBkiDipkC6W4NOzI0ENZiiSUmrAgAAAAAMAAAQAAAAAAAAAAAAAAAAAEkIEQq0OatDLVKaaorNezH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIAOysXmoHmX%2F85vSoOzxV79fAdgLeBJTDJMwjQRa%2F1wFuNqw2Xbyy%2FYdkA1F5COZ2wh8WPi%2FPSYQrXJv5eGcsDGo4%3D&product=jira&product=confluence
