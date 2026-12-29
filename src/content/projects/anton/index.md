---
title: "Anton"
description: "A self-hosted coding agent. Describe an outcome, and it works on its own branch in a sandbox, then opens a pull request."
date: "Sep 30 2026"
order: 1
repoURL: "https://github.com/Ramgopalbhat10/anton-v2"
platform: "Web, self-hosted"
stack: ["TypeScript", "React", "Flue", "SQLite", "Modal", "Docker"]
stage: "indigo"
screenshots:
  - src: "./screenshots/board.webp"
    alt: "Anton project board with threads in To do, Needs you, Working, Ready for review and Done, next to the coordinator chat"
    caption: "A coordinator splits a goal into threads and runs them in parallel."
  - src: "./screenshots/review.webp"
    alt: "Anton reviews page showing a pull request brief with risk level, claims checked and a review form"
    caption: "Reviews check what a pull request claims against what the diff shows."
  - src: "./screenshots/home.webp"
    alt: "Anton home page with a task box, a question waiting for an answer and running tasks in the sidebar"
    caption: "Start a task, or answer the one that is waiting on you."
  - src: "./screenshots/inbox.webp"
    alt: "Anton inbox with a question about naming a database table and two suggested answers"
    caption: "Questions, plans and failures arrive in one inbox."
  - src: "./screenshots/task.webp"
    alt: "Anton task page with an answer containing a table and code, and a list of panels on the right"
    caption: "Each task keeps its changes, terminal, files and browser beside the conversation."
---

## The problem

A coding agent is only useful if you can leave it alone. That means giving it a real machine to work on, keeping credentials away from that machine, and knowing when it needs a decision from you.

## Design decisions

- **Credentials stay off the machine.** The agent can run anything in its sandbox, so git credentials never reach it. Pushes go through the git host's API instead.
- **Reading is free.** Viewing or reading a task never starts a sandbox. The agent reads from a repository snapshot until its first command or change, because sandboxes cost money and time.
- **Providers are replaceable.** Every outside service sits behind a port. Tasks can run in Modal sandboxes, Docker containers or local folders, on a choice of model providers.
- **Pages follow events.** The interface updates from server events, with polling only as a slow safety net.

## What it does

- Runs every task on its own branch and in its own workspace.
- Investigates and proposes a plan before changing anything, when you ask for one.
- Coordinates larger work as a project, with parallel threads and one place to steer them.
- Opens pull requests, follows their checks and asks a separate agent for a review.
- Drives a browser or a desktop, which you can watch or take over.
