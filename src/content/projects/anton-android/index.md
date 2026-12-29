---
title: "Anton for Android"
description: "A native Android client for Anton, for answering questions, approving plans and following work away from the desk."
date: "Oct 30 2026"
order: 2
repoURL: "https://github.com/Ramgopalbhat10/anton-mobile"
platform: "Android"
stack: ["Kotlin", "Jetpack Compose", "Server-sent events"]
stage: "plum"
device: "phone"
screenshots:
  - src: "./screenshots/tasks.webp"
    alt: "Tasks screen grouped into Needs you, Working and Idle"
    caption: "Tasks are grouped by state, with what needs you first."
  - src: "./screenshots/thread.webp"
    alt: "Thread screen with a reply, five changed files and an open pull request"
    caption: "A thread shows the reply, the changed files and the pull request."
  - src: "./screenshots/plan.webp"
    alt: "Thread screen with a three-step proposed plan and an Approve and build button"
    caption: "Plans can be approved from the phone."
  - src: "./screenshots/inbox.webp"
    alt: "Inbox screen with a plan to approve, a question and finished work"
    caption: "The inbox collects questions, plans and results."
  - src: "./screenshots/changes.webp"
    alt: "Changes screen with an expanded diff and four more files"
    caption: "Diffs are readable without leaving the app."
---

## The problem

Agents finish, stall and ask questions while you are somewhere else. The phone app covers those moments, and leaves the terminal and the editor to the web.

## Design decisions

- **Small by design.** The interface is built directly in Jetpack Compose with no UI library. The release APK is about 1.65 MB.
- **One request per screen.** The server exposes a mobile API that returns trimmed lists and a whole task in one call.
- **Live, but only while visible.** Updates arrive over the same event stream as the web app, and observers stop when a screen leaves the foreground.
- **Credentials go to one place.** The access token is sent only to the configured server's exact origin, and redirects are checked on every hop.

## What it does

- Lists tasks by state and shows each thread with its steps, files and pull request.
- Answers questions, approves plans and stops a running reply.
- Starts new tasks with a repository, branch and model.
- Shows projects with their coordinator and threads.
