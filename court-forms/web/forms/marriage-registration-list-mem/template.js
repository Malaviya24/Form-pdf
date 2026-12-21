import { clean, date, esc } from '../../shared/helpers.js';

export default function renderMarriageRegistrationListMem(d = {}) {
  const marDate = date(d.marriage_date);

  const val = (v) => {
    const s = clean(v);
    return s ? `<span class="mrl-val">${esc(s)}</span>` : '';
  };

  const tickSlot = (on) =>
    `<span class="mrl-tick-dots">${on ? '<span class="mrl-tick">✓</span>' : ''}</span>`;

  const renderMaritalLine = (statusRaw, livingCount) => {
    const st = clean(statusRaw);
    const isUnmarried = st === 'અપરણીત';
    const isWidow = st.startsWith('વિધુર');
    const isDivorced = st === 'છુટાછેડા થયેલ';
    const isMarried = st === 'પરણીત';
    const cnt = isMarried ? clean(livingCount) : '';

    return `${tickSlot(isUnmarried)}અપરણીત${tickSlot(isWidow)}વિધુર ${tickSlot(isDivorced)}છુટાછેડા થયેલ ${tickSlot(isMarried)}પરણીત અને એમ હોય તો કેટલી પત્નીઓ હયાત છે?${cnt ? ` <span class="mrl-val">${esc(cnt)}</span>` : ''}`;
  };

  const sigRow = (subLbl, labelText) => `
    <div class="mrl-sub">
      <span class="mrl-sub-lbl">${subLbl}</span>
      <div class="mrl-sub-body mrl-sig-wrap">
        <span>${labelText} :</span>
        <span class="mrl-sig-dots"></span>
      </div>
    </div>`;

  const itemRow = (subLbl, labelText, v) => `
    <div class="mrl-sub">
      <span class="mrl-sub-lbl">${subLbl}</span>
      <div class="mrl-sub-body">${labelText} : ${val(v)}</div>
    </div>`;

  return `
<style>
  @page { size: A4; margin: 13mm 16mm 11mm 16mm; }
  .mrl-page {
    font-size: 9.7pt;
    line-height: 1.5;
    color: #000;
  }
  .mrl-hdr {
    text-align: center;
    margin-bottom: 8px;
    line-height: 1.35;
  }
  .mrl-hdr-1 {
    font-size: 13pt;
    font-weight: 700;
  }
  .mrl-hdr-2 {
    font-size: 9pt;
    margin-top: 2px;
  }
  .mrl-val {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .mrl-top-row {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin-bottom: 2px;
  }
  .mrl-num {
    width: 18px;
    flex-shrink: 0;
  }
  .mrl-top-body {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .mrl-sec {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin-top: 5px;
    break-inside: avoid;
  }
  .mrl-sec-body {
    flex: 1;
    min-width: 0;
  }
  .mrl-sub {
    display: flex;
    align-items: flex-start;
    gap: 5px;
    margin-bottom: 2px;
  }
  .mrl-sub-lbl {
    width: 22px;
    flex-shrink: 0;
  }
  .mrl-sub-body {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .mrl-tick-dots {
    display: inline-block;
    min-width: 30px;
    border-bottom: 1.1px dotted #000;
    text-align: center;
    line-height: 1;
    vertical-align: baseline;
    margin: 0 2px;
  }
  .mrl-tick {
    font-weight: 700;
    font-size: 9.5pt;
  }
  .mrl-sig-wrap {
    display: flex;
    align-items: baseline;
    gap: 5px;
    padding-top: 8px;
    padding-bottom: 4px;
  }
  .mrl-sig-dots {
    display: inline-block;
    flex: 0 1 255px;
    min-width: 165px;
    border-bottom: 1.1px dotted #000;
    height: 1em;
  }
</style>

<div class="mrl-page">
  <div class="mrl-hdr">
    <div class="mrl-hdr-1">લગ્ન નોંધણીની યાદી</div>
    <div class="mrl-hdr-2">( ગુજરાત લગ્ન નોંધણી અધિનિયમ ૨૦૦૬ની કલમ-૫)</div>
  </div>

  <div class="mrl-top-row">
    <span class="mrl-num">૧.</span>
    <div class="mrl-top-body">લગ્નની તારીખ : ${val(marDate)}</div>
  </div>
  <div class="mrl-top-row">
    <span class="mrl-num">૨.</span>
    <div class="mrl-top-body">લગ્નનું સ્થળ (સ્થળ શોધી શકાય તે માટ પુરતી વિગતો આપવી): ${val(d.marriage_place)}</div>
  </div>

  <!-- 3. Groom -->
  <div class="mrl-sec">
    <span class="mrl-num">૩.</span>
    <div class="mrl-sec-body">
      ${itemRow('(ક)', 'વરનું પુરૂ નામ', d.groom_name)}
      ${itemRow('(ખ)', 'તેની ઉંમર', d.groom_age)}
      ${itemRow('(ગ)', 'ધર્મ', d.groom_religion)}
      ${itemRow('(ઘ)', 'રહેઠાણનું સામાન્ય સ્થળ', d.groom_ordinary_residence)}
      ${itemRow('(ચ)', 'સરનામું', d.groom_address)}
      <div class="mrl-sub">
        <span class="mrl-sub-lbl">(છ)</span>
        <div class="mrl-sub-body">
          <div>લગ્ન સમયે વરનો દરજ્જો.</div>
          <div>${renderMaritalLine(d.groom_marital_status, d.groom_living_wives_count)}</div>
        </div>
      </div>
      ${sigRow('(જ)', 'તારીખ સાથે વરની સહી')}
    </div>
  </div>

  <!-- 4. Bride -->
  <div class="mrl-sec">
    <span class="mrl-num">૪.</span>
    <div class="mrl-sec-body">
      ${itemRow('(ક)', 'કન્યાનું પુરૂ નામ', d.bride_name)}
      ${itemRow('(ખ)', 'તેણીની ઉંમર', d.bride_age)}
      ${itemRow('(ગ)', 'ધર્મ', d.bride_religion)}
      ${itemRow('(ઘ)', 'રહેઠાણનું સામાન્ય સ્થળ', d.bride_ordinary_residence)}
      ${itemRow('(ચ)', 'સરનામું', d.bride_address)}
      <div class="mrl-sub">
        <span class="mrl-sub-lbl">(છ)</span>
        <div class="mrl-sub-body">
          <div>લગ્ન સમયે કન્યાનો દરજ્જો.</div>
          <div>${renderMaritalLine(d.bride_marital_status, d.bride_living_wives_count)}</div>
        </div>
      </div>
      ${sigRow('(જ)', 'તારીખ સાથે કન્યાની સહી')}
    </div>
  </div>

  <!-- 5. Groom Guardian -->
  <div class="mrl-sec">
    <span class="mrl-num">૫.</span>
    <div class="mrl-sec-body">
      ${itemRow('(ક)', 'વરના પિતા અથવા માતા અથવા વાલીનું પુરૂ નામ', d.groom_guardian_name)}
      ${itemRow('(ખ)', 'ઉંમર', d.groom_guardian_age)}
      ${itemRow('(ગ)', 'રહેઠાણનું સામાન્ય સ્થળ', d.groom_guardian_residence)}
      ${itemRow('(ઘ)', 'સરનામું', d.groom_guardian_address)}
    </div>
  </div>

  <!-- 6. Bride Guardian -->
  <div class="mrl-sec">
    <span class="mrl-num">૬.</span>
    <div class="mrl-sec-body">
      ${itemRow('(ક)', 'કન્યાના પિતા અથવા માતા અથવા વાલીનું પુરૂ નામ', d.bride_guardian_name)}
      ${itemRow('(ખ)', 'ઉંમર', d.bride_guardian_age)}
      ${itemRow('(ગ)', 'રહેઠાણનું સામાન્ય સ્થળ', d.bride_guardian_residence)}
      ${itemRow('(ઘ)', 'સરનામું', d.bride_guardian_address)}
    </div>
  </div>

  <!-- 7. Priest -->
  <div class="mrl-sec">
    <span class="mrl-num">૭.</span>
    <div class="mrl-sec-body">
      ${itemRow('(ક)', 'વિધિ કરાવનારનું પુરૂ નામ', d.priest_name)}
      ${itemRow('(ખ)', 'ઉંમર', d.priest_age)}
      ${itemRow('(ગ)', 'રહેઠાણનું સામાન્ય સ્થળ', d.priest_residence)}
      ${itemRow('(ઘ)', 'સરનામું', d.priest_address)}
      ${sigRow('(ચ)', 'તારીખ સાથે વિધિ કરાવનારની સહી')}
    </div>
  </div>

  <!-- 8. Witness 1 -->
  <div class="mrl-sec">
    <span class="mrl-num">૮.</span>
    <div class="mrl-sec-body">
      ${itemRow('(ક)', 'પ્રથમ સાક્ષીનું પુરૂ નામ', d.witness_1_name)}
      ${itemRow('(ખ)', 'ઉંમર', d.witness_1_age)}
      ${itemRow('(ગ)', 'સરનામું', d.witness_1_address)}
      ${sigRow('(ચ)', 'તારીખ સાથે સહી')}
    </div>
  </div>

  <!-- 9. Witness 2 (verbatim repeated label from source scan) -->
  <div class="mrl-sec">
    <span class="mrl-num">૯.</span>
    <div class="mrl-sec-body">
      ${itemRow('(ક)', 'પ્રથમ સાક્ષીનું પુરૂ નામ', d.witness_2_name)}
      ${itemRow('(ખ)', 'ઉંમર', d.witness_2_age)}
      ${itemRow('(ગ)', 'સરનામું', d.witness_2_address)}
      ${sigRow('(ચ)', 'તારીખ સાથે સહી')}
    </div>
  </div>
</div>
`;
}
