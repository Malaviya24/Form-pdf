import { esc } from '../../shared/helpers.js';
import {
  cleanStr,
  formatAddress,
  formatAmountInr,
  formatDateStr,
  getP2StatusSentence,
  getP5StatusSentence,
  isApplicantPatient,
  resolvePatientAge,
  resolvePatientName,
  resolveRelation,
  resolveSignerAge,
  shouldIncludeChecklist,
  toGuDigits,
} from './logic.js';

function dotVal(v, minW = 90) {
  const s = cleanStr(v);
  if (!s) return `<span class="cm-blank" style="min-width:${minW}px;"></span>`;
  return `<span class="cm-val">${esc(s)}</span>`;
}

function dotDigits(v, minW = 90) {
  const s = cleanStr(v);
  if (!s) return `<span class="cm-blank" style="min-width:${minW}px;"></span>`;
  return `<span class="cm-val">${esc(toGuDigits(s))}</span>`;
}

function dotDate(raw, minW = 90) {
  const f = formatDateStr(raw);
  if (!f) return `<span class="cm-blank" style="min-width:${minW}px;"></span>`;
  return `<span class="cm-val">${esc(f)}</span>`;
}

function dotAmt(raw, minW = 95) {
  const f = formatAmountInr(raw);
  if (!f) return `<span class="cm-blank" style="min-width:${minW}px;"></span>`;
  return `<span class="cm-val">₹ ${esc(f)}/-</span>`;
}

function lineValFull(v) {
  const s = cleanStr(v);
  return s ? `<span class="cm-line-text">${esc(s)}</span>` : '&nbsp;';
}

export default function template(data = {}) {
  const isSelf = isApplicantPatient(data);
  const includeP1 = shouldIncludeChecklist(data);

  const applicantName = cleanStr(data.name);
  const mobile = cleanStr(data.mobile);
  const patientName = resolvePatientName(data);
  const patientAgeRaw = cleanStr(data.patient_age);
  const patientAgeDisplay = patientAgeRaw ? toGuDigits(patientAgeRaw) : (isSelf ? 'પુખ્ત' : '');
  const signerAgeDisplay = toGuDigits(resolveSignerAge(data));
  const relation = resolveRelation(data);

  const aadhaar = cleanStr(data.aadhaar_no);
  const rationCard = cleanStr(data.ration_card_no);
  const hasPmjay = cleanStr(data.has_pmjay_card); // 'હા' | 'ના' | ''
  const pmjayNo = hasPmjay === 'ના' ? '—' : cleanStr(data.pmjay_card_no);

  const village = cleanStr(data.village);
  const taluka = cleanStr(data.taluka);
  const district = cleanStr(data.district);
  const fullAddress = formatAddress(data);

  const hospitalName = cleanStr(data.hospital_name);
  const hospitalContact = cleanStr(data.hospital_contact);
  const hospitalLine = [hospitalName, hospitalContact ? toGuDigits(hospitalContact) : '']
    .filter(Boolean)
    .join(', ');
  const diseaseName = cleanStr(data.disease_name);
  const patientStatus = cleanStr(data.patient_status);

  const admitDate = formatDateStr(data.admit_date);
  const opDate = formatDateStr(data.operation_date);
  const dischargeDate = formatDateStr(data.discharge_date);

  const appDate = formatDateStr(data.date);
  const estCost = formatAmountInr(data.estimated_cost);
  const advAmt = formatAmountInr(data.advance_amount);

  // Page 2 body fragments
  const p2WhoHtml = isSelf
    ? `મને (નામ ${dotVal(applicantName, 145)}, ઉ.વ.આ. ${dotVal(patientAgeDisplay || 'પુખ્ત', 50)})`
    : `મારા ${dotVal(relation, 65)} નામે ${dotVal(patientName, 140)}, ઉ.વ.આ. ${dotVal(patientAgeDisplay, 50)}`;

  const p2StatusSentence = getP2StatusSentence(patientStatus);
  const p2PmjaySentence =
    hasPmjay === 'હા'
      ? 'ઉપરાંત અમારું કુટુંબ PMJAY યોજના હેઠળનું કાર્ડ ધરાવે છે. પરંતુ ઉપરોક્ત રોગ માટે સદર હોસ્પિટલમાં PMJAY કાર્ડની કેશલેશ સુવિધા નથી.'
      : hasPmjay === 'ના'
        ? 'ઉપરાંત અમારું કુટુંબ PMJAY યોજના હેઠળનું કાર્ડ ધરાવતું નથી.'
        : 'ઉપરાંત અમારું કુટુંબ PMJAY યોજના હેઠળનું કાર્ડ ધરાવે છે/ધરાવતું નથી.';

  // Page 4 declaration fragment (no duplicate પોતે!)
  const p4WhoHtml = isSelf
    ? `મેં પોતે`
    : `મારા ${dotVal(relation, 70)} નામે ${dotVal(patientName, 150)}`;

  // Page 5 undertaking fragments (clean, aligned to has_pmjay_card & patient_status)
  const p5PmjayOwnerHtml =
    hasPmjay === 'હા'
      ? `કાર્ડ ધરાવે છે. જેનો નંબર ${dotVal(pmjayNo, 140)} છે.`
      : hasPmjay === 'ના'
        ? `કાર્ડ ધરાવતા નથી.`
        : `કાર્ડ ધરાવે છે/ધરાવતા નથી. જેનો નંબર ${dotVal('', 130)} છે.`;

  const p5PmjayNotUsedHtml =
    hasPmjay === 'હા'
      ? 'કુટુંબ ઉપર દર્શાવેલ કાર્ડ ધરાવતા હોવા છતાં સદર હોસ્પિટલમાં આ કાર્ડ ચાલતું નથી.'
      : hasPmjay === 'ના'
        ? 'આ કાર્ડ અમે ધરાવતા નથી.'
        : 'કુટુંબ ઉપર દર્શાવેલ કાર્ડ ધરાવતા હોવા છતાં સદર હોસ્પિટલમાં આ કાર્ડ ચાલતું નથી./આ કાર્ડ અમે ધરાવતા નથી.';

  const p5WhoHtml = isSelf
    ? `હું પોતે`
    : `મારા ${dotVal(relation, 70)} નામે ${dotVal(patientName, 145)}`;

  const p5StatusSentence = getP5StatusSentence(patientStatus);

  const p1Html = includeP1 ? `
  <!-- PAGE 1: CHECKLIST -->
  <div class="cm-page">
    <div class="cm-p1-title">
      કિડની/હૃદય/કેન્સર/લીવર/થેલેસેમીયા મેજર (બોનમેરો ટ્રાન્સપ્લાન્ટ)/હૃદય ટ્રાન્સપ્લાન્ટ/ફેફસા ટ્રાન્સપ્લાન્ટ/હૃદય અને ફેફસા ટ્રાન્સપ્લાન્ટ જેવા ગંભીર રોગોની સારવાર/ઓપરેશનના ખર્ચને પહોંચી વળવા માટે
    </div>
    <div class="cm-p1-sub">
      માન. મુખ્યમંત્રીશ્રીના રાહતફંડમાંથી સહાય મેળવવા માટે નીચેના કાગળો રજૂ કરવાના હોય છે.<br/>
      આ વિગતો cmo.gujarat.gov.in પરથી પણ ઓનલાઈન મેળવી શકાશે.
    </div>

    <div class="cm-chk-list">
      <div class="cm-chk-row"><div class="cm-chk-no">(૧)</div><div class="cm-chk-body"><strong>અરજી:</strong> માન. મુખ્યમંત્રીશ્રીને સંબોધન કરતી સહાય માટેની અરજી. (અરજીનો નમૂનો આ સાથે સામેલ રાખેલ છે.)</div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૨)</div><div class="cm-chk-body"><strong>કેસપેપર્સ:</strong> હોસ્પિટલના ઓ.પી.ડી. કેસ પેપર્સ કે જેમાં દર્દીનું નામ, સરનામુ, મોબાઈલ નંબર, ઉંમર વગેરે સહિતની વિગતો સાથેની ઝેરોક્ષ નકલ.</div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૩)</div><div class="cm-chk-body"><strong>ખર્ચનો અંદાજ:</strong> હોસ્પિટલએ આપેલ સારવાર/ઓપરેશન ખર્ચનો અંદાજ <u><strong>અસલમાં</strong></u> રજૂ કરવો.</div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૪)</div><div class="cm-chk-body"><strong>ડોક્ટરનું પ્રમાણપત્ર:</strong> હોસ્પિટલમાં ઓપરેશન કરવાનું બાકી છે તે મુજબનું સંબંધિત ડોક્ટરનું પ્રમાણપત્ર <u><strong>અસલમાં</strong></u> રજૂ કરવું.<br/><strong>નોંધ:</strong> (૧) ઓપરેશન થઈ ગયેલ હોય કે (૨) સહાય મંજૂર થયા પહેલાં ઓપરેશન કરાવવામાં આવેલ હોય તેવા કેસોમાં વિચારણા કરવામાં આવશે નહીં.</div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૫)</div><div class="cm-chk-body"><strong>રેશનકાર્ડ:</strong> રેશનકાર્ડની <u><strong>સ્વપ્રમાણિત નકલ.</strong></u></div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૬)</div><div class="cm-chk-body"><strong>અરજદાર/દર્દીના PMJAY</strong> (પ્રધાનમંત્રી જન આરોગ્ય યોજના) કાર્ડની <u><strong>સ્વપ્રમાણિત નકલ.</strong></u></div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૭)</div><div class="cm-chk-body"><strong>આધાર કાર્ડ:</strong> આધારકાર્ડની <u><strong>સ્વપ્રમાણિત નકલ.</strong></u></div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૮)</div><div class="cm-chk-body"><strong>આવકનો દાખલો:</strong> આપના કુટુંબની વાર્ષિક આવક અંગે સંબંધિત સક્ષમ સત્તાધિકારીશ્રીના આવકના દાખલાની <u><strong>સ્વપ્રમાણિત નકલ</strong></u> રજૂ કરવી.</div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૯)</div><div class="cm-chk-body">સ્વઘોષણા (Self-Declaration) <u><strong>અસલમાં</strong></u> રજૂ કરવું. (નમૂનો સામેલ છે.)</div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૧૦)</div><div class="cm-chk-body"><strong>ફોર્મ:</strong> આ સામે સામેલ રાખેલ નમૂના મુજબનું ફોર્મ ભરીને <u><strong>અસલમાં</strong></u> રજૂ કરવું. (નમૂનો સામેલ છે.)</div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૧૧)</div><div class="cm-chk-body"><strong>બાંહેધરી પત્ર:</strong> આ સામે સામેલ રાખેલ નમૂના મુજબનું ફોર્મ ભરીને <u><strong>અસલમાં</strong></u> રજૂ કરવું. (નમૂનો સામેલ છે.)</div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૧૨)</div><div class="cm-chk-body"><strong>હોસ્પિટલમાંથી મેળવવાનો પત્ર:</strong> આ સામે સામેલ રાખેલ નમૂના મુજબ લખાણ <u><strong>અસલમાં</strong></u> રજૂ કરવું. (નમૂનો સામેલ છે.)</div></div>
      <div class="cm-chk-row"><div class="cm-chk-no">(૧૩)</div><div class="cm-chk-body"><strong>ભલામણપત્ર:</strong> માન. મુખ્યમંત્રીશ્રીના રાહતફંડમાંથી દર્દીને સહાય આપવા અંગે માન. સંસદસભ્યશ્રી અથવા માન. ધારાસભ્યશ્રીના ભલામણપત્ર <u><strong>અસલમાં</strong></u> રજૂ કરવો. (આ ભલામણપત્ર માન. મુખ્યમંત્રીશ્રીને સંબોધન કરીને લાવવા વિનંતી.)</div></div>
    </div>

    <div class="cm-note-row">
      <div class="cm-note-lbl">નોંધ:</div>
      <div class="cm-note-body">
        અમદાવાદ સિવિલ હોસ્પિટલ કેમ્પસ ખાતે આવેલ (૧) ઈન્સ્ટીટ્યુટ ઓફ કિડની ડીસીઝ એન્ડ રીસર્ચ સેન્ટર, અમદાવાદ (૨) યુ. એન. મહેતા ઈન્સ્ટીટ્યુટ ઓફ કાર્ડિયોલોજી એન્ડ રીસર્ચ સેન્ટર, અમદાવાદ અને (૩) એમ. પી. શાહ કેન્સર ઈન્સ્ટીટ્યુટ, અમદાવાદ ખાતે સરકારશ્રીની વિવિધ યોજનાઓ જેવી કે, (૧) લો-ઈન્કમ ગ્રુપ (૫૦ ટકા સહાય) યોજના, (૨) PMJAY યોજના (મુખ્યમંત્રી અમૃતમ – મા, મુખ્યમંત્રી અમૃતમ વાત્સલ્ય યોજના), (૩) શાળા આરોગ્ય તપાસણી કાર્યક્રમ વિગેરે યોજનાઓ હેઠળ સારવાર લઈ રહ્યા હોય તો તેમણે માન. મુખ્યમંત્રીશ્રી રાહતફંડમાંથી સહાય મેળવવા કરેલ અરજીમાં સ્પષ્ટ ઉલ્લેખ કરવો જરૂરી છે.
      </div>
    </div>
  </div>` : '';

  const p2BreakClass = includeP1 ? 'cm-page new-page' : 'cm-page';

  return `<style>
  @page { size: A4 portrait; margin: 14mm 16mm 14mm 16mm; }
  .cm-doc { font-family: "Noto Serif Gujarati", "Noto Sans Gujarati", "Nirmala UI", serif; color: #000; font-size: 10.6pt; line-height: 1.65; }
  .cm-page { box-sizing: border-box; }
  .cm-page.new-page { page-break-before: always; break-before: page; }
  .cm-val { font-weight: 700; border-bottom: 1px dotted #000; padding: 0 4px; overflow-wrap: anywhere; }
  .cm-blank { display: inline-block; border-bottom: 1px dotted #000; height: 1em; vertical-align: baseline; }
  .cm-line-text { font-weight: 700; overflow-wrap: anywhere; }

  /* Page 1 */
  .cm-p1-title { text-align: center; font-weight: 700; font-size: 10.6pt; text-decoration: underline; text-underline-offset: 3px; line-height: 1.55; margin: 0 0 8px 0; }
  .cm-p1-sub { text-align: center; font-weight: 700; font-size: 10.5pt; line-height: 1.55; margin: 0 0 14px 0; }
  .cm-chk-list { margin: 0 0 12px 0; }
  .cm-chk-row { display: flex; gap: 10px; margin: 5px 0; text-align: justify; align-items: flex-start; font-size: 10pt; line-height: 1.52; }
  .cm-chk-no { min-width: 30px; flex-shrink: 0; font-weight: 700; }
  .cm-chk-body { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .cm-note-row { display: flex; gap: 10px; margin-top: 12px; font-size: 9.8pt; line-height: 1.52; text-align: justify; }
  .cm-note-lbl { min-width: 44px; flex-shrink: 0; font-weight: 700; }
  .cm-note-body { flex: 1; }

  /* Page 2 */
  .cm-top-sender { margin-left: 43%; width: 57%; font-size: 10.2pt; line-height: 1.6; }
  .cm-top-sender-row { display: flex; align-items: baseline; gap: 4px; margin: 2px 0; }
  .cm-top-sender-val { flex: 1; border-bottom: 1px dotted #000; min-height: 1.15em; padding-left: 4px; font-weight: 700; overflow-wrap: anywhere; }
  .cm-addr { margin: 12px 0 14px 0; font-size: 10.5pt; line-height: 1.5; }
  .cm-subj { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; margin: 10px 0 12px 0; line-height: 1.55; overflow-wrap: anywhere; }
  .cm-para { text-align: justify; text-indent: 34px; margin: 8px 0; overflow-wrap: anywhere; }
  .cm-sig-block-right { margin-top: 26px; margin-left: 48%; width: 52%; line-height: 2.0; break-inside: avoid; }
  .cm-sig-line-row { display: flex; align-items: flex-end; gap: 6px; margin: 8px 0; }
  .cm-sig-dot { flex: 1; border-bottom: 1px dotted #000; min-height: 1.15em; }

  /* Page 3 */
  .cm-h-main { text-align: center; font-weight: 700; font-size: 11.4pt; text-decoration: underline; text-underline-offset: 4px; margin: 0 0 14px 0; }
  .cm-h-decl { text-align: center; font-weight: 700; font-size: 13.5pt; text-decoration: underline; text-underline-offset: 4px; margin: 6px 0 18px 0; }
  .cm-form-row { display: flex; align-items: flex-start; gap: 8px; margin: 7px 0; font-size: 10.3pt; line-height: 1.55; }
  .cm-form-no { min-width: 30px; flex-shrink: 0; }
  .cm-form-body { flex: 1; min-width: 0; }
  .cm-inline-fill { display: flex; align-items: baseline; gap: 6px; }
  .cm-fill-line { flex: 1; border-bottom: 1px dotted #000; min-height: 1.15em; padding: 0 4px; font-weight: 700; overflow-wrap: anywhere; }
  .cm-sub-item { margin: 5px 0 5px 38px; font-size: 10.2pt; }
  .cm-two-col-footer { width: 100%; border-collapse: collapse; margin-top: 24px; break-inside: avoid; }
  .cm-two-col-footer td { border: none; padding: 3px 4px; vertical-align: top; }

  /* Page 6 */
  .cm-p6-top { padding-bottom: 10px; }
  .cm-p6-sep { height: 22px; }
  .cm-p6-hosp-head { text-align: center; font-weight: 700; font-size: 11pt; border-bottom: 1.4px solid #000; padding-bottom: 3px; margin: 0 0 2px 0; }
  .cm-p6-hosp-sub { text-align: center; font-weight: 700; font-size: 9.8pt; margin: 0 0 8px 0; }
  .cm-hosp-row { display: flex; align-items: flex-start; gap: 6px; margin: 4.5px 0; font-size: 9.6pt; line-height: 1.48; }
  .cm-hosp-no { min-width: 28px; flex-shrink: 0; }
  .cm-hosp-body { flex: 1; min-width: 0; }
  .cm-hosp-line { flex: 1; border-bottom: 1px dotted #000; height: 1em; display: inline-block; }
  .cm-hosp-footer { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 9.8pt; break-inside: avoid; }
  .cm-hosp-footer td { border: none; padding: 3px 4px; vertical-align: top; }
  .cm-hosp-sig-line { border-top: 1px dotted #000; padding-top: 4px; text-align: center; display: inline-block; min-width: 230px; }
</style>

<div class="cm-doc">
  ${p1Html}

  <!-- PAGE 2: APPLICATION TO HON. CM -->
  <div class="${p2BreakClass}">
    <div class="cm-top-sender">
      <div class="cm-top-sender-row"><span>અરજદારનું નામ:</span><span class="cm-top-sender-val">${lineValFull(applicantName)}</span></div>
      <div class="cm-top-sender-row"><span>દર્દીનું નામ:</span><span class="cm-top-sender-val">${lineValFull(patientName)}</span></div>
      <div class="cm-top-sender-row"><span>અરજદારનો દર્દી સાથેનો સંબંધ:</span><span class="cm-top-sender-val">${lineValFull(relation)}</span></div>
      <div class="cm-top-sender-row"><span>દર્દીની ઉંમર:</span><span class="cm-top-sender-val">${lineValFull(patientAgeDisplay)}</span></div>
      <div class="cm-top-sender-row"><span>પત્ર વ્યવહારનું સરનામું:</span><span class="cm-top-sender-val">${lineValFull(fullAddress)}</span></div>
      <div class="cm-top-sender-row"><span>મોબાઈલ નં.:</span><span class="cm-top-sender-val">${lineValFull(mobile ? toGuDigits(mobile) : '')}</span></div>
      <div class="cm-top-sender-row"><span>તારીખ:</span><span class="cm-top-sender-val">${lineValFull(appDate)}</span></div>
    </div>

    <div class="cm-addr">
      પ્રતિ,<br/>
      માન. મુખ્યમંત્રીશ્રી,<br/>
      ગુજરાત રાજ્ય (જનસંપર્ક એકમ),<br/>
      ભોંયતળીયે, સ્વર્ણિમ સંકુલ-૨,<br/>
      સરદાર પટેલ ભવન, સચિવાલય, ગાંધીનગર.
    </div>

    <div class="cm-subj">
      વિષય: માન. મુખ્યમંત્રીશ્રીના રાહતફંડમાંથી ${dotVal(diseaseName, 140)} રોગની સારવાર/ઓપરેશન માટે સહાય મંજૂર કરવા બાબત.
    </div>

    <p style="margin: 10px 0;">માનનીય સાહેબશ્રી,</p>

    <p class="cm-para">
      સવિનય ઉપરોક્ત વિષયના સંદર્ભમાં જણાવવાનું કે, હું ${dotVal(applicantName, 165)} ઉપરોક્ત સરનામે મારા પરિવાર સાથે રહું છું. મારા પરિવારમાં ${p2WhoHtml} ને ${dotVal(diseaseName, 110)} રોગની સારવાર/ઓપરેશન કરાવવાની જરૂરીયાત ઉભી થઈ છે. સદર રોગની સારવાર ${dotVal(hospitalName, 145)} હોસ્પિટલ ખાતે ${patientStatus === 'હોસ્પિટલમાંથી રજા આપવામાં આવેલ છે' || patientStatus === 'સારવાર-ઓપરેશન થઈ ગયેલ છે' ? 'લેવામાં આવેલ છે.' : 'ચાલી રહી છે.'} સદર હોસ્પિટલ દ્વારા સારવાર/ઓપરેશનના ખર્ચનો અંદાજ ${dotAmt(data.estimated_cost, 95)} આપવામાં આવેલ છે. પરંતુ અમારા કુટુંબની આર્થિક પરિસ્થિતિ સારી ન હોઈ/ખૂબજ નબળી હોઈ, આ ખર્ચ કરવા માટે અમારું કુટુંબ સક્ષમ નથી. તેથી અમો આ ખર્ચ કરવા માટે ખૂબજ હાડમારી ભોગવી રહ્યા છીએ. ${p2StatusSentence ? `${esc(p2StatusSentence)} ` : ''}${p2PmjaySentence} તો મારી ઉપરોક્ત હકીકત ધ્યાને લઈને મને માન. મુખ્યમંત્રીશ્રીના રાહતફંડમાંથી સહાય મંજૂર કરવા વિનંતી છે.
    </p>

    ${dischargeDate ? `<p class="cm-para">
      વધુમાં જણાવવાનું કે, તા. <span class="cm-val">${esc(dischargeDate)}</span> ના રોજ હોસ્પિટલમાંથી રજા આપવામાં આવેલ છે.
    </p>` : ''}

    <div class="cm-sig-block-right">
      <div class="cm-sig-line-row"><span>દર્દીની સહી :</span><span class="cm-sig-dot"></span></div>
      <div class="cm-sig-line-row"><span>દર્દીના સગાની સહી :</span><span class="cm-sig-dot"></span></div>
    </div>
  </div>

  <!-- PAGE 3: APPLICANT / PATIENT DETAILS (1-12) -->
  <div class="cm-page new-page">
    <div class="cm-h-main">માન. મુખ્યમંત્રીશ્રીના રાહતફંડમાંથી સહાય મેળવવા માટે અરજદાર/દર્દીએ રજૂ કરવાની વિગત</div>

    <div class="cm-form-row">
      <div class="cm-form-no">(૧)</div>
      <div class="cm-form-body cm-inline-fill"><span>અરજદારનું નામ:</span><span class="cm-fill-line">${lineValFull(applicantName)}</span></div>
    </div>

    <div class="cm-form-row">
      <div class="cm-form-no">(૨)</div>
      <div class="cm-form-body cm-inline-fill"><span>દર્દીનું નામ:</span><span class="cm-fill-line">${lineValFull(patientName)}</span></div>
    </div>
    <div class="cm-sub-item cm-inline-fill">
      <span>દર્દીની ઉંમર:</span>
      <span class="cm-fill-line" style="max-width:110px; text-align:center;">${lineValFull(patientAgeDisplay)}</span>
      <span style="margin-left:14px;">અરજદારનો દર્દી સાથે સંબંધ:</span>
      <span class="cm-fill-line">${lineValFull(relation)}</span>
    </div>
    <div class="cm-sub-item cm-inline-fill"><span>આધાર કાર્ડ નંબર:</span><span class="cm-fill-line">${lineValFull(aadhaar ? toGuDigits(aadhaar) : '')}</span></div>
    <div class="cm-sub-item cm-inline-fill"><span>PMJAY/MAA/MAV કાર્ડ નંબર:</span><span class="cm-fill-line">${lineValFull(pmjayNo)}</span></div>
    <div class="cm-sub-item cm-inline-fill"><span>રેશનકાર્ડ નંબર:</span><span class="cm-fill-line">${lineValFull(rationCard)}</span></div>

    <div class="cm-form-row">
      <div class="cm-form-no">(૩)</div>
      <div class="cm-form-body cm-inline-fill"><span>પત્ર વ્યવહારનું સરનામું:</span><span class="cm-fill-line">${lineValFull(fullAddress)}</span></div>
    </div>
    <div class="cm-form-row">
      <div class="cm-form-no">(૪)</div>
      <div class="cm-form-body cm-inline-fill"><span>સંપર્ક નંબર: (મોબાઈલ નં.)</span><span class="cm-fill-line">${lineValFull(mobile ? toGuDigits(mobile) : '')}</span></div>
    </div>
    <div class="cm-form-row">
      <div class="cm-form-no">(૫)</div>
      <div class="cm-form-body cm-inline-fill"><span>થયેલ રોગ:</span><span class="cm-fill-line">${lineValFull(diseaseName)}</span></div>
    </div>
    <div class="cm-form-row">
      <div class="cm-form-no">(૬)</div>
      <div class="cm-form-body">
        <div>સારવાર/ઓપરેશન માટે દાખલ થયેલ હોસ્પિટલનું નામ અને સંપર્ક નંબર:</div>
        <div class="cm-fill-line" style="margin-top:2px;">${lineValFull(hospitalLine)}</div>
      </div>
    </div>
    <div class="cm-form-row">
      <div class="cm-form-no">(૭)</div>
      <div class="cm-form-body cm-inline-fill"><span>દર્દી હોસ્પિટલમાં દાખલ છે કે કેમ?</span><span class="cm-fill-line">${lineValFull(patientStatus)}</span></div>
    </div>
    <div class="cm-form-row">
      <div class="cm-form-no">(૮)</div>
      <div class="cm-form-body cm-inline-fill"><span>હોસ્પિટલે ઓપરેશન/સારવાર માટે આપેલ અંદાજની રકમ:</span><span class="cm-fill-line">${lineValFull(estCost ? `₹ ${estCost}/-` : '')}</span></div>
    </div>
    <div class="cm-form-row">
      <div class="cm-form-no">(૯)</div>
      <div class="cm-form-body">
        <div class="cm-inline-fill"><span>હોસ્પિટલમાં ઓપરેશન/સારવાર માટે ભરેલ એડવાન્સ રકમ :</span><span class="cm-fill-line">${lineValFull(advAmt ? `₹ ${advAmt}/-` : '')}</span></div>
        <div style="font-size:9.6pt; margin-top:2px;">(પુરાવા સહિત – એડવાન્સ રકમ ભર્યાની પહોંચ)</div>
      </div>
    </div>
    <div class="cm-form-row">
      <div class="cm-form-no">(૧૦)</div>
      <div class="cm-form-body cm-inline-fill"><span>હોસ્પિટલમાં દાખલ થયાની તારીખ:</span><span class="cm-fill-line">${lineValFull(admitDate)}</span></div>
    </div>
    <div class="cm-form-row">
      <div class="cm-form-no">(૧૧)</div>
      <div class="cm-form-body cm-inline-fill"><span>હોસ્પિટલે ઓપરેશન માટે આપેલ સંભવિત તારીખ:</span><span class="cm-fill-line">${lineValFull(opDate)}</span></div>
    </div>
    <div class="cm-form-row">
      <div class="cm-form-no">(૧૨)</div>
      <div class="cm-form-body cm-inline-fill"><span>હોસ્પિટલમાંથી ડિસ્ચાર્જ (રજા) લીધા તારીખ:</span><span class="cm-fill-line">${lineValFull(dischargeDate)}</span></div>
    </div>

    <table class="cm-two-col-footer">
      <tbody>
        <tr>
          <td style="width:45%;">
            સ્થળ: ${dotVal(taluka, 110)}<br/>
            તારીખ: ${dotDate(data.date, 100)}
          </td>
          <td style="width:55%;">
            <div class="cm-sig-line-row"><span>દર્દીની સહી :</span><span class="cm-sig-dot"></span></div>
            <div class="cm-sig-line-row"><span>દર્દીના સગાની સહી :</span><span class="cm-sig-dot"></span></div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- PAGE 4: સ્વ ઘોષણા (Self-Declaration) -->
  <div class="cm-page new-page">
    <div class="cm-h-decl">સ્વ ઘોષણા (Self-Declaration)</div>

    <p class="cm-para">
      આથી હું નીચે સહી કરનાર (પૂરું નામ) ${dotVal(applicantName, 195)} ઉ.વ. આ. ${dotVal(signerAgeDisplay, 55)} રહે. ${dotVal(village, 95)}, તાલુકો ${dotVal(taluka, 90)} જિલ્લો ${dotVal(district, 90)} આથી જાહેર કરું છું કે, ${p4WhoHtml} ને ${dotVal(diseaseName, 125)} રોગની સારવાર/ ઓપરેશન માટે માન. મુખ્યમંત્રીશ્રીના રાહતફંડમાંથી સહાય મેળવવા અરજી અને જરૂરી દસ્તાવેજો રજૂ કરેલ છે.
    </p>

    <p class="cm-para" style="margin-top:14px;">
      હું બાંહેધરી આપું છું કે, સરકારશ્રીની આરોગ્ય વિષયક યોજનાઓ PMJAY (પ્રધાનમંત્રી જન આરોગ્ય યોજના), MAA (મુખ્યમંત્રી અમૃતમ કાર્ડ), MAV (મુખ્યમંત્રી અમૃતમ વાત્સલ્ય યોજના), લો-ઈન્કમ ગ્રુપ, શાળા આરોગ્ય તપાસણી કાર્યક્રમ, વિગેરે પૈકી એક પણ યોજનાનો લાભ અમોએ લીધેલ નથી.
    </p>

    <p class="cm-para" style="margin-top:14px;">
      મારા દ્વારા આપવામાં આવેલ માહિતી અને અરજી અનુસંધાને જોડેલ દસ્તાવેજ મારી જાણ અને માન્યતા મુજબ સાચા છે અને તેમાં કોઈ બાબત છુપાવેલ નથી. હું એ જાણું છું કે, ખોટી માહિતી કે દસ્તાવેજ રજૂ કરવા એ કાયદા હેઠળ શિક્ષાને પાત્ર છે અને આવા સંજોગોમાં ખોટી માહિતી કે ખોટા દસ્તાવેજના આધારે મને મળેલ લાભ રદ થવા પાત્ર છે.
    </p>

    <table class="cm-two-col-footer" style="margin-top:40px;">
      <tbody>
        <tr>
          <td style="width:40%;">
            સ્થળ: ${dotVal(taluka, 110)}<br/>
            તારીખ: ${dotDate(data.date, 100)}
          </td>
          <td style="width:60%; line-height:1.95;">
            <div class="cm-sig-line-row"><span>સહી</span><span class="cm-sig-dot"></span></div>
            <div class="cm-inline-fill"><span>પૂરું નામ:</span><span class="cm-fill-line">${lineValFull(applicantName)}</span></div>
            <div class="cm-inline-fill" style="margin-top:4px;"><span>અરજદારનો દર્દી સાથે સંબંધ:</span><span class="cm-fill-line">${lineValFull(relation)}</span></div>
            <div class="cm-inline-fill" style="margin-top:4px;"><span>દર્દીના આધાર કાર્ડ/ઓળખના પુરાવાનો નંબર:</span><span class="cm-fill-line">${lineValFull(aadhaar ? toGuDigits(aadhaar) : '')}</span></div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- PAGE 5: બાંહેધરીપત્ર -->
  <div class="cm-page new-page">
    <div class="cm-h-decl">બાંહેધરીપત્ર</div>

    <p class="cm-para">
      આથી હું નીચે સહી કરનાર (પૂરું નામ) ${dotVal(applicantName, 195)} ઉ.વ. આ. ${dotVal(signerAgeDisplay, 55)} રહે. ${dotVal(village, 95)} તાલુકો ${dotVal(taluka, 90)} જિલ્લો ${dotVal(district, 90)} આથી રૂબરૂમાં જણાવું છું કે, અમારું કુટુંબ PMJAY (પ્રધાનમંત્રી જન આરોગ્ય યોજના), MAA (મુખ્યમંત્રી અમૃતમ કાર્ડ), MAV (મુખ્યમંત્રી અમૃતમ વાત્સલ્ય યોજના) ${p5PmjayOwnerHtml}
    </p>

    <p class="cm-para" style="margin-top:12px;">
      અમારા કુટુંબમાં ${p5WhoHtml} ને ${dotVal(diseaseName, 115)} રોગની સારવાર/ઓપરેશન માટે તા. ${dotDate(data.admit_date, 90)} ના રોજ ${dotVal(hospitalName, 145)} હોસ્પિટલમાં દાખલ કરવામાં આવેલ છે. ${p5PmjayNotUsedHtml}
    </p>

    <p class="cm-para" style="margin-top:12px;">
      સદર હોસ્પિટલએ સારવાર/ઓપરેશનના ખર્ચનો અંદાજ ${dotAmt(data.estimated_cost, 95)} આપેલ છે. પરંતુ અમારી આર્થિક પરિસ્થિતિ સારી ન હોઈ, અમારું કુટુંબ આ ખર્ચ કરવા અસમર્થ છે. તેથી માન. મુખ્યમંત્રીશ્રીના રાહતફંડમાંથી સહાય મંજૂર કરવા અરજી કરવાની ફરજ પડેલ છે.
    </p>

    <p class="cm-para" style="margin-top:12px;">
      ${esc(p5StatusSentence)}
    </p>

    <table class="cm-two-col-footer" style="margin-top:38px;">
      <tbody>
        <tr>
          <td style="width:43%;">
            તારીખ: ${dotDate(data.date, 100)}<br/>
            સ્થળ: ${dotVal(taluka, 110)}
          </td>
          <td style="width:57%; line-height:1.95;">
            <div class="cm-sig-line-row"><span>દર્દીની સહી :</span><span class="cm-sig-dot"></span></div>
            <div class="cm-sig-line-row"><span>દર્દીના સગાની સહી :</span><span class="cm-sig-dot"></span></div>
            <div class="cm-inline-fill" style="margin-top:4px;"><span>સહી કરનારનું પૂરું નામ:</span><span class="cm-fill-line">${lineValFull(applicantName)}</span></div>
            <div class="cm-inline-fill" style="margin-top:4px;"><span>અને મોબાઈલ નંબર:</span><span class="cm-fill-line">${lineValFull(mobile ? toGuDigits(mobile) : '')}</span></div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- PAGE 6: SUMMARY (TOP) + BLANK HOSPITAL SECTION (BOTTOM) -->
  <div class="cm-page new-page">
    <div class="cm-p6-top">
      <div class="cm-h-main" style="margin-bottom:10px;">માન. મુખ્યમંત્રીશ્રીના રાહતફંડમાંથી સહાય મેળવવા માટે અરજદાર/દર્દીએ રજૂ કરવાની વિગત.</div>

      <div class="cm-form-row" style="margin:5px 0;">
        <div class="cm-form-no">(૧)</div>
        <div class="cm-form-body cm-inline-fill"><span>અરજદારનું નામ:</span><span class="cm-fill-line">${lineValFull(applicantName)}</span></div>
      </div>
      <div class="cm-form-row" style="margin:5px 0;">
        <div class="cm-form-no">(૨)</div>
        <div class="cm-form-body cm-inline-fill"><span>દર્દીનું નામ:</span><span class="cm-fill-line">${lineValFull(patientName)}</span></div>
      </div>
      <div class="cm-sub-item cm-inline-fill" style="margin-top:3px; margin-bottom:3px;">
        <span>દર્દીની ઉંમર:</span>
        <span class="cm-fill-line" style="max-width:105px; text-align:center;">${lineValFull(patientAgeDisplay)}</span>
        <span style="margin-left:14px;">અરજદારનો દર્દી સાથે સંબંધ:</span>
        <span class="cm-fill-line">${lineValFull(relation)}</span>
      </div>
      <div class="cm-sub-item cm-inline-fill" style="margin-top:3px; margin-bottom:3px;"><span>આધાર કાર્ડ નંબર:</span><span class="cm-fill-line">${lineValFull(aadhaar ? toGuDigits(aadhaar) : '')}</span></div>
      <div class="cm-sub-item cm-inline-fill" style="margin-top:3px; margin-bottom:3px;"><span>PMJAY/MAA/MAV કાર્ડ નંબર:</span><span class="cm-fill-line">${lineValFull(pmjayNo)}</span></div>
      <div class="cm-sub-item cm-inline-fill" style="margin-top:3px; margin-bottom:3px;"><span>રેશનકાર્ડ નંબર:</span><span class="cm-fill-line">${lineValFull(rationCard)}</span></div>
      <div class="cm-form-row" style="margin:5px 0;">
        <div class="cm-form-no">(૩)</div>
        <div class="cm-form-body cm-inline-fill"><span>પત્ર વ્યવહારનું સરનામું:</span><span class="cm-fill-line">${lineValFull(fullAddress)}</span></div>
      </div>
      <div class="cm-form-row" style="margin:5px 0;">
        <div class="cm-form-no">(૪)</div>
        <div class="cm-form-body cm-inline-fill"><span>સંપર્ક નંબર: (મોબાઈલ નં.)</span><span class="cm-fill-line">${lineValFull(mobile ? toGuDigits(mobile) : '')}</span></div>
      </div>
    </div>

    <div class="cm-p6-sep"></div>

    <div class="cm-p6-hosp-head">માન. મુખ્યમંત્રીશ્રીના રાહતફંડમાંથી સહાય મેળવવા માટે હોસ્પિટલે રજૂ કરવાની વિગત</div>
    <div class="cm-p6-hosp-sub">(આ માહિતી હોસ્પિટલે ભરવાની છે )</div>

    <div class="cm-hosp-row"><div class="cm-hosp-no">(૧)</div><div class="cm-hosp-body cm-inline-fill"><span>હોસ્પિટલનું નામ:</span><span class="cm-hosp-line"></span></div></div>
    <div class="cm-hosp-row"><div class="cm-hosp-no">(૨)</div><div class="cm-hosp-body">
      <div class="cm-inline-fill"><span>હોસ્પિટલના સક્ષમ સત્તાધિકારી/આર.એમ.ઓ.નું નામ:</span><span class="cm-hosp-line"></span></div>
      <div class="cm-inline-fill" style="margin-top:3px;"><span>સંપર્ક નંબર: (મોબાઈલ નં.</span><span class="cm-hosp-line"></span><span>) હોસ્પિટલનો ઈ-મેઈલ:</span><span class="cm-hosp-line"></span></div>
    </div></div>
    <div class="cm-hosp-row"><div class="cm-hosp-no">(૩)</div><div class="cm-hosp-body cm-inline-fill"><span>અરજી હેઠળના દર્દીને થયેલ રોગ/પ્રોસીઝરનું નામ:</span><span class="cm-hosp-line"></span></div></div>
    <div class="cm-hosp-row"><div class="cm-hosp-no">(૪)</div><div class="cm-hosp-body cm-inline-fill"><span>અરજી હેઠળના દર્દી હોસ્પિટલમાં દાખલ છે કે કેમ? (હા/ના)</span><span class="cm-hosp-line"></span></div></div>
    <div class="cm-hosp-row"><div class="cm-hosp-no">(૫)</div><div class="cm-hosp-body cm-inline-fill"><span>હોસ્પિટલે ઓપરેશન/સારવાર માટે આપેલ ખર્ચના અંદાજની રકમ:</span><span class="cm-hosp-line"></span></div></div>
    <div class="cm-hosp-row"><div class="cm-hosp-no">(૬)</div><div class="cm-hosp-body">
      <div class="cm-inline-fill"><span>દર્દી/દર્દીના સગાએ હોસ્પિટલમાં ઓપરેશન/સારવાર માટે ભરેલ એડવાન્સ રકમ રૂ.</span><span class="cm-hosp-line"></span></div>
      <div style="font-size:9pt;">(પુરાવા સહિત– એડવાન્સ રકમ ભર્યાની પહોંચ)</div>
    </div></div>
    <div class="cm-hosp-row"><div class="cm-hosp-no">(૭)</div><div class="cm-hosp-body cm-inline-fill"><span>અરજી હેઠળના દર્દી હોસ્પિટલમાં દાખલ થયા તારીખ:</span><span class="cm-hosp-line"></span></div></div>
    <div class="cm-hosp-row"><div class="cm-hosp-no">(૮)</div><div class="cm-hosp-body cm-inline-fill"><span>હોસ્પિટલે ઓપરેશન/સારવાર માટે આપેલ સંભવિત તારીખ:</span><span class="cm-hosp-line"></span></div></div>
    <div class="cm-hosp-row"><div class="cm-hosp-no">(૯)</div><div class="cm-hosp-body cm-inline-fill"><span>અરજી હેઠળના દર્દીને હોસ્પિટલમાંથી ડીસ્ચાર્જ (રજા) આપ્યા તારીખ:</span><span class="cm-hosp-line"></span></div></div>
    <div class="cm-hosp-row"><div class="cm-hosp-no">(૧૦)</div><div class="cm-hosp-body cm-inline-fill"><span>PMJAY/MAA/MAV યોજના હેઠળ હોસ્પિટલ માન્ય છે કે કેમ? હા/ના</span><span class="cm-hosp-line"></span></div></div>
    <div class="cm-hosp-row"><div class="cm-hosp-no">(૧૧)</div><div class="cm-hosp-body">
      <div class="cm-inline-fill"><span>અરજી હેઠળના દર્દીની સારવાર PMJAY/MAA/MAV યોજના હેઠળ માન્ય છે કે કેમ? હા/ના</span><span class="cm-hosp-line"></span></div>
      <div style="margin-left:18px; margin-top:3px;">(અ) ઉપરોક્ત યોજનાઓમાં સારવાર/પ્રોસીઝર માન્ય હોય તો તેમાંથી સારવાર નહીં આપવા માટેનું સ્પષ્ટ કારણ: <span class="cm-blank" style="min-width:210px;"></span></div>
    </div></div>
    <div class="cm-hosp-row" style="margin-top:8px;"><div class="cm-hosp-no">(૧૨)</div><div class="cm-hosp-body">અરજી હેઠળના દર્દીની હાલની સારવાર/પ્રોસીઝર/ઓપરેશન માટે PMJAY/MAA/MAV યોજનાનો ક્લેઈમ કરવામાં આવેલ છે. <span style="white-space:nowrap;">હા/ના</span> <span class="cm-blank" style="min-width:110px;"></span></div></div>

    <table class="cm-hosp-footer">
      <tbody>
        <tr>
          <td style="width:45%; line-height:1.85;">
            તારીખ: <span style="display:inline-block;min-width:20px;"></span>/<span style="display:inline-block;min-width:20px;"></span>/૨૦........<br/>
            સ્થળ: ..............................
          </td>
          <td style="width:55%; text-align:right; padding-top:26px;">
            <span class="cm-hosp-sig-line">હોસ્પિટલના સક્ષમ સત્તાધિકારીશ્રીની સહી/સિક્કો</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>`;
}
