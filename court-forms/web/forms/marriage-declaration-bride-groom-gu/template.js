import { clean, date, field } from '../../shared/helpers.js';

export default function renderMarriageDeclarationBrideGroom(d = {}) {
  const formattedDate = date(d.date);
  const openField = (v) => (clean(v) ? field(v, 10) : '');
  const spaceField = (v, width = 165) =>
    clean(v)
      ? field(v, width)
      : `<span style="display:inline-block;min-width:${width}px;"></span>`;

  return `
<style>
  .md-page {
    font-size: 10.6pt;
    line-height: 1.56;
  }
  .md-top-row {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: start;
    margin-bottom: 10px;
  }
  .md-sec-title {
    text-align: center;
    font-size: 11.5pt;
    font-weight: 400;
    margin: 0;
  }
  .md-top-title {
    padding-top: 14px;
  }
  .md-office-box {
    justify-self: end;
    text-align: left;
    line-height: 1.52;
    min-width: 118px;
  }
  .md-line {
    margin-bottom: 2px;
    overflow-wrap: anywhere;
  }
  .md-para {
    margin: 2px 0 10px 0;
    text-align: justify;
    overflow-wrap: anywhere;
  }
  .md-vow {
    margin: 10px 0 18px 0;
    line-height: 1.62;
    overflow-wrap: anywhere;
  }
  .md-sign-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin: 24px 0 14px 0;
    break-inside: avoid;
  }
  .md-officer-left {
    line-height: 1.38;
    min-width: 120px;
  }
  .md-sign-box {
    width: 190px;
    margin-right: 26%;
    text-align: center;
  }
  .md-sign-line {
    border-top: 1px solid #000;
    padding-top: 3px;
  }
  .md-bride-title {
    text-align: center;
    font-size: 11.5pt;
    font-weight: 400;
    margin: 12px 0 10px 0;
  }
  .md-joint {
    margin: 14px 0 18px 0;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
  .md-witness-label {
    margin-left: 16%;
    margin-bottom: 8px;
  }
  .md-witness-block {
    margin-left: 56%;
    margin-bottom: 22px;
    line-height: 1.95;
    break-inside: avoid;
  }
  .md-witness-title {
    margin-bottom: 6px;
  }
  .md-witness-line {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    margin-bottom: 6px;
  }
  .md-witness-dots {
    display: inline-block;
    width: 135px;
    border-bottom: 1px dotted #000;
    height: 1.55em;
  }
  .md-bottom-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 12px;
    break-inside: avoid;
  }
  .md-bottom-officer {
    text-align: center;
    line-height: 1.38;
    margin-right: 18%;
  }
</style>

<div class="md-page">
  <div class="md-top-row">
    <div></div>
    <div class="md-sec-title md-top-title">વરે કરવાનો એકરાર</div>
    <div class="md-office-box">
      <div>નોટીસ નં.:</div>
      <div>લગ્ન નં. :</div>
      <div>તા. ${openField(formattedDate)}</div>
    </div>
  </div>

  <div class="md-line">હું${field(d.groom_name, 265)}નીચે પ્રમાણે એકરાર કરૂ છું.</div>
  <div class="md-line">૧. હાલ હું અપરણિત છું</div>
  <div class="md-line">૨. મે${field(d.groom_age, 115)}વર્ષની ઉમર પુરી કરી છે.</div>
  <div class="md-para">૩.મારે${field(d.bride_name, 290)}સાથે સગપણની પ્રતિબંધિત પેઢી ઓનું સગપણ ધરાવતો નથી.</div>
  <div class="md-para">૪. આ એકરારમાં કરેલું કોઇ કથન ખોટું હોય અને એવું કથન કરવામાં તે ખોટુ છે. એમ હું જાણતો હોઉં કે માનતો હોઉ અથવા તે સાંચુ છે એમ માનતો ન હોઉં તો, હું કેદની શિક્ષાને અને દંડને પણ પાત્ર છુ તે જાણું છું</div>

  <div class="md-vow">હું ${spaceField(d.groom_name, 165)} તે${field(d.bride_name, 195)}ને મારા લગ્ન સાથી તરીકે સ્વીકારૂં છું</div>

  <div class="md-sign-row">
    <div class="md-officer-left">
      <div>મેરેજ ઓફીસર</div>
      <div>વડોદરા.</div>
    </div>
    <div class="md-sign-box">
      <div class="md-sign-line">વરની સહી</div>
    </div>
  </div>

  <div class="md-bride-title">કન્યાએ કરવાનો એકરાર</div>

  <div class="md-line">હું${field(d.bride_name, 265)}નીચે પ્રમાણે એકરાર કરૂ છું.</div>
  <div class="md-line">૧. હાલ હું અપરણિત છું</div>
  <div class="md-line">૨. મે${field(d.bride_age, 115)}વર્ષની ઉમર પુરી કરી છે.</div>
  <div class="md-para">૩.મારે${field(d.groom_name, 290)}સાથે સગપણની પ્રતિબંધિત પેઢી ઓનું સગપણ ધરાવતી નથી.</div>
  <div class="md-para">૪. આ એકરારમાં કરેલું કોઇ કથન ખોટું હોય અને એવું કથન કરવામાં તે ખોટુ છે. એમ હું જાણતી હોઉં કે માનતી હોઉ અથવા તે સાચું છે એમ માનતી ન હોઉં તો, હું કેદની શિક્ષાને અને દંડને પણ પાત્ર છું તે જાણું છું</div>

  <div class="md-vow">હું ${spaceField(d.bride_name, 165)} તે${field(d.groom_name, 195)}ને મારા લગ્ન સાથી તરીકે સ્વીકારું છું</div>

  <div class="md-sign-row">
    <div class="md-officer-left">
      <div>મેરેજ ઓફીસર</div>
      <div>વડોદરા.</div>
    </div>
    <div class="md-sign-box">
      <div class="md-sign-line">વધુની સહી</div>
    </div>
  </div>

  <div class="md-joint">
    ઉપર જણાવેલા${field(d.groom_name, 175)}અને${field(d.bride_name, 185)}એ અમારી હાજરીમાં સહી કરી છે. અમે જાણીએ છીએ ત્યાં સુધી આ લગ્નને કોઇ કાયદેસરની હરકત નથી.
  </div>

  <div class="md-witness-label">સાક્ષીઓ</div>

  <div class="md-witness-block">
    <div class="md-witness-title">સાક્ષીઓની સહી</div>
    <div class="md-witness-line"><span>૧</span><span class="md-witness-dots"></span></div>
    <div class="md-witness-line"><span>૨</span><span class="md-witness-dots"></span></div>
    <div class="md-witness-line"><span>૩</span><span class="md-witness-dots"></span></div>
  </div>

  <div class="md-bottom-row">
    <div>તા. ${openField(formattedDate)}</div>
    <div class="md-bottom-officer">
      <div>મેરેજ ઓફીસર</div>
      <div>વડોદરા</div>
    </div>
  </div>
</div>
`;
}
