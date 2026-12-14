# Everyday Companion review

Before captures are from the verified `1b3bde5c` checkpoint. After captures use the same local scripted journeys.

| Screen | Desktop | 390 px | 320 px |
|---|---|---|---|
| Opening | [Before](../human-centered-experience/opening-1280.jpg) · [After](opening-1280.jpg) | [Before](../human-centered-experience/opening-390.jpg) · [After](opening-390.jpg) | [Before](../human-centered-experience/opening-320.jpg) · [After](opening-320.jpg) |
| Electricity | [Before](../human-centered-experience/electricity-1280.jpg) · [After](electricity-1280.jpg) | [Before](../human-centered-experience/electricity-390.jpg) · [After](electricity-390.jpg) | [Before](../human-centered-experience/electricity-320.jpg) · [After](electricity-320.jpg) |
| Internet | [Before](../human-centered-experience/internet-1280.jpg) · [After](internet-1280.jpg) | [Before](../human-centered-experience/internet-390.jpg) · [After](internet-390.jpg) | [Before](../human-centered-experience/internet-320.jpg) · [After](internet-320.jpg) |
| Membership | [Before](../human-centered-experience/membership-1280.jpg) · [After](membership-1280.jpg) | [Before](../human-centered-experience/membership-390.jpg) · [After](membership-390.jpg) | [Before](../human-centered-experience/membership-320.jpg) · [After](membership-320.jpg) |

Start the demo with `CONVERSATION_PORT=4329 node scripts/assist-conversation-preview.mjs` under Node 22, using the existing compiled Functions. Verify by running `CONVERSATION_PORT=4329 node scripts/verify-conversation-first.mjs`.

Nine scripted journeys passed across all three widths. Three additional opening audits found zero axe WCAG A/AA violations or horizontal overflow and confirmed a 44 px consent label. Keyboard example selection, consent recovery, unsure replies, calculator disclosure, correction and focus after clearing were checked. The internet correction retains the calculator’s $120/year result. The membership conversation keeps the limits on offer and benefit evidence visible. [Scripted journey receipt](VERIFICATION.json)

Local Chrome 158 exposes speech recognition and a local-processing flag. The browser reports microphone permission as `prompt`. Recognition was never started, no audio was captured, and language-pack availability and cross-browser behavior remain unverified. The existing text field can receive ordinary text entry, including operating-system dictation if users already have it enabled. OS dictation was not exercised, and its processing location depends on device settings. No in-app microphone control was added.

These scripted journeys leave real-model quality, hands-on assistive technology checks and independent first use by an older adult unverified.
