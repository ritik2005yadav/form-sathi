# Form Saathi: just speak, we'll fill the form

A voice-first assistant that fills government forms through a conversation, in **7 languages: हिंदी, ಕನ್ನಡ, தமிழ், తెలుగు, বাংলা, मराठी and English**, including mixed speech like Hinglish, and Bhojpuri words understood through Hindi. The citizen never sees or types into the form. They answer simple questions, the way they would answer the official at the counter, and the completed form appears with a reference number and an SMS receipt.

**Demo video:** https://youtu.be/OZJd5S_p9Ak

Track: **Civic services**. Prototype forms: **Civic complaint** (with photo), **Ration card application** and **Old-age pension application**.

![Hindi ration card filled by voice](docs/screenshots/2-ration-hindi-submitted.png)

| | |
|---|---|
| ![Welcome](docs/screenshots/1-welcome.png) | ![Complaint in English](docs/screenshots/3-complaint-english.png) |
| ![Printable form](docs/screenshots/4-printable-form.png) | ![Officer dashboard](docs/screenshots/5-officer-dashboard.png) |

## Run it

```bash
docker compose up --build
```

Open **http://localhost:3000** in **Chrome or Edge**, then click **Start** and allow the microphone (location is optional).

- No API keys and no `.env` file are needed. The app starts and works fully without them.
- Optional: copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY` to turn on the AI fallback parser. Without a key, the top bar shows "AI key not set: using built-in parser".
- The officer dashboard is at **http://localhost:3000/admin.html**.

Without Docker (Node 20+):

```bash
npm ci
npm start        # http://127.0.0.1:3000
npm test         # parser unit tests
```

> Voice input uses the browser's built-in speech recognition. It works on `localhost` or HTTPS, in Chrome or Edge. In other browsers the same conversation works by typing or tapping the buttons.

## Try this demo

1. Click **Start**. Say: *"Mujhe ration card banwana hai"*.
2. Answer naturally: *"Paanch log: main, biwi, do bachche aur maa"*, *"Mahine ka das hazaar kama leta hoon"*.
3. When it reads the form back, correct a field by voice: *"Nahi, aay baarah hazaar hai"*.
4. Confirm. You get a reference number, an SMS receipt (simulated), a printable form and a list of documents to bring.
5. Ask *"Mera form kahan tak pahuncha?"* to hear the status.
6. Switch to ಕನ್ನಡ and say *"ರಸ್ತೆಯಲ್ಲಿ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ, ಮೂರು ದಿನದಿಂದ"*. The issue type, description and duration fill in from that one sentence.
7. Try the other languages: *"எனக்கு ரேஷன் கார்டு வேணும்"* (Tamil), *"రోడ్డు మీద పెద్ద గుంత ఉంది"* (Telugu), *"রাস্তায় বড় গর্ত হয়েছে"* (Bengali), *"रस्त्यावर मोठा खड्डा आहे"* (Marathi).

## Languages

| Language | Speech locale | Offered automatically when GPS is in |
|---|---|---|
| हिंदी Hindi (and Bhojpuri words) | hi-IN | UP, Bihar, MP, Rajasthan, Delhi and other Hindi-speaking states |
| ಕನ್ನಡ Kannada | kn-IN | Karnataka |
| தமிழ் Tamil | ta-IN | Tamil Nadu |
| తెలుగు Telugu | te-IN | Telangana, Andhra Pradesh |
| বাংলা Bengali | bn-IN | West Bengal, Tripura |
| मराठी Marathi | mr-IN | Maharashtra |
| English | en-IN | elsewhere, or by choice |

Every question, help line, confirmation and receipt exists in all 7 languages, and a test fails if one is missing. The parser understands each language's numbers ("பத்தாயிரம்", "పది వేలు", "দশ হাজার", "दहा हजार"), spoken digits, yes/no, durations, family words and form keywords. Translations live in `shared/i18n/`; adding a language means adding one file there.

## What it does

| Step | How |
|---|---|
| Understands what you need | Intent detection from free speech ("ration card", "gaddha", "paani nahi aa raha", "ಗುಂಡಿ") picks the right form. |
| Speaks your language | Language is detected from the script and cue words of each answer. GPS only *offers* the local language ("ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಲು 'ಕನ್ನಡ' ಅಂತ ಹೇಳಿ") and never forces it, because a Hindi speaker in Hyderabad should not be switched to Telugu. Say a language name ("Hindi", "हिंदी", "తెలుగు") at any point to switch, and the last question is repeated in that language. Marathi and Hindi share a script and are told apart by common words. Chips let you switch anytime. |
| One question at a time | Each form is a template (`shared/forms.js`). Every field has a plain-language question and a help line in three languages. The form is never shown as a form. |
| Everyday answers become form values | "das hazaar" → ₹10,000 · "paanch log: main, biwi, do bachche, maa" → 5 members · "teen din se" → 3 days · "nau aath chaar…" → digits · "ಹತ್ತು ಸಾವಿರ" → ₹10,000 (`shared/nlu.js`) |
| Fills what it already knows | GPS gives the city, district and state (offline lookup, no map API). The first sentence can pre-fill several fields. |
| Confirms what matters | Names, money, phone and Aadhaar numbers are read back for a yes/no. Any answer the recogniser was unsure about (confidence below 0.6) is confirmed too. |
| Noise, silence and accents | Live mic level meter. Silence → "come a little closer". Loud but empty audio → "it's noisy, hold the phone closer". After two failures, large Yes / No / Skip buttons appear. After three failures on one field, it is flagged "operator help needed" and the conversation moves on. Spelling variants (paanch/panch/पाँच/ಐದು) are normalised. |
| Read-back and voice corrections | The whole form is read aloud. "Nahi, income baarah hazaar hai" updates only that field. |
| Proof of filing | Reference number (FS-YYYY-NNNNN), SMS text (simulated), a printable bilingual form (`/receipt.html`), documents to bring, and a voice status check. |
| Neighbours' reports count | When a complaint matches earlier reports of the same issue at the same place, the citizen hears "N other people reported this too; your complaint has been added to theirs", and the officer sees "N similar reports". |
| Photo for complaints | One tap opens the phone camera. The photo is shrunk to about 800px in the browser and attached to the complaint, the dashboard and the printed form. |
| Status updates | When an officer changes the status, the citizen gets an SMS in their own language (simulated), and the printed form shows the full status history. |
| Officer dashboard | All applications, status updates, operator flags, **duplicate clustering**, and **impact numbers** (median time to complete, share of answers given by voice, share finished without operator help, retries per form), plus CSV export. |
| Help for older users | **Repeat** replays the last question, and **Speak slower** slows the voice down. Both are always one tap away. A **Share on WhatsApp** button sends the receipt to family. |

## Privacy and safety

- **Aadhaar:** only the last four digits ever leave the browser (`XXXX-XXXX-1234`). The server rejects a full Aadhaar number, and it is never read aloud in full.
- **Phone numbers** are masked in every API response, the dashboard and the printed form.
- Microphone and location are used only after the citizen clicks Start, and location is optional.
- Strict security headers (CSP, no framing). Request bodies are size-limited and every field is validated server-side against its template.
- The Docker port is published on `127.0.0.1` only.

### Before a public launch
The officer dashboard and its `/api/admin/*` routes have no login in this prototype. On any public deployment, set `ADMIN_ENABLED=false` to switch them off. A real launch would put them behind authentication for officials.

## What it depends on, and what happens if it fails

| Dependency | Used for | If it gets costly or stops working |
|---|---|---|
| Browser Web Speech API (Chrome/Edge) | Speech recognition | Typing and tap buttons keep the whole flow working. Could swap to Bhashini (government, free) or Sarvam AI. |
| Browser speechSynthesis | Speaking replies | Every reply is also shown on screen in large text. |
| Built-in rule parser (`shared/nlu.js`) | Understanding answers | Runs offline in the browser, at zero cost. This is the default path. |
| Claude API (optional, `ai.js`) | Fallback for answers the parser can't understand | Off by default. If the key is missing, the quota runs out, or the API is down, the app falls back to asking again and then flagging for an operator. AI output is re-parsed by the rule parser, so it can never write an unexpected field shape. |
| SMS gateway | Receipt SMS | Simulated in the prototype (logged on the server and shown on screen). |

## Project layout

```
server.js          Express server: API, validation, masking, SMS mock, dashboard data
ai.js              Optional Claude fallback parser (only with ANTHROPIC_API_KEY)
store.js           JSON-file store for applications (data/applications.json)
seed.js            Fictional sample applications for the dashboard
shared/forms.js    Form templates and every sentence in Hindi, Kannada, English
shared/i18n/       Tamil, Telugu, Bengali, Marathi packs and their matching keywords
shared/nlu.js      Rule-based understanding: numbers, digits, yes/no, durations, family, intent, corrections
shared/format.js   Values back to words for the screen, speech and print
public/js/app.js   The conversation engine (state machine, retries, confirmations, read-back)
public/js/voice.js Speech recognition, speech output, mic level meter
public/js/geo.js   Offline GPS → city/district/state/language
public/admin.html  Officer dashboard
public/receipt.html Printable filled form
test/              Parser and language tests (node --test), including a check that every language is complete
docs/              Pitch deck (HTML + PDF), demo video script, submission checklist, screenshots
```

## Prototype limits (planned for the finale build)

- Three forms. New forms are just new templates in `shared/forms.js`; the pension form reuses the ration form's fields, so it needed only two new questions.
- Submission and SMS are simulated. There is no real portal integration yet.
- Aadhaar is spoken or skipped. Reading it from a photo of the card is planned.
- Phone-call (IVR) and WhatsApp voice-note channels are planned.
