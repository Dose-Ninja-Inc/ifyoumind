# Human-centered Companion review

The existing Angular Companion opens with “Let’s figure it out.” The three examples fill and focus the question field. Permission remains required before submission. In conversation, a warm surface distinguishes the person’s words from the response. The existing calculator can supply an inline takeaway, with figures and sources available through disclosures. Quick replies use the existing turn history and stay out of the way when the person has a draft.

| Screen | Desktop | 390 px | 320 px |
|---|---|---|---|
| Opening | [Desktop](opening-1280.jpg) | [390 px](opening-390.jpg) | [320 px](opening-320.jpg) |
| Electricity | [Desktop](electricity-1280.jpg) | [390 px](electricity-390.jpg) | [320 px](electricity-320.jpg) |
| Internet | [Desktop](internet-1280.jpg) | [390 px](internet-390.jpg) | [320 px](internet-320.jpg) |
| Membership | [Desktop](membership-1280.jpg) | [390 px](membership-390.jpg) | [320 px](membership-320.jpg) |

Start the loopback preview with `CONVERSATION_PORT=4328 node scripts/assist-conversation-preview.mjs` using Node 22 and the existing compiled Functions. Run `CONVERSATION_PORT=4328 node scripts/verify-conversation-first.mjs` for the nine scripted journeys. The checks cover keyboard selection and disclosure, first-send permission, the unsure reply, free-form correction, clearing, overflow and axe WCAG A/AA checks. [Browser receipt](VERIFICATION.json)

The captures use scripted answers. Real-model quality, assisted-technology testing on a physical device and first-use comprehension with representative people remain for separate review. The existing Linux screenshots are untouched.

The local Angular build and focused lint passed. The existing Firebase demo emulator specs passed on desktop and mobile. Prototype, research consent and visual interactions accounted for 28 cases. Native calculator and context correction accounted for two more. A restricted-shell build initially stopped with an esbuild deadlock. The local one-worker build completed, and the screenshot harness now waits for Angular to render before checking keyboard selection.
