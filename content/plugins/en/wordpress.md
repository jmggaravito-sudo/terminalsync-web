---
name: WordPress
logo: /plugins/wordpress.svg
category: marketing
status: available
tagline: "Blog posts that sound like you, drafted straight into your site."
description: "Bundles the WordPress connector (drafts and publishes posts and pages on your WordPress site through the REST API) with Brand Voice (extracts your writing voice from 3–5 real samples and applies it to every post it drafts), so the post that lands on your site is written in your voice instead of generic AI tone — and saved as a draft until you say publish."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: wordpress
skillSlugs: ["brand-voice"]
---
## When to use

- Your business site runs on WordPress and the blog is the thing that always slips: "we should post about that" never turns into a post.
- Every draft the AI writes for you sounds like generic AI wearing your name, and you fix it by hand before anything goes up.
- You know exactly what your writing sounds like — short sentences, a particular way of opening, things you would never say — but you've never written it down anywhere the agent can use.
- You want posts drafted into your site as drafts, and published only when you say so.

## What it does

Bundles two pieces that reinforce each other, in one install:

- **WordPress (the connector)** speaks the WordPress REST API with an application password (never your real login): it drafts a post or page and saves it to your site — its documented asks include *"draft a short post announcing our new home-delivery service"*, *"Write a 300-word post about why we switched to eco-friendly packaging, and save it as a draft"*, *"Publish the draft about the holiday hours"* and *"Draft three blog title ideas about our winter menu"*. Publishing is gated behind a confirmation step in the desktop, and you stay in control of what goes live.
- **Brand Voice (the skill)** takes 3–5 samples of your own writing and extracts a concrete voice profile — sentence rhythm, vocabulary, how you open and close, what you never say — then applies it to the post it drafts. It asks for the samples before writing in your name, and it points at the specific lines of a draft that sound like generic AI instead of you. If it's handed writing from a real person who didn't give it to you, it refuses to imitate them.

**A real example:** *"Draft a post about our new delivery service — friendly tone."* The skill turns "friendly tone" into your actual voice (from the samples you gave it), the connector saves the post as a draft on your site, and you review it there before it goes live.

## How to use

1. Install the Plugin and connect your WordPress site — site address, username, an application password you create in Users → Profile, and your author id.
2. Paste 3–5 samples of your own writing (past posts, client emails, your newsletter). The skill asks for them before writing in your name — it won't guess your voice.
3. Ask for the post. The draft lands on your WordPress site, in your voice.
4. Review it on your site, fix anything the drift notes flagged, and publish when it reads like you.

## Why the bundle works

The skill alone hands you a post in your voice that you then have to carry into WordPress by copy-paste; the connector alone drafts into your site whatever tone you ask for — including generic AI tone, which is exactly what makes a blog go silent. Together: the voice is written down before the post is drafted, and the draft is already in the place it will be published from. No transcription step between "the agent wrote it" and "it's on my site".

## Limits

- **The voice profile comes from samples you paste.** This pack does not claim the agent reads your site's publishing history on its own to learn your voice — bring the samples; the skill's own rule is to ask before writing in your name.
- **Publishing is a decision.** A draft stays a draft until you publish it; the connector's desktop publish step asks for confirmation, and that gate is the connector's, not something this pack adds. What goes live on a public site is your call.
- The skill writes copy; it does not do keyword research, SEO scoring, or hosting/technical site work — the connector manages posts and pages, not your theme, plugins or infrastructure.
- The connector connects to one WordPress site with the credentials you give it, and it can do with your site what that user can — revoke the application password from your profile at any time.
- The skill refuses to imitate a specific real person from material that person did not hand you — samples of someone else's writing are not a voice you can borrow.
