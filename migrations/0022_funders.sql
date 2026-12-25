-- 0022_funders.sql: the funders' marks in the footer beside ULYSSES and
-- Tallinn's, asked by Maria in December 2026 ("Avalehel peaks olema veel
-- kultuuriministeeriumi ja kulka logod", plans/plan-eccm-feedback-2026-12.md
-- section 6, in the footer of every page by the owner's word of 2026-12-25).
-- Rows like the seeded marks of migrations/0014_partners.sql, pointing at
-- files under public/partners/ (SOURCE.md there has every file's source):
-- the Ministry of Culture in the page's language, then Eesti Kultuurkapital,
-- whose mark is Estonian only and drawn on both. No id is given, since
-- uploaded logos already hold ids past the seeded five.
INSERT INTO partner (name, url, lang, slug, color_src, color_w, color_h, dark_src, bw_src, bw_w, bw_h, in_footer, footer_order) VALUES
  ('Kultuuriministeerium', 'https://www.kul.ee/', 'et', 'kum', '/partners/kultuuriministeerium-et-sinine.svg', 2089, 814, NULL, '/partners/kultuuriministeerium-et-must.svg', 175, 68, 1, 3),
  ('Republic of Estonia Ministry of Culture', 'https://www.kul.ee/en', 'en', 'kum', '/partners/kultuuriministeerium-en.png', 469, 192, NULL, '/partners/kultuuriministeerium-en-black.svg', 166, 68, 1, 3),
  ('Eesti Kultuurkapital', 'https://www.kulka.ee/', NULL, 'kulka', '/partners/kulka-must.svg', 292, 131, NULL, '/partners/kulka-must.svg', 292, 131, 1, 4);
