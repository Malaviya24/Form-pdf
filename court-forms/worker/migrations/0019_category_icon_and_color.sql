-- Task D: Folder-style category icons and soft color themes
-- Migration numbering:
--   0017 = Task C (Admin-managed form filters, many-to-many + history/undo)
--   0018 = RESERVED for Task B (Admin Field Control)
--   0019 = This file (category color_key + default icon/color seeds)

PRAGMA foreign_keys = ON;

ALTER TABLE categories ADD COLUMN color_key TEXT NOT NULL DEFAULT 'blue';

-- Assign harmonious blue/orange-family soft icon colors to standard categories
UPDATE categories SET icon_name = 'map-pin', color_key = 'emerald' WHERE slug = 'land-jamin';
UPDATE categories SET icon_name = 'landmark', color_key = 'teal' WHERE slug = 'panchayat';
UPDATE categories SET icon_name = 'file-text', color_key = 'sky', name_gu = 'ગ્રામ પંચાયત દાખલા' WHERE slug = 'gp-dakhla';
UPDATE categories SET icon_name = 'scroll-text', color_key = 'indigo' WHERE slug = 'revenue-edhara';
UPDATE categories SET icon_name = 'gavel', color_key = 'blue' WHERE slug = 'court-forms';
UPDATE categories SET icon_name = 'users', color_key = 'orange' WHERE slug = 'janseva';
UPDATE categories SET icon_name = 'home', color_key = 'amber' WHERE slug IN ('purvatha-ration', 'puravatha-ration');
UPDATE categories SET icon_name = 'scale', color_key = 'slate' WHERE slug = 'sogandnamu-affidavits';
UPDATE categories SET icon_name = 'shield', color_key = 'sky' WHERE slug = 'rti-maahiti';
UPDATE categories SET icon_name = 'heart', color_key = 'orange' WHERE slug = 'marriage-registration';
UPDATE categories SET icon_name = 'file-text', color_key = 'teal' WHERE slug IN ('profession-tax', 'profession-business-tax');

-- Ensure Electricity / MGVCL category exists (remains auto-hidden if 0 published forms)
INSERT OR IGNORE INTO categories (id, slug, name_en, name_gu, icon_name, color_key, sort_order, is_active)
VALUES ('cat-electricity', 'electricity-mgvcl', 'Electricity / MGVCL', 'વીજળી / MGVCL', 'zap', 'amber', 10, 1);
