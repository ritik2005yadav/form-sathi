# Demo video script (3 minutes or less)

**Goal:** show the product working by voice, in more than one language, end to end. The judges should see that the citizen only speaks and the form fills itself.

## Before you record
- Use Chrome on a laptop, in a quiet room. Open `http://localhost:3000` after `docker compose up`.
- Do one practice run so Chrome has already asked for microphone and location permission.
- Record with QuickTime or OBS, capturing **screen + system audio + microphone**, so the app's voice is heard.
- Restart with fresh sample data first: `docker compose down && docker compose up --build`.
- Use sample details only, not your real Aadhaar or phone number.
- Upload to YouTube as **Unlisted**, then check the link works in a private window.

## Script

| Time | On screen | What you say / do |
|---|---|---|
| 0:00–0:15 | Welcome screen | "This is Form Saathi. In every government office there is a queue of people who can't fill the form. The language is hard, the fields are confusing, and one mistake means a second trip. With Form Saathi, if you can speak, you can apply." |
| 0:15–0:20 | Click **Start** | "There's no typing. I'll just talk to it in Hindi." |
| 0:20–1:20 | Hindi ration card | Say: **"Mujhe ration card banwana hai."** Answer each question naturally: name **"Mera naam Ramesh Kumar hai"** → **"Haan"**; father **"Mohan Lal"**; address **"Makaan 12, Aliganj"**; family **"Paanch log: main, biwi, do bachche aur maa"** (point at the card filling in: *5 people, 2 children*); income **"Mahine ka das hazaar kama leta hoon"** → it confirms ₹10,000 → **"Haan"**; Aadhaar **"Aage"** (skip); phone digit by digit. |
| 1:20–1:40 | Read-back | It reads the form aloud. Say: **"Nahi, aay baarah hazaar hai."** It updates only income to ₹12,000. Say **"Haan"**. Point at the reference number, the SMS receipt and the documents list. Click **Print / save PDF** for 2 seconds. |
| 1:40–2:05 | Click **New form**, then the **ಕನ್ನಡ** chip | Say in one sentence: **"ರಸ್ತೆಯಲ್ಲಿ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ, ಮೂರು ದಿನದಿಂದ."** Point out that the issue type, description and duration filled in from that one sentence. Tap **ಫೋಟೋ ತೆಗೆಯಿರಿ** and add a photo. After submitting, it says how many neighbours reported the same pothole. "Seven languages, three forms: complaint, ration card and pension." |
| 2:05–2:20 | Stay silent for one question | It says "come a little closer and speak". Stay silent again and the big **Yes / No / Skip** buttons appear. "If someone struggles, it never gets stuck. After three tries it flags the field for an operator." |
| 2:20–2:40 | Open `/admin.html` | "Officials see every application, with the photo. Complaints about the same pothole are grouped, so they know what to fix first. And these are our impact numbers, measured live: time to complete, share of answers by voice, share finished without help." Change one status to **Under review**; the SMS to the citizen pops up. |
| 2:40–2:50 | Back to the app | Say: **"Mera form kahan tak pahuncha?"** It reads out the status. |
| 2:50–3:00 | Welcome screen or deck title | "It runs with no API keys: speech is in the browser and understanding is our own parser, so the default path costs nothing per form. We'll pilot it at ward offices and ration shops, where the queue already is. Form Saathi: just speak, we'll fill the form." |

## If something goes wrong while recording
- **The recogniser mishears:** that's fine. Say "nahi" and repeat; the confirmation step is part of the story.
- **There's no Kannada voice on your computer:** the text still shows on screen. Mention "replies are also shown on screen".
- **You're running out of time:** cut the silence demo (2:05–2:20) first.
