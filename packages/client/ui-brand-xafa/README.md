---
description: "XAFA School of Design artwork and product heading for the sidebar and workspace."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-xafa

English | [中文](README.zh.md)

## Summary

The Web composition loads this package in place of `ui-brand-official` under every build profile. It displays the academy logo in the sidebar and the two institutional logos above the product name on the blank workspace.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

The shipped Web composition already mounts this plugin. It takes no configuration and has no Plugins-page toggle; the artwork values are fixed presentation.

### Sidebar brand

The sidebar shows the original academy lockup for the active color scheme without a separate wordmark. The expanded header uses a larger logo; the collapsed rail fits it inside the sidebar toggle.

### Home brand

The school and academy logos sit side by side, school first, above the product heading. A headline supplied by the caller takes precedence. The workspace has no surrounding pane; the composer and workspace controls keep their own materials.

### Replacing the brand

A deployment with another identity can supply `sidebar.brand.mark`, `sidebar.brand.name`, `conversation.hero.brand.mark`, and `conversation.hero.brand.title` instead.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The [browser plugin](src/client/index.ts) registers both sidebar occupants together. Its name occupant suppresses the shell's fallback wordmark. The home heading uses the same localized product name as sign-in.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when the brand surface is not enough. They move from the slots this package occupies to the shell that renders them.

- [ui-sidebar](../ui-sidebar/README.md) — declares `sidebar.brand.mark` and `sidebar.brand.name` and renders their fallbacks.
- [ui-conversation](../ui-conversation/README.md) — owns the home mark and heading slots.
- [ui-brand-official](../ui-brand-official/README.md) — the official occupant set this package replaces in the Web composition.
- [Web client architecture](../../../docs/subsystems/web-client.md) — how browser plugin rows load and register slots.

-----

<a id="model-experience"></a>
## Model Experience

None, as the package contributes browser presentation only; nothing here reaches a model request.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

These limits define how brand presentation is supplied. They are current package constraints, not a brand-design comparison or a task backlog.

- **One occupant set** — alternative presentation belongs in another Cordis package occupying the same slots.
- **The browser title is independent** — `DSH_CLIENT_TITLE` selects title text at build time rather than through a UI slot.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
