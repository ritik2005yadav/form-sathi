# Submission checklist (Round 2, due 30 Nov, 11:59 pm IST, one submission only)

## 1. Code on GitHub
- [ ] Create a **public** repository on your personal GitHub account, e.g. `form-saathi`.
- [ ] Push:
  ```bash
  cd form-saathi
  git add .
  git commit -m "Form Saathi: voice-first form filling prototype"
  git branch -M main
  git remote add origin https://github.com/ritik2005yadav/form-saathi.git
  git push -u origin main
  ```
- [ ] Test it from a **fresh clone**, exactly like the judges will:
  ```bash
  git clone https://github.com/ritik2005yadav/form-saathi.git /tmp/fs-check && cd /tmp/fs-check
  docker compose up --build
  ```
  Then open http://localhost:3000. You should see the welcome screen, not a default server page.
- [ ] Confirm that no `.env` file is needed and that the top bar shows "AI key not set: using built-in parser".
- [ ] Confirm that `.env` is **not** committed (it is in `.gitignore`).

## 2. Demo video on YouTube
- [ ] Record using `docs/DEMO-VIDEO-SCRIPT.md`. Keep it at **3:00 or less**.
- [ ] Upload as **Public or Unlisted**, and open the link in a private window to check it plays.

## 3. Pitch deck (PDF)
- [ ] Open `docs/pitch-deck.html` and fill in your name, GitHub link and YouTube link on slide 1.
- [ ] Re-export the PDF. In Chrome: open the file, then **Print → Save as PDF**, with layout **Landscape**, margins **None**, and **Background graphics** on. Or run:
  ```bash
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer \
    --print-to-pdf="docs/Form-Saathi-Pitch-Deck.pdf" "file://$PWD/docs/pitch-deck.html"
  ```
- [ ] Before you submit, check these figures in the deck against their sources: NFHS-5 internet use (33% women / 57% men) and NFSA coverage (~80 crore).

## 4. Live link (optional, small bonus)
Only if you want it. It makes the app reachable by anyone on the internet.
- [ ] Host it from your own account, for example on Render: **New → Web Service → connect the GitHub repo → Runtime: Docker**.
- [ ] Set these environment variables:
  - `ADMIN_ENABLED=false`. Required on a public link: it switches off the dashboard, which has no login.
  - `SEED_DEMO=true`.
- [ ] Leave `ANTHROPIC_API_KEY` unset unless you are OK paying for usage by strangers.
- [ ] The host provides HTTPS, which the microphone needs. Open the link on your phone in Chrome and complete one form.
- [ ] Data on free hosting resets on restart. That's fine for a demo.

## Final check before pressing submit
- [ ] GitHub link opens without logging in.
- [ ] `docker compose up --build` works from a fresh clone.
- [ ] Video link plays and is 3:00 or less.
- [ ] PDF opens, and slide 1 has your links.
- [ ] Live link, if you have one, works on a phone.
