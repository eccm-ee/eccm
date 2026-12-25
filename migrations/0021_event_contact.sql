-- 0021_event_contact.sql: an event's own contact, asked by Tarmo in December 2026
-- ("lisainfo kontakti väljasid ma ei näe. aga võiks (email ja telefon,
-- valikulised)", plans/plan-eccm-feedback-2026-12.md section 3). One phone and
-- one e-mail per event, the same in both languages, both optional. The page's
-- Küsi row shows them when either is set, and ECCM's default (src/render/event.mjs
-- CONTACT) when neither is.
ALTER TABLE event ADD COLUMN contact_phone TEXT NOT NULL DEFAULT '';
ALTER TABLE event ADD COLUMN contact_email TEXT NOT NULL DEFAULT '';
