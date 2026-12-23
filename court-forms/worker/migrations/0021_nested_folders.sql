-- Migration 0021: Unlimited Nested Folders (folder -> folder -> folder -> file)
-- Migration numbering:
--   0017 = Task C (Admin-managed form filters, many-to-many + history/undo)
--   0018 = RESERVED for Task B (Admin Field Control)
--   0019 = Category icons and soft color themes
--   0020 = Admin PDF Form Studio
--   0021 = This file (nested folders via self-referencing parent_id)
--
-- NULL parent_id = root folder. Any non-NULL parent_id nests unlimited levels deep.
-- Existing categories remain untouched as root folders (parent_id = NULL).

PRAGMA foreign_keys = ON;

ALTER TABLE categories ADD COLUMN parent_id TEXT DEFAULT NULL;

CREATE INDEX IF NOT EXISTS idx_categories_parent_sort ON categories(parent_id, sort_order);

-- Standardize all folder icons to the open-folder outline icon in brand orange
UPDATE categories SET icon_name = 'folder', color_key = 'orange' WHERE deleted_at IS NULL;
