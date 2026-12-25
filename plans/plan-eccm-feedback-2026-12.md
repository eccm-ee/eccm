# Plan: eccm.ee after the December feedback

Written 2026-12-25 from Tarmo's mails of 15 and 17 December and Maria's of 17 December. Every problem below
has a proposed answer and a verdict: **do**, **ask** (a question for Maria and Tarmo, with options) or **not
now** (with the reason). Nothing is built until the owner has read it.

## 1. Making a series means typing every event again (Tarmo)

*"Tee koopia / Duplicate event, võibolla "Muuda" nupu kõrval ja samuti sündmuste listis, mis admin lehel avaneb"*

Problem: there is no copy. A series of six concerts is six full forms in two languages.

Proposal, **do**: a Copy button beside Edit on the event page and in every row of /edit/events. It opens the
new-event form already filled from the original: both languages, venue, series, credits, logos, picture,
links, contact. The date and time are left empty and the slug is made again from the title, so a copy cannot
publish over the original. The copy is a draft until saved as published. No new table: the form is the
existing new-event form with values in it.

## 2. A picture already uploaded can only be picked by its file name (Tarmo, Maria)

*"pildi lisamiseks on kirjas "Or one already here, by file name". Kasutajal on päris tülikas seda faili nime välja
uurida."* Maria: *"pilte oleks võimalik korduvkasutada ... Pildifailide suurus võiks kindlasti olla kuskil kirjas."*

Problem: reuse works, but only for whoever knows the name. The size of a file is stored (`media.bytes`,
width and height) and shown nowhere.

Proposal, **do**: a picture picker in the event and news forms, beside the dropzone. It opens a grid of
every uploaded picture, newest first, with a search box over the file name and the events that use it.
Each tile shows the picture, its name, its pixel size and its file size. A click puts it in the form;
the file name field goes. No separate media page (the owner, 2026-12-25: picker only).
Under the dropzone one line says what to upload: the longest side and the largest file the site
wants, so nobody has to guess.

Tarmo's side question, answered in the reply rather than built: a news item has one picture, picked the
same way as an event's, and the body takes no pictures in the text. Its size is never the editor's
concern: every picture is scaled by the site to the place it is shown.

## 3. Every event says "Küsi 5565 5596, eccm.ee" (Tarmo)

*"Kust ta need võtab? ... lisainfo kontakti väljasid ma ei näe. aga võiks (email ja telefon, valikulised)."*

Problem: the line is a constant in the code (`src/render/event.mjs`, `CONTACT`), the same number on every
event. It is Maria's phone (the Our Land press release gives it as hers), so every partner's event sends
its questions to her.

Proposal, **do**: two optional fields on the event, Contact phone and Contact e-mail, in one migration. An event
with either shows its own; an event with neither shows ECCM's default, Maria's phone as now and info@eccm.ee
(decided 2026-12-25).

## 4. A place for longer writing (Tarmo)

*"võiks olla juures alajaotus "Artiklid/Kirjutised", sarnane nagu Uudised praegu"*, for instance about the
Kasemets record. Maria: long articles go to ECCM's Substack.

Tarmo again, in his note on what VÄIN is for (10 December): *"You have something written to publish and share,
for example I will have an article coming up about Udo Kasemets ... Once Mirje mentioned that she would like to
put somewhere up a full text of a cut article ... publishing articles through the new ECCM home page is missing
but I believe it is not hard to add it + automatic notifications through the app/web platform."*

Problem: there are now two writers waiting (Tarmo on Kasemets, Mirje's uncut text) and nowhere on ECCM's own site
to put them; Substack is Maria's channel, not the archive of record, and a Substack post reaches no VÄIN user.

Proposal, **open for feedback** (the owner, 2026-12-25), the options to put to Maria and Tarmo:

- **A, an article is a kind of news item.** One checkbox on the news form; articles get their own list at
  /et/artiklid and /en/articles, an author line, and no picture limit in the text beyond the one at the top.
  The same item can be posted to Substack by hand with a link back. Small: one column and one list.
- **B, Substack only.** Nothing built; the site's news links out.
- **C, a separate section** with its own table. More than the need.

## 7. Nothing on the site tells anyone when it publishes (Tarmo)

*"Drawing attention to upcoming events for exactly targeted audience who actually care"*, and *"automatic
notifications"* for articles.

Problem: eccm.ee had its own notices to phones and dropped them on 2026-11-06 (`archive/notices.md`); since then
a new event or article reaches people only by the newsletter. v2in already sends to both the browsers subscribed
at v2in.stream and the VÄIN app (Firebase topic `v2in_notification`).

Proposal, **open, to discuss** (the owner, 2026-12-25): a checkbox "Tell VÄIN" on the event and news forms, off by default. On publish the Worker
sends one line and the page's address to a token-guarded route on v2in, which fans it out to both. No
subscriptions kept on this side, so nothing of the removed notices comes back. The token is a secret on both
sides. Whether ECCM wants its site to notify through VÄIN at all is the team's call, see v2in's plan section 0.

## 5. The menu is the old site's accidental shape (Maria)

Maria proposes: Sündmused; About instead of ECCM, with the members on their own page; News with Media and Open
Calls under it; Tallinn 1965 with Stuudio and Raadio; Projects with NAN and Ulysses.

Problem: the menu is six flat items, two of which (NAN, Ulysses) are projects and one (Konkursid) is a kind of
news. The menu is already edited from the database, so the change is mostly content.

Proposal, **ask** Maria, with A as the recommendation (the owner, 2026-12-25):

- **A, flat menu of five, no drop-downs (recommended).** Sündmused, Meist, Uudised, Tallinn 1965, Projektid. Each
  of the last four is a page that lists its own parts with a line and a picture each. Works the same on a
  phone, nothing hidden behind a hover.
- **B, drop-down submenus.** The same five, each opening its parts. More clicks on a phone and a new piece of
  the design system.
- **C, keep the menu, only merge Konkursid into Uudised.** The smallest change.

In every case the old addresses keep working through the redirect table, and Open Calls becomes a tag on news
rather than a page of its own, so a call is posted once and appears in both places. The members' page needs
texts and pictures from Maria.

## 6. Funders' logos on the front page, and new logos on events (Maria)

*"Avalehel peaks olema veel kultuuriministeeriumi ja kulka logod ... sündmustele peaks saama lisada ka uusi logosid."*

Problem: the first is missing; the second already works but was not found. A new logo is uploaded on
/edit/partners and then picked in the event form's Logos row.

Proposal, **do**: the Ministry of Culture's and Kulka's marks, from the two official pages Maria named, in the
footer beside Tallinn's and Ulysses', so they are on every page and not only the front (decided 2026-12-25).
For event logos, the picker gets an "Upload a new logo" link that opens the Logos page in a new tab, so the
form is never left; when the form's tab is visible again the picker fetches the logo list and adds new ones,
ticks and typing kept.

## Order

1 Copy, 3 Contact and 6 Logos are small and can ship in one pass. 2 the picture picker is the largest and
comes next. 4 and 7 wait for the team's answer to Tarmo's question about VÄIN, 5 for Maria's.
