-- Sync tools catalog cleanly to the exact 15 tools shipped in the Android APK (ToolsScreen.kt + ToolRunnerScreens.kt)

ALTER TABLE tools ADD COLUMN badge TEXT NOT NULL DEFAULT '';

DELETE FROM tools;

INSERT INTO tools (id, slug, category_slug, title_en, title_gu, description_en, description_gu, config_json, is_most_used, is_enabled, sort_order, badge) VALUES
  ('apk-1', 'images-to-pdf', 'pdf', 'Images to PDF', 'ઈમેજમાંથી PDF બનાવો', 'Convert gallery photos into a clean multi-page PDF.', 'એક કે વધુ ફોટામાંથી સરળતાથી PDF બનાવો.', '{"kind":"images_to_pdf"}', 1, 1, 1, 'Most Used'),
  ('apk-2', 'pdf-merge', 'pdf', 'PDF Merge', 'PDF ફાઈલો મર્જ કરો', 'Combine multiple PDF documents into one file.', 'એકથી વધુ PDF ફાઈલોને જોડીને એક PDF બનાવો.', '{"kind":"pdf_merge"}', 1, 1, 2, 'Most Used'),
  ('apk-3', 'pdf-page-organizer', 'pdf', 'PDF Page Organizer', 'PDF પાનાં ગોઠવો', 'Reorder, rotate, or remove pages in a PDF.', 'PDFનાં પાનાંનો ક્રમ બદલો અથવા દૂર કરો.', '{"kind":"pdf_page_organizer"}', 0, 1, 3, 'New'),
  ('apk-4', 'compress-pdf', 'pdf', 'Compress PDF', 'PDF સાઇઝ ઘટાડો', 'Reduce PDF file size for portal uploads.', 'ઓનલાઈન અપલોડ માટે PDFની સાઇઝ ઘટાડો.', '{"kind":"compress_pdf"}', 0, 1, 4, 'New'),
  ('apk-5', 'reduce-image-size', 'image', 'Image Size Reducer (KB/MB)', 'ઈમેજ સાઈઝ KB/MB માં ઘટાડો', 'Compress JPG/PNG/WebP to an exact target KB.', 'ફોટાની સાઈઝ જરૂરી KB મુજબ ઓછી કરો.', '{"kind":"reduce_image_size"}', 0, 1, 5, 'Recommended'),
  ('apk-6', 'passport-photo-maker', 'image', 'Passport Photo Maker', 'પાસપોર્ટ સાઈઝ ફોટો બનાવો', 'Crop photo to passport size and export JPG or PDF sheet.', 'ફોટો ક્રોપ કરી પાસપોર્ટ સાઈઝ JPG અથવા PDF બનાવો.', '{"kind":"passport_photo_maker"}', 1, 1, 6, 'Popular'),
  ('apk-7', 'signature-resizer', 'image', 'Signature Resizer', 'સિગ્નેચર રિસાઈઝર', 'Resize signature image to required pixel dimensions and KB size.', 'સરકારી ફોર્મ માટે સહી ઈમેજ જરૂરી px અને KB માં તૈયાર કરો.', '{"kind":"signature_resizer"}', 0, 1, 7, 'Recommended'),
  ('apk-8', 'area-unit-converter', 'land', 'Area Unit Converter', 'વિસ્તાર એકમ રૂપાંતર', 'Convert Vigha, Guntha, Acre, Hectare, Sq.Ft & Sq.Meter.', 'વીઘા, ગુંઠા, એકર, હેક્ટર અને ચો.ફૂટનું રૂપાંતર કરો.', '{"kind":"area_unit_converter"}', 1, 1, 8, 'Popular'),
  ('apk-9', 'market-value-stamp-duty', 'land', 'Market Value & Stamp Duty', 'માર્કેટ વેલ્યુ પરથી સ્ટેમ્પ ડ્યુટી', 'Calculate estimated Gujarat stamp duty & registration fee.', 'મિલકતની કિંમત મુજબ સ્ટેમ્પ ડ્યુટી અને રજીસ્ટ્રેશન ફી ગણો.', '{"kind":"market_value_stamp_duty"}', 0, 1, 9, 'Trending'),
  ('apk-10', 'mortgage-stamp-duty', 'land', 'Mortgage Stamp Duty Calculator', 'મોર્ટગેજ સ્ટેમ્પ ડ્યુટી ગણો', 'Estimate mortgage stamp duty from loan amount.', 'લોન રકમ પરથી અંદાજિત મોર્ટગેજ સ્ટેમ્પ ડ્યુટી ગણો.', '{"kind":"mortgage_stamp_duty"}', 0, 1, 10, 'Trending'),
  ('apk-11', 'open-land-stamp-duty', 'land', 'Agri / Open Land Stamp Duty', 'ખેતી / બિનખેતી જમીન સ્ટેમ્પ ડ્યુટી', 'Estimate stamp duty for agricultural or NA open land.', 'ખેતી તથા બિનખેતી ખુલ્લી જમીનની સ્ટેમ્પ ડ્યુટી ગણો.', '{"kind":"open_land_stamp_duty"}', 0, 1, 11, 'Recommended'),
  ('apk-12', 'cash-denomination-calculator', 'calculator', 'Cash Denomination Calculator', 'નોટ ગણતરી કેલ્ક્યુલેટર', 'Tally currency notes (₹500, ₹200, ₹100...) and coins.', 'રોકડ રકમની નોટ મુજબ ઝડપી ગણતરી કરો.', '{"kind":"cash_denomination_calculator"}', 0, 1, 12, 'New'),
  ('apk-13', 'qr-code-generator', 'calculator', 'QR Code Generator', 'QR કોડ બનાવો', 'Create and share QR codes for URLs, phones, or text.', 'લિંક, મોબાઈલ નંબર કે લખાણ માટે તરત QR કોડ બનાવો.', '{"kind":"qr_code_generator"}', 0, 1, 13, 'New'),
  ('apk-14', 'all-in-one-calculator', 'calculator', 'All-in-One Calculator', 'ઓલ-ઇન-વન કેલ્ક્યુલેટર', 'Age, Loan EMI, SIP, and BMI calculators in one screen.', 'ઉંમર, EMI, SIP અને BMI કેલ્ક્યુલેટર એક જ જગ્યાએ.', '{"kind":"all_in_one_calculator"}', 1, 1, 14, 'Popular'),
  ('apk-15', 'family-tree-maker', 'pdf', 'Family Tree Maker (Pedhinamu)', 'વંશાવળી બનાવો', 'Build generation-wise family tree and export clean PDF.', 'પેઢીવાર કુટુંબની વિગતો સાથે સુંદર વંશાવળી PDF બનાવો.', '{"kind":"family_tree_maker"}', 0, 1, 15, 'New');
