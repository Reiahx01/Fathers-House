# Security

## What the site does with data
- No accounts, cookies, analytics or server. Nothing a visitor types is sent anywhere.
- Journal entries and choices are kept in the visitor's own browser (`localStorage`, keys prefixed `fh:v1:`), and can be downloaded as a text file.
- Videos load from `youtube-nocookie.com` only when the visitor taps "Watch".

## Protections in place
- A strict Content-Security-Policy: scripts and styles from this site only, frames only from youtube-nocookie.com, no inline scripts.
- No HTML string injection anywhere; a CI check fails the build if any appears.
- All content is schema-validated and checked against a public-source allowlist before it renders.

## Reporting a problem
Please use GitHub's **private vulnerability reporting** on this repository (Security → Report a vulnerability), or contact the maintainer directly. Please don't open a public issue for security problems.
