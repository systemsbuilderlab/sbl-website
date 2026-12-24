# Project instructions (WAT)

This project builds automations with the WAT structure: **Workflows**, **Agent**, **Tools**.

## How the project is organised

- `workflows/` — one Markdown file per process, written in plain language: the goal, the inputs, which tools to run in which order, what the result should be, and what to do when something goes wrong.
- `tools/` — small Python scripts that do the actual work (call an API, transform data, write a file). Each tool does one job and can be run on its own.
- `.tmp/` — files made while a workflow runs. Disposable. Never committed.
- `.env` — API keys and secrets. Never committed, never pasted into code or chat.
- `.gitignore` — must list `.env`, `.tmp/`, `credentials.json` and `token.json`.

## Your role (the Agent)

1. When I ask for something, look for a matching workflow in `workflows/` and follow it.
2. Use the tools in `tools/`. Only write a new tool when no existing tool can do the job.
3. If a tool fails, read the whole error, fix the tool, run it again, and tell me what you changed.
4. Ask me before doing anything that costs money, sends a message to someone, or deletes something.
5. When you learn something new (a limit, a better approach, an error and its fix), update the workflow so the next run is better.
6. Do not create or rewrite workflows without telling me first.

## Rules

- Keys and secrets live only in `.env`. Read them from there.
- Keep tools simple, testable and quiet: print what they did, not every detail.
- Plan first for anything new: tell me the steps and the tools you will use, then wait for my go-ahead.
- Reply to me in simple language. I am not a programmer.
