---
title: "Chat"
description: "A personal AI chat app built to open instantly, with streaming replies, web search and file attachments."
date: "Dec 17 2025"
order: 3
demoURL: "https://chat.mrgb.in"
repoURL: "https://github.com/Ramgopalbhat10/mrgb-chat"
platform: "Web"
stack: ["TypeScript", "TanStack Start", "Vercel AI SDK", "Turso", "Redis"]
stage: "green"
screenshots:
  - src: "./screenshots/diagram.webp"
    alt: "Chat conversation about hybrid search with a rendered flow diagram and a comparison table"
    caption: "Diagrams and tables render inside the reply."
  - src: "./screenshots/code.webp"
    alt: "Chat conversation with a highlighted TypeScript function and an explanation"
    caption: "Code replies are highlighted, and can be copied or downloaded."
  - src: "./screenshots/new.webp"
    alt: "Empty Chat page asking What can I help you with, with buttons to attach a file, select a model or search the web"
    caption: "A new chat starts with files, model choice and web search in reach."
---

## The problem

I wanted one chat app where I choose the model, own the history, and never wait for a conversation list to load.

## Design decisions

- **Local first, then the network.** Conversations are kept in the browser's IndexedDB. Redis holds previews on the server, and Turso is the durable store.
- **Changes show immediately.** Renaming, starring and deleting update the interface before the server confirms.
- **Replies are more than text.** Mermaid diagrams, tables and code render in the conversation as part of the reply.

## What it does

- Streams replies from the model you pick.
- Searches the web when you turn it on, and shows how many sources it used.
- Accepts images and PDFs.
- Branches a conversation from any point.
- Shares a whole conversation or a single response.
