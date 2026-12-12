-- Migration 0013: Fine polish for EWS Row 1/3/4/5 boxes and Nationality top-right applicant name clearance
UPDATE form_fields
SET placements_json = '[{"page": 1, "x_pct": 0.562, "y_pct": 0.340, "w_pct": 0.355, "h_pct": 0.022, "font_size_pt": 11.0, "align": "left", "v_align": "middle"}, {"page": 4, "x_pct": 0.505, "y_pct": 0.1421, "w_pct": 0.38, "h_pct": 0.02, "font_size_pt": 10.5, "align": "left", "v_align": "bottom"}]'
WHERE id = 'form-2-applicant_name';

UPDATE form_fields
SET placements_json = '[{"page": 1, "x_pct": 0.562, "y_pct": 0.436, "w_pct": 0.355, "h_pct": 0.02, "font_size_pt": 10.5, "align": "left", "v_align": "middle"}]'
WHERE id = 'form-2-caste_subcaste';

UPDATE form_fields
SET placements_json = '[{"page": 1, "x_pct": 0.562, "y_pct": 0.461, "w_pct": 0.355, "h_pct": 0.018, "font_size_pt": 10.5, "align": "left", "v_align": "middle"}]'
WHERE id = 'form-2-purpose';

UPDATE form_fields
SET placements_json = '[{"page": 1, "x_pct": 0.869, "y_pct": 0.4892, "w_pct": 0.072, "h_pct": 0.017, "font_size_pt": 8.5, "align": "left", "v_align": "bottom"}]'
WHERE id = 'form-2-native_state';

UPDATE form_fields
SET placements_json = '[{"page": 1, "x_pct": 0.688, "y_pct": 0.0509, "w_pct": 0.255, "h_pct": 0.018, "font_size_pt": 11.0, "align": "left", "v_align": "bottom"}, {"page": 1, "x_pct": 0.8348, "y_pct": 0.3914, "w_pct": 0.115, "h_pct": 0.02, "font_size_pt": 10.0, "align": "left", "v_align": "bottom"}, {"page": 1, "x_pct": 0.7128, "y_pct": 0.8649, "w_pct": 0.19, "h_pct": 0.022, "font_size_pt": 11.0, "align": "left", "v_align": "bottom"}]'
WHERE id = 'form-19-applicant_name';
