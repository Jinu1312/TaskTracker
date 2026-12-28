# The project's own aiflow content

What this team maintains for aiflow (decision 0050), committed with the code. aiflow's inputs
are in `.aiflow/`; what it generates is in `.claude/`. Run `aiflow generate` after a change here.

| Path | What it is |
|---|---|
| `exclusions.yaml` | every standard this project switches off, and why |
| `standards/<name>/standards.yaml` | its own standards, `project/<name>`, in the format a standards package is written in, with one `<id>.md` detail each |
| `specialists/<id>/specialist.yaml` and `prompt.md` | its specialists: each a new agent, `project-<id>`, built on a lifecycle role |
| `orchestrators/<id>/orchestrator.yaml` and `prompt.md` | its orchestrators: each a new agent, `project-<id>`, beside aiflow's own |

`aiflow validate-project` checks every file here.
