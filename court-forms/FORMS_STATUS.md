# Forms Conversion Status (`court-forms`)

Each form is converted one by one from `source-forms/` / `r2-seed/pdfs/` as clean HTML rendered via `@cloudflare/puppeteer` + Chromium (`11pt` Noto Serif Gujarati), tested with empty, normal, and very long test values, and kept in `draft` until explicitly approved.

## Workflow & Audit Rules
1. **Question List Gate (Before Building):** Before building any new form, read every original PDF page as an image, reuse common questions from `shared/fields.js`, show the complete question table (`blank & page`, `question`, `type`, `required/optional`, `EXISTING / NEW / UNSURE`), and **wait** for `"questions approved"`.
2. **Question Integrity:** Never add, remove, or merge questions without user approval. Every user blank must appear in the table. Same word with different legal meaning (e.g., applicant vs. father, current vs. permanent address) must remain separate questions. Ask repeated information once and fill it everywhere. Signature, stamp, photo, and office-use blanks are not questions.
3. **Form Audit Gate:** Match every blank on the original page image with `schema.js` and `template.js` (`Form | Page | Blank text | Question ID | Result: OK / MISSING / EXTRA / WRONG PLACE`), verify rendered tagged PDF values land in the exact expected places, check for duplicate questions and `shared/fields.js` usage, and report honestly before changing approved forms. After user approves any fix, retest and show the updated PDFs.
4. **Post-Approval Immutability & Git:** Do not modify approved forms unless explicitly approved (if a shared style/helper must change, ask first and retest all approved forms). Save each approved form as its own git commit, keep old versions live until approved, and do not deploy unless asked. Run the full audit on all 29 forms and deliver one final report before deployment.
5. **Standard Form UI & Deployment Gate:** All approved forms must use the standard `HtmlFormPage` UI and work identically on Preview and Production with the same questions. Both `"ડેમો ભરો (Auto-Fill)"` and `"સાફ કરો"` are enabled on Preview and Production per user instruction (2026-12-15). Test every new form on Preview first; deploy to Production only when explicitly instructed (`"deploy"`).

## Per-Form Loop (Forms #8–#27, One at a Time)
1. **STEP 1 - QUESTIONS:** Read every page as an image. Show the question table (`blank text`, `page`, `question`, `type`, `required`, `EXISTING / NEW / UNSURE`). STOP and wait for `"questions approved"`.
2. **STEP 2 - BUILD:** Status `"draft"`. Copy every word exactly. Use the same form page design (`HtmlFormPage`), shared helpers (`shared/helpers.js`), and print style (`shared/print.css.js`).
3. **STEP 3 - TEST:** Make empty, normal, and very long PDFs with fake data. Compare every page with the original and fix differences.
4. **STEP 4 - PREVIEW:** Update Preview only. Give the user the form link and comparison images. STOP and wait for `"approved"`.
5. **STEP 5 - SAVE:** After `"approved"`: set status `"approved"`, commit, push `feat/html-chromium-forms`, update `FORMS_STATUS.md`, then start STEP 1 for the next form.

## ALWAYS
- Never deploy to production unless explicitly instructed (`"deploy"`).
- Never change approved forms or shared files without asking first.
- Login is required for PDFs (`POST /api/pdf`). Never store or log user details.
- If something fails, report honestly — never mark it as passed.
- If the chat restarts, read `FORMS_STATUS.md` and continue from there.

| # | Form ID / Slug | Form Name (Gujarati) | Status | Date |
|---:|---|---|---|---:|
| 1 | `sc-st-certificate` (`sc-caste-certificate-form`, `st-caste-certificate-form`, `caste-certificate-application`) | અનુસુચિત જાતિ / અનુસુચિત જનજાતિ પ્રમાણપત્ર (પરિશિષ્ટ : ૧/૪૦) | **approved** | 2026-12-14 |
| 2 | `income-certificate-application` | આવકનું પ્રમાણપત્ર (પરિશિષ્ટ ૧/૩૬) | **approved** | 2026-12-14 |
| 3 | `domicile-residence-certificate` | ડોમીસાઈલ / રહેઠાણ પ્રમાણપત્ર (પરિશિષ્ટ ૧/૪૨) | **approved** | 2026-12-14 |
| 4 | `ews-certificate-state-gujarat` | EWS પ્રમાણપત્ર (રાજ્ય સરકાર - પરિશિષ્ટ ક) | **approved** | 2026-12-14 |
| 5 | `apostille-document-verification` | એપોસ્ટાઇલ દસ્તાવેજ ચકાસણી | **approved** | 2026-12-14 |
| 6 | `bin-anamat-jati-pramanpatra` | બિન અનામત જાતિ પ્રમાણપત્ર | **approved** | 2026-12-14 |
| 7 | `ews-10-percent-income-asset-form` | EWS ૧૦% આવક અને મિલકત પ્રમાણપત્ર | **approved** | 2026-12-14 |
| 8 | `marriage-declaration-bride-groom-gu` | લગ્ન જાહેરાત (વધૂ / વર) | **approved** | 2026-12-14 |
| 9 | `marriage-registration-form-gujarat` | લગ્ન નોંધણી ફોર્મ | **approved** | 2026-12-14 |
| 10 | `na-permission-section-65-bharuch` | બીનખેતી (NA) પરવાનગી કલમ ૬૫ | **approved** | 2026-12-14 |
| 11 | `nationality-certificate-vadodara` | રાષ્ટ્રીયતા પ્રમાણપત્ર | **approved** | 2026-12-14 |
| 12 | `non-creamy-layer-certificate` | નોન-ક્રિમી લેયર પ્રમાણપત્ર | **approved** | 2026-12-14 |
| 13 | `official-affidavit-form-gandhinagar` | સત્તાવાર સોગંદનામું | **approved** | 2026-12-14 |
| 14 | `profession-tax-enrolment-form-3` | વ્યવસાય વેરો નોંધણી (FORM - 3) | **approved** | 2026-12-14 |
| 15 | `ration-card-cancellation-form-8` | રેશનકાર્ડ રદ કરવા (નમૂના નં. ૮) | **approved** | 2026-12-14 |
| 16 | `ration-card-correction-form-6a` | રેશનકાર્ડ સુધારા (નમૂના નં. ૬-અ) | **approved** | 2026-12-14 |
| 17 | `ration-card-division-form-5` | રેશનકાર્ડ વિભાજન (નમૂના નં. ૫) | **approved** | 2026-12-14 |
| 18 | `ration-card-duplicate-form-9` | ડુપ્લીકેટ રેશનકાર્ડ (નમૂના નં. ૯) | **approved** | 2026-12-14 |
| 19 | `ration-card-guardian-form-7` | રેશનકાર્ડ વાલી નિમણૂક (નમૂના નં. ૭) | **approved** | 2026-12-14 |
| 20 | `ration-card-member-deletion-form-4` | રેશનકાર્ડ સભ્ય કમી (નમૂના નં. ૪) | **removed** *(Archived in D1 & removed from registry — duplicate of Form 3)* | 2026-12-15 |
| 21 | `ration-card-name-addition` | રેશનકાર્ડ નામ ઉમેરો | **approved** | 2026-12-14 |
| 22 | `ration-card-new-form-2` | નવું બારકોડેડ રેશનકાર્ડ (નમૂના નં. ૨) | **approved** | 2026-12-14 |
| 23 | `ration-card-transfer-form-6b` | રેશનકાર્ડ ટ્રાન્સફર (નમૂના નં. ૬-બ) | **approved** | 2026-12-15 |
| 24 | `revenue-certified-copy-application` | મહેસૂલી પ્રમાણિત નકલ અરજી | **approved** | 2026-12-15 |
| 25 | `rti-first-appeal-prescribed-format` | RTI પ્રથમ અપીલ | **approved** | 2026-12-15 |
| 26 | `sebc-certificate-form-39` | SEBC / OBC પ્રમાણપત્ર | **approved** | 2026-12-15 |
| 27 | `senior-citizen-certificate-form-96` | સિનિયર સિટીઝન પ્રમાણપત્ર | **approved** | 2026-12-15 |
| 28 | `rti-application-form-k` | માહિતી મેળવવા માટેની અરજીનો નમૂનો - RTI (નમૂનો–ક, નિયમ–૩(૧)) | **approved** | 2026-12-21 |
| 29 | `marriage-list-forwarding-app` | લગ્ન યાદી મોકલવા માટેની અરજી (નમુનો-૧) | **approved** | 2026-12-21 |
| 30 | `marriage-registration-list-mem` | લગ્ન નોંધણીની યાદી (કલમ-૫) | **approved** | 2026-12-21 |
| 31 | `closing-pursis-court` | ક્લોજીગ પુરસીસ (કોર્ટ ફોર્મ) | **approved** | 2026-12-21 |
| 32 | `exhibit-marking-application` | દસ્તાવેજી પુરાવાને આંકે પાડવા માટેની અરજી. | **approved** | 2026-12-21 |
| 33 | `exemption-adjournment-application` | એકઝમ્પશન અરજી. / મુદ્દત અરજી (કોર્ટ ફોર્મ) | **approved** | 2026-12-21 |
| 34 | `gp-profession-tax-register-entry` | વ્યવસાય વેરા રજીસ્ટરે ધંધાની નોંધ કરવા બાબત. (ગ્રામ પંચાયત) | **approved** | 2026-12-21 |
| 35 | `gp-property-encumbrance-removal` | મિલ્કતની આકારણીમાં બોજો કમી કરવાની અરજી. (ગ્રામ પંચાયત) | **approved** | 2026-12-21 |
| 36 | `gp-property-subdivision-ab` | મિલ્કત નંબરમાં અ / બ કરવા માટેની અરજી (ગ્રામ પંચાયત) | **approved** | 2026-12-21 |
| 37 | `gp-property-name-change` | મિલ્કત નંબરમાં નામ ફેરફાર કરવા માટેની અરજી (ગ્રામ પંચાયત) | **approved** | 2026-12-21 |
| 38 | `gp-property-encumbrance-entry` | મિલ્કતની આકારણીમાં બોજો દાખલ કરવાની અરજી (ગ્રામ પંચાયત) | **approved** | 2026-12-21 |
| 39 | `gp-property-living-heirship` | મિલ્કતમાં હયાત વારસાઈ કરવા માટેની અરજી (ગ્રામ પંચાયત) | **approved** | 2026-12-21 |
| 40 | `gp-na-construction-permission` | બિનખેતીના બાંધકામની પરવાનગી મેળવવાની અરજી (ગ્રામ પંચાયત) | **approved** | 2026-12-21 |
| 41 | `gp-property-heirship` | મિલ્કત નંબરમાં વારસાઈ કરવા માટે ની અરજી (ગ્રામ પંચાયત) | **approved** | 2026-12-21 |

## Preserved Original Typos Log
- **Form 10 (`na-permission-section-65-bharuch`):** Verbatim scan spellings preserved as approved — Page 1: `કલેકરશ્રી` (3(1) & 3(2)), `(૨) રહેણાંકના હેતુ માટે` repeated for 45 days instead of બિન-રહેણાંક; Page 2: `મહેૂલ` (`વિષય` line), `કયા આવેલી છે`; Page 3: `પ્રશ્ન તળેની` (item 11); Page 5: `અઘતન` (items 2, 3), `કુલમુખત્યારનેં` (item 12); Page 6: `હવી જોઈએ` (item 1), `જોડવાન` (subtitle), `ઝોનીના` (item 3), `ઔધિગક` (item 6), `મેજીસ્ટુટની` (item 9), `માગંવામાં`, `સીવીલ અસવીએશન`, `મેળવવાન`, `નિયમોન પાલન કરવાન` (item 13), `વાયુસુનાના` (item 14), `સબંધીત` (item 15).
- **Form 11 (`nationality-certificate-vadodara`):** Verbatim scan spellings preserved as approved — `સંબેધમાં`, `સહજણાવવાનું`, `છે.મારે`, `અંગેનુ`, `ચુંટણી`, `સર્ટીફીકેટ`, printed `વડોદરા` / `વડોદરા છે.`.
- **Form 12 (`non-creamy-layer-certificate`):** Verbatim scan spellings preserved as approved — Page 1–2: `સોગંદનામુ`, `ઉલ્લેખ હોય તે  ગમે તે એક`, `શાળા છોડયાનું`, `દર્શાવતુ`, `અંગેનુ`, `પરણિત`, `ઓપરેટશ્રીએ`, `આપવાનુ`; Page 3–7: `પુરુ`, `દરજજો`, `નાંણા`, `નાટયકારો`, `દરજજાના`, `અઘતન`/`અદ્યતન`, `મેહસુલી`, `agglemeration`, `હકદાર` (P7) vs `હક્કદાર` (P11), `ખોટુ`, `વાયુસુના`-style `માગુ` / `સમજુ`; Page 8–11: `પંચનામુ`, `રૂબરૂ પુછવાથી`, `કોનુ`, `આવકર સલાહકાર`, `દુર`, `સોગંદનામુ`, `તા. ૧/૧૧/૯૫`.
- **Form 13 (`official-affidavit-form-gandhinagar`):** Verbatim scan spellings preserved as approved — `રજુ`, `મારુ પુરું`, `એક્ઝીકયુટીવ`, `ઉંમર`, `ફોટાવાળું`, `અંગૂઠાનું નિશાન`, `આ ફોર્મ મે. જાતે ભરેલું છે.`, `ઈસ્યુ કરેલ આઈડેન્ટીટી`. Page 1 Dena Bank sponsor ad omitted cleanly.
- **Form 14 (`profession-tax-enrolment-form-3`):** Verbatim scan spellings preserved — Page 1: `નમુનો – ૩`, `Profession, Traders, Callings`, `રાજય`, `apply or a certificate`, `કરૂં છું`, `પીનકોડ`; Page 2: `Annual turnover of all State / Purchases`, `Number of taxes, three wheeler of goods vehicles`, `motor Vehicles Act`, `વ્યકિત`, `સરનામાં સંબંધી`, `જગ્યા પુરતી`; Page 3: `or other places of work`, `પુરેપુરા`, `ઉત્તોત્તમ`, duplicate Voter ID checklist lines (`૨. ચૂંટણી કાર્ડ ઝેરોક્ષ`, `૩. મતદાર કાર્ડ ની ઝેરોક્ષ`), `ડોકયુમેન્ટ્સ`; Page 4: `From - 3 From`, `પુરેપુરૂં`.
- **Form 15 (`ration-card-cancellation-form-8`):** Verbatim scan spellings preserved — Page 1: `નમૂના નં: ૮`, `ઓફીસરશ્રી`, `નિવૃતિના`, `ચુકવવાની રહેશે નહિ.`, `પાછળ.................`; Page 2: `અરજી મંજૂર /નામંજૂર`, `સર્ટીફીકેટ ઇસ્યુ`; Page 3: `Ration card Cancellation Certificate`, `Shri /Smt /Miss`, `Relations`, `dtd:`, `Date: / /20`.
- **Form 16 (`ration-card-correction-form-6a`):** Verbatim scan spellings preserved — Page 1: `નમૂના નં: ૬-અ`, `વિના મુલ્યે`, `ક્લેરીકલ`, `હોઇ`, `પુરૂ સરનામુ`, `ફળીયું`, `ગેસ એજંન્સી નામ`, `કરુ છું`, `પ્રતિજ્ઞાપૂર્વક`, `થઇશ`, `નામ :-`; Page 2: `અરજી મંજૂર /નામંજૂર`, `રહેશે નહિ.`; Page 3: `સભ્યોની વિગતમાં ભૂલ છે`, `ઉમેરી શકાશે નહી`, `સ્ત્રી /પુરૂષ / ટ્રાન્સજેન્ડર`, `અંગુઠાનું નિશાન`.
- **Form 17 (`ration-card-division-form-5`):** Verbatim scan spellings preserved — P1: `વિનામુલ્યે`, `નોફોટો`, `રહિએ`, `અમારુ`, `રેશનકાર્ડે`, `માલીકીના`, `પ્રોપટી કાર્ડ`, `ભાદા કરાર`, `સંમતી`, `ચૂંટણીકાર્ડની નકલા`, `ફરજીયાત`, `એફીડેવીડ`, `અંગુઠાનું નિશાણ`; P2: `મામલતદાશ્રી`, `છી ?`, `આવકા દાખલો`, `ઉતરો રજુ`, `પુખ્તવયાના`, `કરવુ`; P3–P4: `પુરાવઓ`, `શકો છે`, `ઘાસફુશ`, `કાચી ઇટ`, `ઓરડો`, `ઓછુ`, `ભીખારી`, `ચુકવામાં`, `વળતજ મેળવે છે.?`, duplicate items 7 & 8 in `પત્રક-૨`.
- **Form 18 (`ration-card-duplicate-form-9`):** Verbatim scan spellings preserved — P1: `નમૂના નં: ૯`, `વિના મૂલ્યે`, `ફળીયું/ઝોનલનું નામ`, `કરૂ છું`, `ભીંજાઇ`, `ફાટી ગયુ છે`, `ખોવાઇ`, `સદરહુ`, `પ્રતિજ્ઞાપુર્વક`, `થઇશ`; P2: `અરજી મંજૂર /નામંજૂર`, `સતા`, `એફીડેવીટ રજુ`, `રહેશે નહિ.`.
- **Form 19 (`ration-card-guardian-form-7`):** Verbatim scan spellings preserved — P1: `નમૂના નં:- ૭`, `નિમણૂંક`, `બિમારીના`, `વસાત`, `ધરાવતાં ઇસમને`, `નિમવા`, `પુરૂ નામ`, `નિમણુક`, `ચુકવવાની રહેશે નહિ.`; P2: `મંજુર`, `તદ્દનુસાર`.
- **Form 21 (`ration-card-name-addition`):** Verbatim scan spellings preserved — P1: `નમૂનો નં:- ૩`, `/૨૦૧`, `પુરૂ સરનામુ`, `ફળીયું`, `ઇ-મેઇલ આઇડી`, `સભ્યોસભ્યોનું`, `હોઇ`, `સામેલ છે`, `સ્ત્રી/પુરૂષ/ ટ્રાન્સજેન્ડર`, `વિશેષ માહિતી (નોંધ 3 માટે)`; P2: `મરજીયાત`, `પ્રમાણીત` / `પ્રામાણીત`, `ફરજીયાત`, `એફીડેવીટ`, `થઇશ`; P3: `અરજી મંજૂર /નામંજૂર`, `રહેશે નહિ.`. Accidental blank Page 4 omitted cleanly.
- **Form 22 (`ration-card-new-form-2`):** Verbatim scan spellings preserved — P1: `નમૂના નં.૨`, `વિનામુલ્યે`, `પુરૂ નામ`, `સર્નામે રહુ છું.`, `પુરુ સરનામુ`, `ફળીયુ`, `પત્રકમા રજૂ કરુ છું`, `થઇશ`; P2: `નવા બારકોડેડ રેશનકાર્ડ માટે કુટુંબના સભ્યોની વિગતો`, `પૂરાવા`, `નકલા`, `ન6બર`, `ફરજીયાત`, `એફીડેવીડ`; P3–P5: `મામલતદાશ્રી`, `સતા`, `છી ?`, `આવકા દાખલો`, `ઉતરો`, `પુખ્તવયાના`, `પુરાવઓ`, `શકો છે`, `ઘાસફુશ`, `કાચી ઇટ`, `વળતજ`, duplicate items 7 & 8 in `પત્રક-૨`.
- **Form 23 (`ration-card-transfer-form-6b`):** Verbatim scan spellings preserved — P1: `નમૂના નં: ૬-બ`, `જીલ્લામાં`, `અરજદાર નું નામ`, `હોઇ`, `આધાર પૂરાવો`, `પુરૂ સરનામું`, `ફળીયું`, `ગેસ એજંન્સી નામ`, `ઝૂપડપટ્ટીનાં`, `ચુકવવાની રહેશે નહિ.`, `રજૂ કરૂ છું.`, `થઇશ`; P2: `અરજી મંજૂર /નામંજૂર`; P3: `સભ્યોની વિગતમાં ભૂલ છે`, `ઉમેરી શકાશે નહી`, `સ્ત્રી /પુરૂષ / ટ્રાન્સજેન્ડર`, `અંગુઠાનું નિશાન`.
- **Form 24 (`revenue-certified-copy-application`):** Restored photocopy-faded `જી` / `જિ` glyphs cleanly (`અરજી`, `પ્રમાણિત નકલો મેળવવા બાબતનું અરજીપત્ર` without duplicate `બાબતનુ`, `કલેકટર અને જિલ્લા મેજીસ્ટ્રેટશ્રીની કચેરી,`, and `અરજીપત્રક સ્વીકાર્યું`), kept `અરજદારની સહી / નામ / અંગુઠાનું નિશાન` on one right-aligned line, and preserved remaining original text verbatim (`મુદા`, `જબનાં`, `સનદના કિસ્સામા`, `વિગેરે ના`, `હીત સંબંધી`, `રજુ`, `પુર્તતા`, `નહી`).
- **Form 25 (`rti-first-appeal-prescribed-format`):** Verbatim printed wording preserved (`નમૂનો-ચ`, `કલેકટર કચેરી, વડોદરા.`, `મારા અરજીની`, `પુરૂં સરનામું`, `કેસ ની`, `/ ૨૦૧` on P2 bottom date); removed outdated `૨૦૧૪` year in P1 top-right `કચેરીના ઉપયોગ માટે` box (left blank for any year), and omitted decorative clip-art stamp and `D:\RTI\APPEAL FORM.doc` file-path artifact cleanly.
- **Form 26 (`sebc-certificate-form-39`):** Verbatim scan wording & typos preserved — P1: `મુદા નં. ૩૯`, `મજુર સમાજકલ્યાણ`, `સતાધિકારી`, `મુજબ નાં`, `સ્કુલ લિવિંગ સર્ટીફીકેટ`; P2: `મુળ વતનનું નામ`, `ફોજદારી ગુન્હો`, `રજુ`; P3: `દર્શાવિલ`/P4: `પુછવાથી`, `કબુલ`, `રહીશ હોવા`; P5: `એક્ઝિક્યુટીવ`, `જ્ઞાતિવર્ગ સમક્ષના`, `દર્શાવિલ`; P6: `લાથગુ પડતું નથી`, `પુર્તતા`, `અરજી પત્રક સ્વીકાર્યુ`; wrapped `.` on checklist row `૧૦.` kept cleanly inside its cell.
- **Form 27 (`senior-citizen-certificate-form-96`):** Verbatim scan wording & typos preserved — P1: `સતાધિકારી`, `૧ દિવસ`, `સંપુર્ણ`, `રજુ`, `રૂબરૂમાંજ`, `સીનીયર સીઝીઝન`, `અરજીપત્રક સ્વીકાર્યુ`; P2: `ઉપર્યુકત`, `દર્શાવિલ`, `શિષ્યવૃતિ`, `જરૂરીયાત`, `તમામ સ્ત્રોતોમાંથી થતી કુલ આવક` in declaration, `ફોજદારી ગુન્હો`.
- **Form 28 (`rti-application-form-k`, Batch 2 #1):** Verbatim printed wording preserved (`સરનામુ:`, `પૂરુ સરનામુ`, `ચુકવેલી`, `ચોટાડેલ`, `બિડેલ`, `રૂા.૨૦/–`, `*લાગુ પડતુ ન હોય તે છેકી નાંખવું.`); no meaning-changing typos. Gazette running headers (`PART IV-A] GUJARAT GOVERNMENT GAZETTE EX., 26-04-2010`, `61-5` / `61-6`) omitted cleanly. No strikethroughs applied to `*(૧)`–`*(૬)`.
- **Form 29 (`marriage-list-forwarding-app`, Batch 2 #2):** `all dhkhla.pdf` p9 verbatim wording preserved (`નમુનો-૧`, `આવેલશરતોનું`, `અનપ`, `પત્નિની સહી`, `(બે નકલમાં )`); no meaning-changing typos. `Page 9` PDF label omitted cleanly.
- **Form 30 (`marriage-registration-list-mem`, Batch 2 #3):** `all dhkhla.pdf` p10 verbatim wording preserved (`માટ`, `પુરતી`, `પુરૂ`, `અપરણીત`/`પરણીત`, skipped `(ઘ)` in items 8–9), including **2 meaning-changing typos flagged for advocate**: (1) item `૪.(છ)` under Bride repeats male wording `વિધુર` and `કેટલી પત્નીઓ હયાત છે?`; (2) item `૯.(ક)` repeats `પ્રથમ સાક્ષીનું પુરૂ નામ`. `Page 10` PDF label omitted cleanly. Age validation enforced (groom 21+, bride 18+).
- **Form 31 (`closing-pursis-court`, Batch 2 #4):** `CLOSING PURSIS.pdf` verbatim wording preserved (`ક્લોજીગ પુરસીસ`, `નંબર.:-`, `પ્રા.વાદી`, `તર્ફે`, `વકીલીશ્રી`, `માનસર`, `લેખીત મૌખીક`, `નામ.કોર્ટને`). Hardcoded advocate name `જે.એસ.શેખ` removed (`advocate_name` optional, blank default). No meaning-changing typos.
- **Form 32 (`exhibit-marking-application`, Batch 2 #5):** `આંકે પાડવાની અરજી.pdf` verbatim wording preserved (`વિરુધ્ધ`, `લીસ્ટથી`, `પ્રમાણીક`, `રજુ`, `દસ્તાવેજી પુરાવા ને`, `લઇ`, `હિત માં`, `રહે હુકમ`, `ફરમાશોજી.`); `/20` shown only when `case_number` is empty. No meaning-changing typos.
- **Form 33 (`exemption-adjournment-application`, Batch 2 #6):** `મુદ્દત અરજી.docx` verbatim wording preserved (`એકઝમ્પશન અરજી.`, `પ્રા.વાદી`, `માનસર`, `નહી`, `હિતમા`, `મહે.કરશોજી.`, `પૂરતુ`, `મંજુર`, `તર્ફે`), including **2 meaning-changing typos flagged for advocate**: (1) `હાજરી ઘણી` (instead of `ગણી`); (2) `મે મેં.કરશોજી.` (repeated/garbled).
- **Form 34 (`gp-profession-tax-register-entry`, Batch 2 #7):** `GRAM PANCHAYAT..pdf` p1 verbatim wording preserved (`મે, વ્યવસાય વેરા અધિકારીશ્રી,`, `રજીસ્ટરેધંધાની`, `માસ /વર્ષ થી`); handwritten name and double `Scanned with CamScanner` watermark excluded; `panchayat_name` and `market_area` kept optional with blank defaults (placeholders only). No meaning-changing typos.
- **Form 35 (`gp-property-encumbrance-removal`, Batch 2 #8):** `GRAM PANCHAYAT..pdf` p2 verbatim wording preserved (`તલાટી કમ મંત્રી શ્રી,`, `ઉપરોકત`, `વિષય ના`, `સામેલ છે..`, `લ્હેણું`, `પૂરતુ`); double `Scanned with CamScanner` watermark omitted; `panchayat_name`, `office_taluka`, `office_district` optional with blank defaults (placeholders only). No meaning-changing typos.
- **Form 36 (`gp-property-subdivision-ab`, Batch 2 #9):** `GRAM PANCHAYAT..pdf` p3 verbatim wording preserved (`તલાટી કમ મંત્રી શ્રી,`, `બાબત....`, `ઉપરોકત`, `વિષય ના`, `સામેલ છે..`, `લ્હેણું`, `પૂરતુ`); double `Scanned with CamScanner` watermark omitted; `panchayat_name`, `office_taluka`, `office_district` optional with blank defaults (placeholders only). No meaning-changing typos.
- **Form 37 (`gp-property-name-change`, Batch 2 #10):** `GRAM PANCHAYAT..pdf` p4 verbatim wording preserved (`તલાટી કમ મંત્રી શ્રી,`, `ઉપરોકત`, `વિષય ના`, `સામેલ છે..`, `લ્હેણું`, `પૂરતું`), including **1 meaning-changing typo flagged for advocate**: **`માલિકિ લકકે`** (instead of `માલિકી હક્કે`); double `Scanned with CamScanner` watermark omitted; blank GP defaults (placeholders only).
- **Form 38 (`gp-property-encumbrance-entry`, Batch 2 #11):** `GRAM PANCHAYAT..pdf` p5 verbatim wording preserved (`તલાટી કમ મંત્રી શ્રી,`, `ઉપરોકત`, `વિષય ના`, `તારણ માં`, `માલિકી ની છે.`, `સામેલ છે..`, `લ્હેણું`, `પૂરતું`); double `Scanned with CamScanner` watermark omitted; blank GP defaults (placeholders only). No meaning-changing typos.
- **Form 39 (`gp-property-living-heirship`, Batch 2 #12):** `GRAM PANCHAYAT..pdf` p6 verbatim wording preserved (`તલાટી કમ મંત્રી શ્રી,`, `ઉપરોકત`, `નથી.આ સાથે`, `સામેલ છે..`, `લ્હેણું`, `પૂરતું`, `કચેરીના ઉપયોગ માટે.`); double `Scanned with CamScanner` watermark omitted; blank GP defaults (placeholders only); heir 1 required, heirs 2–4 in `extraGroup`. No meaning-changing typos.
- **Form 40 (`gp-na-construction-permission`, Batch 2 #13):** `GRAM PANCHAYAT..pdf` p7 verbatim wording preserved (`તલાટી કમ મંત્રી શ્રી,`, `રે.સર્વે.નંબર` / `રે.સર્વે નંબર`, `ઉપરોકત`, `બિનખેતી ના`, `જમીન માં`, `સામેલ છે..`, `લ્હેણું`, `પૂરતું`, `કચેરીના ઉપયોગ માટે.`); clean rectangular office-use box; double `Scanned with CamScanner` watermark omitted; blank GP defaults (placeholders only). No meaning-changing typos.
- **Form 41 (`gp-property-heirship`, Batch 2 #14):** `GRAM PANCHAYAT..pdf` p8 verbatim wording preserved (`તલાટી કમ મંત્રી શ્રી,`, `મિલ્કત નંબરમાં વારસાઈ કરવા માટે ની અરજી`, `ઉપરોકત`, `માલીક`, `વારસદારોને નામ`, `નથી.આ સાથે`, `સામેલ છે..`, `મરણ નો દાખલો`, `કચેરીના ઉપયોગ માટે.`); closed rectangular office-use box; double `Scanned with CamScanner` watermark omitted; blank GP defaults (placeholders only); separate `existing_owner_name` & `deceased_owner_name`; heir 1 required, heirs 2–4 in `extraGroup`. No meaning-changing typos.
