-- Migration 0009: Add Form 3 (Profession & Business Tax Enrolment / Revision Certificate Application)
-- Includes dedicated main category head (cat-13), full 4-page html_flow template support, and 29 single-purpose fields.

INSERT OR REPLACE INTO categories (id, slug, name_en, name_gu, icon_name, sort_order, is_active)
VALUES ('cat-13', 'profession-business-tax', 'Profession & Business Tax', 'ધંધા-રોજગાર વેરો', 'briefcase', 13, 1);

INSERT OR REPLACE INTO forms (
  id, slug, category_id, title_en, title_gu, summary_en, summary_gu,
  required_docs_json, official_form_code, issuing_authority, source_url, verified_at,
  current_version, pdf_r2_key, pdf_sha256, pdf_size_bytes, page_count, page_meta_json,
  has_photo_box, is_trending, is_new, is_upcoming, status, download_count,
  render_mode, template_r2_key
) VALUES (
  'form-3',
  'profession-tax-enrolment-form-3',
  'cat-13',
  'Profession & Business Tax Enrolment (Form 3)',
  'ધંધા રોજગાર વેરા પ્રમાણપત્ર અરજી (નમુનો - ૩)',
  'Application for Certificate of Enrolment / Revision under Section 5(2), Rule 4(1) of the Gujarat State Tax on Profession, Traders, Callings and Employments Act, 1976.',
  'ગુજરાત રાજ્ય વ્યવસાય, વ્યાપાર, ધંધા અને રોજગાર વેરા અધિનિયમ, ૧૯૭૬ની કલમ ૫(૨) / નિયમ ૪(૧) હેઠળ નોંધણી / પ્રમાણપત્ર સુધારવા માટેની અરજી.',
  '{"en": ["Ration Card Xerox", "Election / Voter ID Card Xerox", "Electricity Bill Xerox", "Shop Ownership Document or Rent Agreement", "GST Certificate & PAN Card", "Gumasta Dhara Certificate (if applicable)"], "gu": ["રેશનકાર્ડની ઝેરોક્ષ", "ચૂંટણી / મતદાર કાર્ડની ઝેરોક્ષ", "લાઈટ બિલની ઝેરોક્ષ", "દુકાન માલિકી દસ્તાવેજ અથવા ભાડા કરાર", "જીએસટી પ્રમાણપત્ર અને પાનકાર્ડની વિગત", "ગુમાસ્તાધારા પ્રમાણપત્ર (લાગુ પડતું હોય તો)"]}',
  'FORM-3',
  'Profession Tax Officer / Gram Panchayat / Nagarpalika',
  'https://commercialtax.gujarat.gov.in/',
  '2026-12-11T12:00:00',
  1,
  'pdfs/profession-tax-enrolment-form-3/v1/blank.pdf',
  '43e5a9e1e9d87d6259a594b97ca821b592321695cb1d2a307b560e57d289fe9c',
  129646,
  4,
  '[{"page": 1, "rotation": 0}, {"page": 2, "rotation": 0}, {"page": 3, "rotation": 0}, {"page": 4, "rotation": 0}]',
  0,
  1,
  1,
  0,
  'published',
  0,
  'html_flow',
  'templates/profession-tax-enrolment-form-3/v1/template.html'
);

INSERT OR REPLACE INTO form_versions (
  id, form_id, version, pdf_r2_key, pdf_sha256, fields_snapshot_json, render_mode, template_r2_key
) VALUES (
  'form-3-v1',
  'form-3',
  1,
  'pdfs/profession-tax-enrolment-form-3/v1/blank.pdf',
  '43e5a9e1e9d87d6259a594b97ca821b592321695cb1d2a307b560e57d289fe9c',
  '[]',
  'html_flow',
  'templates/profession-tax-enrolment-form-3/v1/template.html'
);

-- Page 1: Applicant & Business Address Fields
INSERT OR REPLACE INTO form_fields (id, form_id, field_key, label_en, label_gu, field_type, section_id, section_en, section_gu, is_required, profile_binding, placeholder_en, placeholder_gu, options_json, font_size_pt, font_family, text_align, line_height, placements_json, sort_order) VALUES
('form-3-applicant_name', 'form-3', 'applicant_name', '1. Name of the Applicant', '૧. અરજદારનું નામ', 'text', 'applicant', 'Applicant & Business Details (Page 1)', 'અરજદાર અને ધંધાની વિગત (પાન ૧)', 1, 'applicant.full_name', 'Full Name', 'અરજદારનું પૂરું નામ', '[]', 10.5, 'auto', 'left', 1.25, '[]', 1),
('form-3-profession_trade_name', 'form-3', 'profession_trade_name', '2. Profession / Trade / Calling (Business Name)', '૨. વ્યવસાય / વ્યાપાર / ધંધાનું નામ', 'text', 'applicant', 'Applicant & Business Details (Page 1)', 'અરજદાર અને ધંધાની વિગત (પાન ૧)', 1, '', 'e.g. Electric & Machinery Stores', 'દા.ત. આરઝૂ ઇલેક્ટ્રિક સ્ટોર્સ', '[]', 10.5, 'auto', 'left', 1.25, '[]', 2),
('form-3-address_building', 'form-3', 'address_building', '3a. Building / Shop / House No.', '૩અ. મકાન / દુકાન નંબર', 'text', 'address', 'Business Address Details (Page 1)', 'સરનામાની વિગતો (પાન ૧)', 1, '', '1665', '૧૬૬૫ / દુકાન નં.', '[]', 10.0, 'auto', 'left', 1.25, '[]', 3),
('form-3-address_street', 'form-3', 'address_street', '3b. Street / Road / Bazaar', '૩બ. લત્તો / માર્ગ / બજાર', 'text', 'address', 'Business Address Details (Page 1)', 'સરનામાની વિગતો (પાન ૧)', 1, '', 'Main Bazaar Road', 'સેવાલીયા બજાર', '[]', 10.0, 'auto', 'left', 1.25, '[]', 4),
('form-3-address_local_body', 'form-3', 'address_local_body', '3c. Local Body (Gram Panchayat / Nagarpalika)', '૩ક. ગ્રામપંચાયત / નગરપાલિકા', 'text', 'address', 'Business Address Details (Page 1)', 'સરનામાની વિગતો (પાન ૧)', 0, '', 'Gram Panchayat / Municipality', 'પાલી ગ્રામ પંચાયત', '[]', 10.0, 'auto', 'left', 1.25, '[]', 5),
('form-3-address_town_city', 'form-3', 'address_town_city', '3d. Town / City / Village', '૩ડ. નગર / શહેર / ગામ', 'text', 'address', 'Business Address Details (Page 1)', 'સરનામાની વિગતો (પાન ૧)', 1, 'applicant.village', 'Town or City', 'નગર કે ગામ', '[]', 10.0, 'auto', 'left', 1.25, '[]', 6),
('form-3-pin_code', 'form-3', 'pin_code', '3e. Pin Code', '૩ઈ. પીનકોડ', 'text', 'address', 'Business Address Details (Page 1)', 'સરનામાની વિગતો (પાન ૧)', 1, '', '388245', '૩૮૮૨૪૫', '[]', 10.0, 'auto', 'left', 1.25, '[]', 7),
('form-3-address_taluka', 'form-3', 'address_taluka', '3f. Taluka', '૩ફ. તાલુકો', 'text', 'address', 'Business Address Details (Page 1)', 'સરનામાની વિગતો (પાન ૧)', 1, 'applicant.taluka', 'Taluka', 'તાલુકો', '[]', 10.0, 'auto', 'left', 1.25, '[]', 8),
('form-3-address_district', 'form-3', 'address_district', '3g. District', '૩ગ. જિલ્લો', 'text', 'address', 'Business Address Details (Page 1)', 'સરનામાની વિગતો (પાન ૧)', 1, 'applicant.district', 'District', 'જિલ્લો', '[]', 10.0, 'auto', 'left', 1.25, '[]', 9),

-- Page 2: Business & Tax Assessment Particulars
('form-3-standing_period_date', 'form-3', 'standing_period_date', '4. Period of Standing in Profession (Start Date / Years)', '૪. વ્યવસાયમાં સ્થાયી થયાની મુદત / તારીખ', 'text', 'business_metrics', 'Profession Metrics (Page 2)', 'વ્યવસાયની આંકડાકીય વિગતો (પાન ૨)', 1, '', '01/04/2010', '૦૧/૦૪/૨૦૧૦', '[]', 10.0, 'auto', 'left', 1.25, '[]', 10),
('form-3-annual_turnover', 'form-3', 'annual_turnover', '5. Annual Turnover of All Sales / Purchases (Rs.)', '૫. તમામ વેચાણ / ખરીદીની વાર્ષિક હેરફેર (રૂ.)', 'text', 'business_metrics', 'Profession Metrics (Page 2)', 'વ્યવસાયની આંકડાકીય વિગતો (પાન ૨)', 1, '', '250,000/-', '૨,૫૦,૦૦૦/-', '[]', 10.0, 'auto', 'left', 1.25, '[]', 11),
('form-3-factory_workers_count', 'form-3', 'factory_workers_count', '6. Number of Workers in Factory', '૬. કારખાનામાં કામદારોની સંખ્યા', 'text', 'business_metrics', 'Profession Metrics (Page 2)', 'વ્યવસાયની આંકડાકીય વિગતો (પાન ૨)', 1, '', '0', '૦', '[]', 10.0, 'auto', 'left', 1.25, '[]', 12),
('form-3-establishment_employees_count', 'form-3', 'establishment_employees_count', '7. Number of Employees in Establishment', '૭. સંસ્થામાં નોકરીએ રહેલા નોકરોની સંખ્યા', 'text', 'business_metrics', 'Profession Metrics (Page 2)', 'વ્યવસાયની આંકડાકીય વિગતો (પાન ૨)', 1, '', '0', '૦', '[]', 10.0, 'auto', 'left', 1.25, '[]', 13),
('form-3-motor_vehicles_count', 'form-3', 'motor_vehicles_count', '8. Number of Permit Vehicles (Taxi / 3W / Truck / Bus)', '૮. મોટરવાહન અધિનિયમ હેઠળ પરમિટ ધરાવતા વાહનોની સંખ્યા', 'text', 'business_metrics', 'Profession Metrics (Page 2)', 'વ્યવસાયની આંકડાકીય વિગતો (પાન ૨)', 1, '', '0', '૦', '[]', 10.0, 'auto', 'left', 1.25, '[]', 14),
('form-3-coop_society_details', 'form-3', 'coop_society_details', '9. Co-operative Society Trade & Level (or N/A)', '૯. સહકારી મંડળીની વિગત (અથવા લાગુ પડતું નથી)', 'text', 'business_metrics', 'Profession Metrics (Page 2)', 'વ્યવસાયની આંકડાકીય વિગતો (પાન ૨)', 0, '', 'Not Applicable', 'લાગુ પડતું નથી', '[]', 10.0, 'auto', 'left', 1.25, '[]', 15),
('form-3-employer1_name_address', 'form-3', 'employer1_name_address', '10a. Simultaneous Employer 1 Name & Address (if any)', '૧૦અ. અન્ય કામે રાખનાર ૧: નામ અને સરનામું (જો હોય તો)', 'text', 'multi_employer', 'Multiple Employers Table (Page 2)', 'વધુ કામે રાખનારની વિગત (પાન ૨)', 0, '', '', '', '[]', 9.5, 'auto', 'left', 1.25, '[]', 16),
('form-3-employer1_monthly_salary', 'form-3', 'employer1_monthly_salary', '10b. Simultaneous Employer 1 Monthly Salary (Rs.)', '૧૦બ. અન્ય કામે રાખનાર ૧: માસિક પગાર (રૂ.)', 'text', 'multi_employer', 'Multiple Employers Table (Page 2)', 'વધુ કામે રાખનારની વિગત (પાન ૨)', 0, '', '', '', '[]', 9.5, 'auto', 'left', 1.25, '[]', 17),
('form-3-employer2_name_address', 'form-3', 'employer2_name_address', '10c. Simultaneous Employer 2 Name & Address', '૧૦ક. અન્ય કામે રાખનાર ૨: નામ અને સરનામું', 'text', 'multi_employer', 'Multiple Employers Table (Page 2)', 'વધુ કામે રાખનારની વિગત (પાન ૨)', 0, '', '', '', '[]', 9.5, 'auto', 'left', 1.25, '[]', 18),
('form-3-employer2_monthly_salary', 'form-3', 'employer2_monthly_salary', '10d. Simultaneous Employer 2 Monthly Salary (Rs.)', '૧૦ડ. અન્ય કામે રાખનાર ૨: માસિક પગાર (રૂ.)', 'text', 'multi_employer', 'Multiple Employers Table (Page 2)', 'વધુ કામે રાખનારની વિગત (પાન ૨)', 0, '', '', '', '[]', 9.5, 'auto', 'left', 1.25, '[]', 19),
('form-3-total_multi_employer_salary', 'form-3', 'total_multi_employer_salary', '10e. Total Monthly Salary (Rs.)', '૧૦ઈ. કુલ માસિક પગાર (રૂ.)', 'text', 'multi_employer', 'Multiple Employers Table (Page 2)', 'વધુ કામે રાખનારની વિગત (પાન ૨)', 0, '', 'Rs. 0', 'રૂ. ૦', '[]', 9.5, 'auto', 'left', 1.25, '[]', 20),

-- Page 3 & Page 4: Registrations, Revision & Declaration
('form-3-total_other_places', 'form-3', 'total_other_places', '11. Total Number of Other Places of Work in Gujarat', '૧૧. ગુજરાત રાજ્યમાં કામના અન્ય સ્થળોની કુલ સંખ્યા', 'text', 'registration_revision', 'Tax Registration & Revision (Pages 3-4)', 'વેચાણવેરા નોંધણી અને સુધારો (પાન ૩-૪)', 1, '', '0', '૦', '[]', 10.0, 'auto', 'left', 1.25, '[]', 21),
('form-3-gst_sales_tax_no', 'form-3', 'gst_sales_tax_no', '12a. Gujarat Sales Tax Registration Certificate No.', '૧૨અ. ગુજરાત વેચાણવેરા રજિસ્ટ્રેશન પ્રમાણપત્ર નંબર', 'text', 'registration_revision', 'Tax Registration & Revision (Pages 3-4)', 'વેચાણવેરા નોંધણી અને સુધારો (પાન ૩-૪)', 0, '', '0', '૦', '[]', 10.0, 'auto', 'left', 1.25, '[]', 22),
('form-3-cst_sales_tax_no', 'form-3', 'cst_sales_tax_no', '12b. Central Sales Tax Registration Certificate No.', '૧૨બ. કેન્દ્રિય વેચાણવેરા રજિસ્ટ્રેશન પ્રમાણપત્ર નંબર', 'text', 'registration_revision', 'Tax Registration & Revision (Pages 3-4)', 'વેચાણવેરા નોંધણી અને સુધારો (પાન ૩-૪)', 0, '', '0', '૦', '[]', 10.0, 'auto', 'left', 1.25, '[]', 23),
('form-3-enrolment_cert_no', 'form-3', 'enrolment_cert_no', '13a. Enrolment Certificate No. (For Revision / Page 4)', '૧૩અ. નોંધણી પ્રમાણપત્ર નંબર (સુધારા / પાન ૪ માટે)', 'text', 'registration_revision', 'Tax Registration & Revision (Pages 3-4)', 'વેચાણવેરા નોંધણી અને સુધારો (પાન ૩-૪)', 0, '', 'ERA-3631538', 'નોંધણી નંબર (જો હોય તો)', '[]', 10.0, 'auto', 'left', 1.25, '[]', 24),
('form-3-revision_grounds', 'form-3', 'revision_grounds', '13b. Grounds on Which Revision is Sought', '૧૩બ. કયા કારણોસર સુધારવા માટે માંગણી કરી છે તે', 'text', 'registration_revision', 'Tax Registration & Revision (Pages 3-4)', 'વેચાણવેરા નોંધણી અને સુધારો (પાન ૩-૪)', 0, '', 'Proprietor', 'પ્રોપરાઈટર / સુધારાનું કારણ', '[]', 10.0, 'auto', 'left', 1.25, '[]', 25),
('form-3-other_place_1', 'form-3', 'other_place_1', '14a. Other Place of Work 1 in Gujarat (Page 4, if any)', '૧૪અ. ગુજરાતમાં કામનું અન્ય સ્થળ ૧ (જો હોય તો)', 'text', 'registration_revision', 'Tax Registration & Revision (Pages 3-4)', 'વેચાણવેરા નોંધણી અને સુધારો (પાન ૩-૪)', 0, '', '', '', '[]', 9.5, 'auto', 'left', 1.25, '[]', 26),
('form-3-other_place_2', 'form-3', 'other_place_2', '14b. Other Place of Work 2 in Gujarat (Page 4, if any)', '૧૪બ. ગુજરાતમાં કામનું અન્ય સ્થળ ૨ (જો હોય તો)', 'text', 'registration_revision', 'Tax Registration & Revision (Pages 3-4)', 'વેચાણવેરા નોંધણી અને સુધારો (પાન ૩-૪)', 0, '', '', '', '[]', 9.5, 'auto', 'left', 1.25, '[]', 27),
('form-3-place', 'form-3', 'place', '15. Place (Declaration)', '૧૫. સ્થળ', 'text', 'declaration', 'Declaration (Page 3)', 'એકરાર અને સહી (પાન ૩)', 1, 'applicant.village', 'Place', 'સ્થળ', '[]', 10.0, 'auto', 'left', 1.25, '[]', 28),
('form-3-application_date', 'form-3', 'application_date', '16. Application Date', '૧૬. તારીખ', 'date', 'declaration', 'Declaration (Page 3)', 'એકરાર અને સહી (પાન ૩)', 1, '', 'DD/MM/YYYY', 'તા. / /૨૦૨૬', '[]', 10.0, 'auto', 'left', 1.25, '[]', 29);
