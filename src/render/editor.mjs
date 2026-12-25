// editor.mjs: the editor's pages, in English since 2026-10-02 ("convert all admin pages to english only"), on the site's own chrome and
// stylesheet: the form for one event, the form for one text page (since
// 2026-09-28, asked as "page from d1 and with edit?"; its list
// went the same day, asked as "rm edit/pages page", since the menu's pages
// are a fixed set reached from their own Muuda buttons; the events list went
// the same evening, asked as "rm https://eccm.positron.studio/edit/events page.
// only events themselves are access ppoint to edit", so an event is reached
// from its own Muuda button; the Add button and /edit/events/new were asked
// away 2026-09-29 and the form for a new event is back since 2026-11-06,
// reached from /admin) and the page that says a thing is not there. The event form is
// public/edit.html's form grown to the schema (plans/plan-eccm-cms-step-1.md
// section 2): the shared facts first, then the two languages side by side
// where the frame allows it, then the credits as one line per role, then
// publishing. The page form is the same form with nothing a page lacks: the
// two titles and slugs, publishing, the two texts. Native fields with visible
// labels, no placeholder as a label, no script; the server validates and
// answers in words (src/editor.mjs). What the whole editor is meant to become
// is plans/plan-eccm-cms.md section 8.
import { html, raw } from './html.mjs';
import { page } from './chrome.mjs';
import { dateShort, clock } from './dates.mjs';
import { partnerPicker } from './partners.mjs';
import { thumbImg } from './pic.mjs';
import { CONTACT } from './event.mjs';

// a blank credit block, the one the form shows when an event has none and the one Add credit adds
export const BLANK_CREDIT = () => ({ role_key: '', label_et: '', label_en: '', people: '', orgs_et: '', orgs_en: '' });

export const STATUSES = [['draft', 'Draft'], ['published', 'Published']];
export const eventPath = (lang, slug) => (lang === 'et' ? `/et/sundmused/${slug}` : `/en/events/${slug}`);

const fmtClock = new Intl.DateTimeFormat('et', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit' });
const fmtStamp = new Intl.DateTimeFormat('et', { timeZone: 'Europe/Tallinn', day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
// updated_at is UTC text, 'YYYY-MM-DDTHH:MM:SSZ'
export const tallinnClock = (utc) => fmtClock.format(new Date(utc)).replace(':', '.');
const tallinnStamp = (utc) => fmtStamp.format(new Date(utc)).replace(/(\d+):(\d+)$/, '$1.$2');

const opts = (options, value) => options.map(([v, label]) => html`<option value="${v}"${String(v) === String(value ?? '') ? raw(' selected') : ''}>${label}</option>`);
export const field = ({ id, label, hint, err, control, cls = '' }) => html`<div class="field${cls ? ' ' + cls : ''}">
        <label for="${id}">${label}</label>
        ${control}
        ${err ? html`<p class="hint err">${err}</p>` : hint ? html`<p class="hint">${hint}</p>` : ''}
      </div>`;
export const input = (id, name, value, attrs = '') => html`<input id="${id}" name="${name}" value="${value ?? ''}"${raw(attrs)}>`;
// a choice of a few as native radio buttons in a row, each with its label (asked 2026-09-28: "make it radiobutton
// [ Mustand | Avaldatud ]", then "make classic horiz radions (o) () instead of radiobuttons"); a fieldset with the
// field's look, its legend where the label sits
export const segment = (name, options, value) => html`<div class="radios">${options.map(([v, label]) => html`<label><input type="radio" name="${name}" value="${v}"${String(v) === String(value ?? '') ? raw(' checked') : ''}> ${label}</label>`)}</div>`;
export const group = ({ label, hint, err, control }) => html`<fieldset class="field">
        <legend>${label}</legend>
        ${control}
        ${err ? html`<p class="hint err">${err}</p>` : hint ? html`<p class="hint">${hint}</p>` : ''}
      </fieldset>`;
// one language's fields, in two parts: the title and the slug open the form, the text sits under Text
// (asked 2026-09-28: "move pealkiri and slug to their own section, first"); the event form and the page
// form share it, v being either form's values and err its error lookup
const langBlock = (v, err, lang, name, tLabel, sLabel, bLabel, part) => html`<section lang="${lang}">
        <h3 class="field-name">${name}</h3>
        ${part === 'body' ? '' : field({ id: `f-title-${lang}`, label: tLabel, err: err(`title_${lang}`), control: input(`f-title-${lang}`, `title_${lang}`, v[lang].title) })}
        ${part === 'body' ? '' : field({ id: `f-slug-${lang}`, label: sLabel, err: err(`slug_${lang}`), hint: lang === 'et' ? 'Leave empty to derive it from the title. Lowercase a to z, digits and hyphens.' : 'Leave empty to derive it from the title.', control: input(`f-slug-${lang}`, `slug_${lang}`, v[lang].slug, ' spellcheck="false"') })}
        ${part === 'head' ? '' : field({ id: `f-body-${lang}`, label: bLabel, err: err(`body_${lang}`), hint: lang === 'et' ? 'A blank line starts a paragraph, a line starting with ## is a heading, **text** is bold, [words](https://…) is a link.' : 'A blank line starts a paragraph, a line starting with ## is a heading.', control: html`<textarea id="f-body-${lang}" name="body_${lang}" rows="18">${v[lang].body}</textarea>` })}
      </section>`;
// the series as a dropdown of the series table's rows and a field for a new one beside it (asked 2026-11-13: "why
// not have dropdown and optional textfield on edit event/page?"); a typed name wins over the dropdown on save
// (src/series.mjs resolveSeries). none: the page form's hint, given with a None option first for a page with no series
const seriesFields = (v, err, series, none = '') => html`<div class="field-row">
        ${field({ id: 'f-series', label: 'Series', err: err('series'), hint: none, control: html`<select id="f-series" name="series">${opts((none ? [['', 'None']] : []).concat(series.map((r) => [r.key, r.name_en === r.name_et ? r.name_en : `${r.name_en} (${r.name_et})`])), v.series)}</select>` })}
        ${field({ id: 'f-series-new', label: 'New series', hint: 'Or type a new one', control: input('f-series-new', 'series_new', v.series_new) })}
      </div>`;
// the two texts keep one height: a drag on either resizes the other (asked 2026-09-28: "when resizing textarea in one col, other height should change too")
const SAME_HEIGHT = `      const tas = [...document.querySelectorAll('.langs textarea')];
      const ro = new ResizeObserver((entries) => { for (const en of entries) { const h = en.target.offsetHeight; for (const t of tas) if (t !== en.target && t.offsetHeight !== h) t.style.height = h + 'px'; } });
      tas.forEach((t) => ro.observe(t));`;

// what the detector gave, in one line under the picture: the scheme's mode, its ground and its accent; the same
// words from the stored row and from the browser's reading
const say = (s) => `${s.mode === 'dark' ? 'Dark' : 'Light'} scheme, ground ${s.ground}${s.accent ? `, accent ${s.accent}` : ''}.`;
const schemeSay = (json) => { try { return say(JSON.parse(json)); } catch { return ''; } };
// the picture field's script: a chosen or dropped file is shown at once and read with public/scheme.mjs, and the
// reading goes into the hidden field the save stores on the media row; a picture already on the event with no
// scheme yet is read the same way on load, so opening and saving an old event gives it one
// read: false for a form whose picture takes no colours (the news, asked 2026-11-13: "do not extract color bg for
// news items"): the file is still shown at once and the zone still lights on a drag, and nothing is read
const pictureScript = (read = true) => `${read ? `      const { read, contract } = await import('/scheme.mjs');
      const say = ${say.toString()};
` : ''}      const fig = document.querySelector('.edit-pic'), img = fig.querySelector('img'), out = document.getElementById('scheme-say');
      const field = document.querySelector('[name="image_scheme"]'), file = document.querySelector('[name="image_file"]');
      const reading = ${read ? 'async (el) => { await el.decode(); const { r, s } = read(el); const c = contract(r, s); field.value = JSON.stringify(c); out.textContent = say(c); }' : 'async () => {}'};
      file.addEventListener('change', async () => {
        const f = file.files[0]; if (!f) return;
        if (field) field.value = '';${read ? " out.textContent = 'Reading the picture.';" : ''}
        img.removeAttribute('width'); img.removeAttribute('height'); img.src = URL.createObjectURL(f); fig.hidden = false;
        try { await reading(img); } catch { out.textContent = 'Could not read the picture. It will be saved without a scheme.'; }
      });
      if (img.hasAttribute('data-read')) reading(img).catch(() => {});
      // a file dragged over the dropzone rules it in the ink until it is dropped or leaves, as on the partners page
      const zone = fig.closest('.drop'), on = () => zone.classList.add('over'), off = () => zone.classList.remove('over');
      zone.addEventListener('dragenter', on); zone.addEventListener('dragleave', off); zone.addEventListener('drop', off);
      // the picker: the search hides the tiles whose name and titles do not hold every typed word, and a tile
      // picked is shown in the dropzone at once, the picker closed and a file chosen before it let go
      const picker = document.querySelector('.pic-picker'), search = picker.querySelector('.pic-search'), found = picker.querySelector('.pic-count');
      const tiles = [...picker.querySelectorAll('.pic-grid > li')];
      search.addEventListener('input', () => {
        const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
        let n = 0;
        for (const li of tiles) { const hit = !li.dataset.find || words.every((w) => li.dataset.find.includes(w)); li.hidden = !hit; if (hit && li.dataset.find) n++; }
        found.textContent = words.length ? (n === 1 ? '1 picture found.' : n + ' pictures found.') : found.dataset.all;
      });
      search.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
      picker.addEventListener('change', async (e) => {
        const r = e.target; if (r.name !== 'image_key') return;
        file.value = ''; if (field) field.value = '';
        const li = r.closest('li');
        if (!r.value) { fig.hidden = true; img.removeAttribute('src'); out.textContent = ''; }
        else {
          img.src = '/' + r.value; img.width = +li.dataset.w; img.height = +li.dataset.h; fig.hidden = false;
          out.textContent = li.dataset.say || '';
          if (li.hasAttribute('data-read')) reading(img).catch(() => {});
        }
        picker.open = false;
        picker.querySelector('summary').focus();
      });`;
const READ_PICTURE = pictureScript(true);
export const PICTURE_ONLY = pictureScript(false);

// the picture's dropzone, the event form's since 2026-09-30 and the news form's since 2026-11-13 (asked: "drop area
// component"): the picture as it stands, the words and a file field over the whole zone; under it a line saying
// what to upload, and the picker for a picture already here. READ_PICTURE above is its script. pic: the media row
// shown or null; imageKey: the chosen name; media: every media row; uses: each media id's event and news titles
export const UPLOAD_SAY = 'JPEG, PNG, WebP or GIF, at least 1920 px on the longest side, up to 10 MB.';
export const pictureDrop = ({ pic, imageKey, media, uses = {}, err, read = true }) => html`    <div class="drop drop-pic">
      <figure class="edit-pic"${pic ? '' : raw(' hidden')}><img src="${pic ? `/${pic.key}` : ''}"${pic ? raw(` width="${pic.width}" height="${pic.height}"`) : ''} alt=""${read && pic && !pic.scheme ? raw(' data-read') : ''}><figcaption id="scheme-say">${read && pic && pic.scheme ? schemeSay(pic.scheme) : ''}</figcaption></figure>
      <div class="drop-words">
        <span class="drop-say">Drop a picture here or choose a file</span>
        ${err('image_file') ? html`<span class="hint err">${err('image_file')}</span>` : ''}
      </div>
      <input class="drop-input" type="file" name="image_file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Picture file">
    </div>
    <p class="hint drop-what">${UPLOAD_SAY}</p>
    ${picturePicker({ media, imageKey, uses, err, read })}
    ${read ? raw('<input type="hidden" name="image_scheme" value="">') : ''}`;

// the picker (asked by Tarmo and Maria in December 2026, plans/plan-eccm-feedback-2026-12.md section 2): every
// picture as a tile, newest first, each a radio of the form's image_key, so a pick is the browser's own with or
// without script and the script adds the search and shows the pick in the dropzone. A tile is the picture, the
// file name, its pixel size and its file size where the row has one, and the events and news that use it.
// the name as a person reads it: an upload's sha256 cut to ten, a seeded thumbnail without Joomla's ic_large_w900h600q100_
const fileName = (key) => { const n = key.split('/').pop().replace(/^ic_(?:small|medium|large)_w\d+h\d+q\d+_/, ''); const m = /^([0-9a-f]{10})[0-9a-f]{54}(\.\w+)$/.exec(n); return m ? `${m[1]}…${m[2]}` : n; };
export const fileSize = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const picturePicker = ({ media, imageKey, uses, err, read }) => {
  const rows = [...media].sort((a, b) => b.id - a.id);
  const all = rows.length === 1 ? '1 picture, newest first.' : `${rows.length} pictures, newest first.`;
  return html`<details class="pic-picker"${err('image_key') ? raw(' open') : ''}>
      <summary class="btn">Choose a picture already here</summary>
      <div class="pic-picker-body">
        <div class="field">
          <label for="f-pic-search">Search by file name or event</label>
          <input id="f-pic-search" class="pic-search" type="search" autocomplete="off" spellcheck="false">
          <p class="hint${err('image_key') ? ' err' : ''} pic-count" data-all="${all}" aria-live="polite">${err('image_key') || all}</p>
        </div>
        <ul class="pic-grid">
          <li><label class="pic-tile"><input type="radio" name="image_key" value=""${imageKey ? '' : raw(' checked')}><span class="pic-none">None</span><span class="pic-name">No picture</span></label></li>
          ${rows.map((m) => { const titles = uses[m.id] || []; return html`<li data-find="${[m.key, ...titles].join(' ').toLowerCase()}" data-w="${m.width}" data-h="${m.height}"${read && m.scheme ? html` data-say="${schemeSay(m.scheme)}"` : ''}${read && !m.scheme ? raw(' data-read') : ''}><label class="pic-tile" title="${[m.key.split('/').pop(), ...titles].join('\n')}">
            <input type="radio" name="image_key" value="${m.key}"${m.key === imageKey ? raw(' checked') : ''}>
            ${thumbImg(m.key, m.width, m.height)}
            <span class="pic-name">${fileName(m.key)}</span>
            <span class="pic-meta">${m.width} × ${m.height} px${m.bytes ? `, ${fileSize(m.bytes)}` : ''}</span>
            ${titles.length ? html`<span class="pic-meta pic-uses">${titles.slice(0, 2).join(', ')}${titles.length > 2 ? ` and ${titles.length - 2} more` : ''}</span>` : ''}
          </label></li>`; })}
        </ul>
      </div>
    </details>`;
};

// v: the form's values (src/editor.mjs, fromRows or parse); errors: [{ field,
// msg }]; roles: the role table; media: the media table; saved: the row's
// updated_at when the page follows a save; texts: the saved text rows, for
// the public links
// cancel: where Cancel goes, the event itself or the public list (src/editor.mjs)
// partners: every logo, for the picker (src/render/partners.mjs)
// series: the series table's rows, for the dropdown
// uses: each media id's titles, for the picture picker (src/editor.mjs mediaUses)
export const editorForm = ({ v, errors = [], roles, media, uses = {}, partners = [], series = [], cancel = '/et/sundmused' }) => {
  const err = (f) => (errors.find((e) => e.field === f) || {}).msg;
  const isNew = !v.id;
  const action = isNew ? '/edit/events/new' : `/edit/events/${v.id}`;
  const roleOpts = [['', 'free role, name it alongside']].concat(roles.map((r) => [r.key, r.label_en || r.label_et]));
  // the picture as a text field for now, the file name under public/ (asked 2026-09-28: "put pilt textfield for now");
  // the name is resolved against the media rows on save, and the figure shows the row the event has
  const pic = media.find((m) => String(m.id) === String(v.image_id));
  const imageKey = v.image_key ?? (pic ? pic.key : '');
  const title = isNew ? 'New event' : (v.et.title || v.en.title || 'Event');
  // one credit block under its own subheader (asked 2026-09-29: "tegijad. add Tegija 1 etc subheaders"),
  // so the role field is labelled Roll and the number is said once; k is the index in the names and ids,
  // a string so the template below can carry a placeholder
  const credit = (c, i, k = String(i)) => html`<div class="credit">
        <h3 class="field-name">Credit ${i + 1}</h3>
        <div class="field-row">
          ${field({ id: `f-c${k}-role`, label: 'Role', err: err(`c${k}_role`), control: html`<select id="f-c${k}-role" name="c${k}_role">${opts(roleOpts, c.role_key)}</select>` })}
          ${field({ cls: 'free', id: `f-c${k}-label-et`, label: 'Free role, in Estonian', control: input(`f-c${k}-label-et`, `c${k}_label_et`, c.label_et) })}
          ${field({ cls: 'free', id: `f-c${k}-label-en`, label: 'Free role, in English', control: input(`f-c${k}-label-en`, `c${k}_label_en`, c.label_en) })}
        </div>
        ${field({ id: `f-c${k}-people`, label: 'Names', hint: i === 0 ? 'Separated by commas, in one language. Empty the names and organisations to remove the credit.' : '', control: input(`f-c${k}-people`, `c${k}_people`, c.people) })}
        <div class="field-row">
          ${field({ id: `f-c${k}-orgs-et`, label: 'Organisations, in Estonian', hint: i === 0 ? 'Separated by semicolons, since a name may hold a comma.' : '', control: input(`f-c${k}-orgs-et`, `c${k}_orgs_et`, c.orgs_et) })}
          ${field({ id: `f-c${k}-orgs-en`, label: 'Organisations, in English', hint: i === 0 ? 'The same order as the Estonian.' : '', control: input(`f-c${k}-orgs-en`, `c${k}_orgs_en`, c.orgs_en) })}
        </div>
      </div>`;
  const body = html`  <h1>${title}</h1>
  ${v.copy_of ? html`<p class="note">A copy of <a href="/edit/events/${v.copy_of}">${v.et.title || v.en.title}</a>. Set its date and time, then save. It is a draft until published.</p>` : ''}
  ${errors.length ? html`<div class="errors" role="alert"><p>Not saved. Fix these:</p><ul>${errors.map((e) => html`<li>${e.msg}</li>`)}</ul></div>` : ''}

  <form class="form form-wide" method="post" action="${action}" enctype="multipart/form-data">
    <input type="hidden" name="rev" value="${v.rev}">
    <input type="hidden" name="credit_count" value="${v.credits.length}">
    ${v.copy_of ? html`<input type="hidden" name="copy_of" value="${v.copy_of}">` : ''}
    <!-- Publishing first, so a draft is the first thing an editor sees (asked 2026-11-06: "move publishing to top") -->
    <h2>Publishing</h2>
    <div class="fields">
      ${group({ label: 'Status', hint: 'A draft is not shown on the public site.', err: err('status'), control: segment('status', STATUSES, v.status) })}
      ${field({ id: 'f-publish', label: 'Publish from', err: err('publish_at'), hint: 'Empty means now.', control: input('f-publish', 'publish_at', v.publish_at, ' type="datetime-local"') })}
    </div>
    <h2>Title</h2>
    <div class="langs">
      ${langBlock(v, err, 'et', 'Estonian', 'Title', 'Slug', 'Description', 'head')}
      ${langBlock(v, err, 'en', 'English', 'Title', 'Slug', 'Description', 'head')}
    </div>

    <h2>Picture</h2>
    <!-- the picture and the words beside it in one dropzone, the partners page's (asked 2026-09-30: "implement image
         upload"; one zone and the existing picture's name inside it since 2026-11-09: "is ita ll drop area? rm extra
         border arond the ui text then", "can it not be in upload area?"); the browser reads a chosen file with
         public/scheme.mjs and sends the scheme beside it, so the page takes the picture's colours from the first save -->
    ${pictureDrop({ pic, imageKey, media, uses, err })}
    <div class="fields">
      <div class="field-row">
        ${field({ id: 'f-alt-et', label: 'Picture description, in Estonian', hint: 'What the picture shows, for a reader who cannot see it.', control: input('f-alt-et', 'alt_et', v.alt_et ?? pic?.alt_et ?? '') })}
        ${field({ id: 'f-alt-en', label: 'Picture description, in English', control: input('f-alt-en', 'alt_en', v.alt_en ?? pic?.alt_en ?? '') })}
      </div>
    </div>

    <h2>When and where</h2>
    <div class="fields">
      <!-- the three that say when, on one row (asked 2026-09-29 with a crop: "move to single row"), each at its own
           width (asked 2026-11-06: "rm extra h gap") -->
      <div class="field-row short">
        ${field({ id: 'f-start', label: 'Start', err: err('starts_at'), control: input('f-start', 'starts_at', v.starts_at, ' type="datetime-local" required') })}
        ${field({ id: 'f-end', label: 'End', err: err('ends_at'), hint: 'Empty for a single evening.', control: input('f-end', 'ends_at', v.ends_at, ' type="datetime-local"') })}
        ${field({ id: 'f-duration', label: 'Duration in minutes', err: err('duration_min'), control: input('f-duration', 'duration_min', v.duration_min, ' type="number" min="1" max="1440" inputmode="numeric"') })}
      </div>
      <div class="field-row">
        ${field({ id: 'f-venue', label: 'Venue', control: input('f-venue', 'venue', v.venue) })}
        ${field({ id: 'f-venue-en', label: 'Venue, in English', err: err('venue_en'), hint: 'Empty shows the venue above on English pages.', control: input('f-venue-en', 'venue_en', v.venue_en) })}
      </div>
      ${field({ id: 'f-address', label: 'Address', control: input('f-address', 'address', v.address) })}
      ${field({ id: 'f-tickets', label: 'Tickets', err: err('ticket_url'), control: input('f-tickets', 'ticket_url', v.ticket_url, ' type="url" inputmode="url"') })}
      ${field({ id: 'f-website', label: 'Website', err: err('website_url'), control: input('f-website', 'website_url', v.website_url, ' type="url" inputmode="url"') })}
      ${seriesFields(v, err, series)}
      <!-- the Ask row's contact (asked by Tarmo in December 2026: "email ja telefon, valikulised"); empty shows ECCM's -->
      <div class="field-row">
        ${field({ id: 'f-contact-phone', label: 'Contact phone', err: err('contact_phone'), hint: `Empty shows ECCM’s, ${CONTACT.phone}.`, control: input('f-contact-phone', 'contact_phone', v.contact_phone, ' type="tel" inputmode="tel" autocomplete="off"') })}
        ${field({ id: 'f-contact-email', label: 'Contact e-mail', err: err('contact_email'), hint: `Empty shows ECCM’s, ${CONTACT.email}.`, control: input('f-contact-email', 'contact_email', v.contact_email, ' type="email" inputmode="email" autocomplete="off" spellcheck="false"') })}
      </div>
    </div>

    <h2>Text</h2>
    <div class="langs">
      ${langBlock(v, err, 'et', 'Estonian', 'Title', 'Slug', 'Description', 'body')}
      ${langBlock(v, err, 'en', 'English', 'Title', 'Slug', 'Description', 'body')}
    </div>

    <h2>Credits</h2>
    <div class="credits-edit">
      ${v.credits.map((c, i) => credit(c, i))}
    </div>
    <p class="add-credit"><button class="btn" type="submit" name="do" value="add-credit" formnovalidate>Add credit</button></p>
    <!-- the logos under the credits, where the page shows them (asked 2026-11-07: "allow editing to pick from
         logos. make it a grid, multiple select") -->
    <h2>Partners</h2>
    ${partnerPicker({ partners, selected: v.partners || [], version: v.partner_version || 'bw', label: 'Logos', err: err('partner') || err('partner_version'), fresh: true })}
    <template id="credit-tpl">${credit(BLANK_CREDIT(), v.credits.length, '__i__')}</template>
    <script type="module">
${raw(SAME_HEIGHT)}
${raw(READ_PICTURE)}
      // with script the block is added in place; without, the same button posts the form and the server adds it
      const btn = document.querySelector('[name="do"][value="add-credit"]'), tpl = document.getElementById('credit-tpl'), list = document.querySelector('.credits-edit'), count = document.querySelector('[name="credit_count"]');
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const i = Number(count.value);
        list.insertAdjacentHTML('beforeend', tpl.innerHTML.replaceAll('__i__', String(i)).replace(/Credit \\d+/, 'Credit ' + (i + 1)));
        count.value = String(i + 1);
        list.lastElementChild.querySelector('select, input').focus();
      });
    </script>

    <div class="actions">
      <button class="btn btn-pri" type="submit" name="do" value="save">Save</button>
      <button class="btn" type="submit" name="do" value="preview-et">Preview ET</button>
      <button class="btn" type="submit" name="do" value="preview-en">Preview EN</button>
      <a class="btn btn-end" href="${cancel}">Cancel</a>
    </div>
  </form>`;
  return page({ wide: true, lang: 'en', title: `${title}.`, body });
};

// ── the text pages: the same form with nothing a page lacks ─────────────────
// v: the form's values (src/editor.mjs, pageFromRows or parsePage); errors as editorForm takes them;
// cancel: where Cancel goes, the page itself (src/editor.mjs); series: as editorForm takes it
export const pageForm = ({ v, errors = [], series = [], cancel = '/' }) => {
  const err = (f) => (errors.find((e) => e.field === f) || {}).msg;
  const isNew = !v.id;
  const action = isNew ? '/edit/pages/new' : `/edit/pages/${v.id}`;
  const title = isNew ? 'New page' : (v.et.title || v.en.title || 'Page');
  const body = html`  <h1>${title}</h1>
  ${errors.length ? html`<div class="errors" role="alert"><p>Not saved. Fix these:</p><ul>${errors.map((e) => html`<li>${e.msg}</li>`)}</ul></div>` : ''}

  <form class="form form-wide" method="post" action="${action}">
    <input type="hidden" name="rev" value="${v.rev}">
    <!-- Publishing first, so a draft is the first thing an editor sees (asked 2026-11-06: "move publishing to top") -->
    <h2>Publishing</h2>
    <div class="fields">
      ${group({ label: 'Status', hint: 'A draft is not shown on the public site.', err: err('status'), control: segment('status', STATUSES, v.status) })}
      ${field({ id: 'f-publish', label: 'Publish from', err: err('publish_at'), hint: 'Empty means now.', control: input('f-publish', 'publish_at', v.publish_at, ' type="datetime-local"') })}
    </div>
    <h2>Title</h2>
    <div class="langs">
      ${langBlock(v, err, 'et', 'Estonian', 'Title', 'Slug', 'Text', 'head')}
      ${langBlock(v, err, 'en', 'English', 'Title', 'Slug', 'Text', 'head')}
    </div>

    <h2>Series</h2>
    <div class="fields">
      ${seriesFields(v, err, series, 'Its coming events are listed under the text.')}
    </div>

    <h2>Text</h2>
    <div class="langs">
      ${langBlock(v, err, 'et', 'Estonian', 'Title', 'Slug', 'Text', 'body')}
      ${langBlock(v, err, 'en', 'English', 'Title', 'Slug', 'Text', 'body')}
    </div>
    <script type="module">
${raw(SAME_HEIGHT)}
    </script>

    <div class="actions">
      <button class="btn btn-pri" type="submit" name="do" value="save">Save</button>
      <button class="btn" type="submit" name="do" value="preview-et">Preview ET</button>
      <button class="btn" type="submit" name="do" value="preview-en">Preview EN</button>
      <a class="btn btn-end" href="${cancel}">Cancel</a>
    </div>
  </form>`;
  return page({ wide: true, lang: 'en', title: `${title}.`, body });
};

// the two things that can go wrong now that nothing is locked: the row is not
// there, or D1 answered with an error
export const errorPage = ({ status, reason }) => {
  const what = status === 404
    ? (reason === 'page'
      ? ['No such page.', html`The pages are in the menu, and each has an Edit button.`]
      : reason === 'logo'
        ? ['No such logo.', html`The logos are on <a href="/edit/partners">the Logos page</a>.`]
        : ['No such event.', html`The events are in <a href="/et/sundmused">the list</a>.`])
    : ['The editor is not answering.', 'The database answered with an error. On a fresh deploy the cause is usually a migration not yet applied, migrations/0002_editing.sql or 0003_page_editing.sql.'];
  return page({ wide: true, lang: 'en', title: `${what[0]}`, body: html`  <p class="crumb">Edit</p>
  <h1>${what[0]}</h1>
  <p class="note">${what[1]}</p>` });
};
