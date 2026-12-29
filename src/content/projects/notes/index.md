---
title: "Notes"
description: "A markdown vault on object storage, with an editor, version history and an assistant that can work on your files."
date: "Oct 14 2025"
order: 4
demoURL: "https://notes.mrgb.in"
repoURL: "https://github.com/Ramgopalbhat10/notes"
platform: "Web, installable"
stack: ["TypeScript", "Next.js", "S3", "Redis", "Turso", "Vercel AI SDK"]
stage: "rust"
screenshots:
  - src: "./screenshots/ai.webp"
    alt: "Notes with the file tree on the left, a note with a diagram and code in the middle, and the chat panel on the right"
    caption: "The assistant opens beside the note and takes it as context."
  - src: "./screenshots/preview.webp"
    alt: "Notes preview of a page on hybrid retrieval with a diagram and a code block"
    caption: "Notes are plain markdown, with diagrams and code rendered."
  - src: "./screenshots/edit.webp"
    alt: "The same note open in the block editor"
    caption: "The block editor saves back to markdown."
  - src: "./screenshots/switcher.webp"
    alt: "Quick switcher listing commands, recent notes and files"
    caption: "The quick switcher finds any note from the keyboard."
---

## The problem

Object storage is a cheap, portable home for markdown, but listing and reading it on every page load is slow. Notes should open as fast as local files and still be plain files.

## Design decisions

- **A prebuilt file tree.** The app loads one cached manifest instead of listing the bucket, then fetches each note as you open it.
- **Invalidate, don't expire.** Notes are cached in Redis with no expiry. A write replaces the cached copy, so freshness never depends on a timer.
- **Skip the request when nothing changed.** If the browser's copy matches the manifest, the note opens without a network call.
- **One write path.** The editor, the API and the assistant's tools share the same save logic, so caching and version history stay correct whichever one makes the change.

## What it does

- Edits and previews markdown, including Mermaid diagrams.
- Keeps the latest five versions of each note, with rollback.
- Lets the assistant create, edit, move and restore notes when you allow it.
- Installs as a progressive web app.
- Signs in with GitHub, with an API key for other apps.
