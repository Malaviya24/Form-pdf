-- Archive Form 20 (ration-card-member-deletion-form-4 / form-22) because its seeded PDF duplicates Form 3
UPDATE forms
SET status = 'archived', updated_at = datetime('now')
WHERE id = 'form-22' AND slug = 'ration-card-member-deletion-form-4';
