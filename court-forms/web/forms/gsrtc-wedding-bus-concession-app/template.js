import { clean, date, esc } from '../../shared/helpers.js';

export default function renderGsrtcWeddingBusApp(d = {}) {
  const name = clean(d.name);
  const address = clean(d.current_address);
  const telephone = clean(d.telephone);
  const mobile = clean(d.mobile);
  const depotName = clean(d.depot_name);
  const weddingDate = date(d.wedding_date);
  const busTime = clean(d.bus_time);
  const busType = clean(d.bus_type);
  const tripType = clean(d.trip_type);
  const pickupPlace = clean(d.pickup_place);
  const dropPlace = clean(d.drop_place);
  const invitationAttached = clean(d.invitation_attached);
  const estimatedKm = clean(d.estimated_km);
  const specialNote = clean(d.special_note);

  let oneWayAns = '';
  let roundTripAns = '';
  if (tripType === 'ફક્ત જવા માટે (એક તરફી)') {
    oneWayAns = 'હા';
    roundTripAns = 'ના';
  } else if (tripType === 'જવા અને આવવા બંને માટે (બંને તરફી)') {
    oneWayAns = 'ના';
    roundTripAns = 'હા';
  }

  const inlineFill = (v, minW = 90) =>
    v
      ? `<span class="gs-inline-val">${esc(v)}</span>`
      : `<span class="gs-blank" style="min-width:${minW}px"></span>`;

  const rowFill = (v, minHeight = 24) =>
    v
      ? `<div class="gs-dot-val">${esc(v)}</div>`
      : `<div class="gs-dot-val gs-empty" style="min-height:${minHeight}px">&nbsp;</div>`;

  const sigFooter = () => `
    <div class="gs-sig-wrap">
      <div class="gs-sig-space"></div>
      <div class="gs-sig-line">(${name ? esc(name) : '<span class="gs-blank-plain" style="min-width:155px"></span>'})</div>
    </div>`;

  return `
<style>
  @page { size: A4 portrait; margin: 10mm 11mm 10mm 11mm; }
  .gs-page {
    font-size: 10.6pt;
    line-height: 1.55;
    color: #000;
    page-break-after: always;
    break-after: page;
  }
  .gs-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .gs-frame {
    border: 1.1px solid #000;
    padding: 20px 26px 22px 26px;
    min-height: 274mm;
    display: flex;
    flex-direction: column;
  }
  .gs-title {
    text-align: center;
    font-size: 14.5pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 4px 0 10px 0;
  }
  .gs-subtitle {
    text-align: center;
    font-size: 13pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 16px 0;
  }
  .gs-lead {
    font-size: 10.4pt;
    margin: 0 0 18px 0;
    line-height: 1.48;
  }
  .gs-kv {
    display: flex;
    align-items: flex-end;
    gap: 12px;
    margin-bottom: 12px;
    font-size: 10.5pt;
  }
  .gs-kv-lbl {
    width: 118px;
    flex-shrink: 0;
  }
  .gs-kv-fill {
    flex: 1;
    border-bottom: 1.1px dotted #000;
    min-height: 1.4em;
    padding: 0 4px 2px 4px;
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .gs-kv-pair {
    display: flex;
    align-items: flex-end;
    gap: 18px;
    margin-bottom: 16px;
    font-size: 10.5pt;
  }
  .gs-kv-half {
    display: flex;
    align-items: flex-end;
    gap: 10px;
    flex: 1;
  }
  .gs-to {
    font-size: 10.5pt;
    line-height: 1.55;
    margin: 6px 0 14px 0;
  }
  .gs-intro {
    font-size: 10.5pt;
    line-height: 1.75;
    margin: 8px 0 10px 0;
    overflow-wrap: anywhere;
  }
  .gs-inline-val {
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 6px;
    overflow-wrap: anywhere;
  }
  .gs-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.92em;
    vertical-align: baseline;
  }
  .gs-blank-plain {
    display: inline-block;
    height: 0.92em;
    vertical-align: baseline;
  }
  .gs-items {
    margin-top: 8px;
    font-size: 10.4pt;
    line-height: 1.65;
  }
  .gs-item {
    display: flex;
    gap: 12px;
    margin-bottom: 11px;
    align-items: flex-start;
  }
  .gs-item-no {
    width: 24px;
    flex-shrink: 0;
  }
  .gs-item-body {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .gs-dot-val {
    border-bottom: 1.1px dotted #000;
    padding: 2px 6px 3px 6px;
    font-weight: 700;
    min-height: 1.4em;
    margin-top: 2px;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }
  .gs-dot-val.gs-empty {
    font-weight: 400;
  }
  .gs-sig-wrap {
    margin-top: auto;
    margin-left: auto;
    width: 255px;
    text-align: center;
    padding-top: 18px;
    break-inside: avoid;
  }
  .gs-sig-space {
    height: 46px;
  }
  .gs-sig-line {
    border-top: 1.2px solid #000;
    padding-top: 6px;
    font-weight: 700;
    font-size: 10.8pt;
    overflow-wrap: anywhere;
  }
  .gs-cond-title {
    font-size: 12.2pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 4px 0 18px 0;
  }
  .gs-cond-intro {
    text-indent: 40px;
    text-align: justify;
    font-size: 10.6pt;
    line-height: 2.0;
    margin: 0 0 18px 0;
  }
  .gs-cond-list {
    font-size: 10.5pt;
    line-height: 1.98;
  }
  .gs-cond-item {
    display: flex;
    gap: 14px;
    margin-bottom: 13px;
    text-align: justify;
  }
  .gs-cond-no {
    width: 24px;
    flex-shrink: 0;
  }
  .gs-cond-body {
    flex: 1;
  }
</style>

<!-- PAGE 1 -->
<div class="gs-page">
  <div class="gs-frame">
    <div class="gs-title">ગુજરાત રાજ્ય માર્ગ વાહન વ્યવહાર નિગમ</div>
    <div class="gs-subtitle">અરજીનો નમૂનો</div>
    <div class="gs-lead">લગ્નપ્રસંગો માટે મુસાફરોને ટૂંકા અંતરની ગ્રુપ મુસાફરી માટે રાહતદરે બસ મેળવવા માટેની અરજી</div>

    <div class="gs-kv">
      <div class="gs-kv-lbl">પ્રેષકનું નામ:</div>
      <div class="gs-kv-fill">${esc(name)}</div>
    </div>
    <div class="gs-kv">
      <div class="gs-kv-lbl">સરનામું:</div>
      <div class="gs-kv-fill">${esc(address)}</div>
    </div>
    <div class="gs-kv-pair">
      <div class="gs-kv-half">
        <div class="gs-kv-lbl" style="width:105px">ટેલિફોન નં.:</div>
        <div class="gs-kv-fill">${esc(telephone)}</div>
      </div>
      <div class="gs-kv-half">
        <div class="gs-kv-lbl" style="width:90px">મોબાઈલ નં.:</div>
        <div class="gs-kv-fill">${esc(mobile)}</div>
      </div>
    </div>

    <div class="gs-to">
      પ્રતિ,<br/>
      ડેપો મેનેજરશ્રી,<br/>
      એસ.ટી. ડેપો ${inlineFill(depotName, 110)}
    </div>

    <div class="gs-intro" style="font-size:10.1pt">
      હું મારા લગ્ન માટે તા. ${inlineFill(weddingDate, 78)} ના રોજ સમય: ${inlineFill(busTime, 62)} મુજબ ${inlineFill(busType, 78)} પ્રકારની બસની જરૂરિયાત છે.
    </div>

    <div style="font-size:10.4pt;margin:4px 0 8px 0">મુસાફરીની વિગત નીચે મુજબ છે.</div>

    <div class="gs-items">
      <div class="gs-item">
        <div class="gs-item-no">(૧)</div>
        <div class="gs-item-body">જવા માટે બસ જોઈએ છે: ${inlineFill(oneWayAns, 40)}</div>
      </div>
      <div class="gs-item">
        <div class="gs-item-no">(૨)</div>
        <div class="gs-item-body">જવા અને આવવા બંને માટે બસની જરૂરિયાત છે: ${inlineFill(roundTripAns, 40)}</div>
      </div>
      <div class="gs-item">
        <div class="gs-item-no">(૩)</div>
        <div class="gs-item-body">
          જ્યાંથી મુસાફરી શરૂ કરવાની હોય તે સ્થળનું નામ અને સરનામું:
          ${rowFill(pickupPlace, 24)}
        </div>
      </div>
      <div class="gs-item">
        <div class="gs-item-no">(૪)</div>
        <div class="gs-item-body">
          મુસાફરીના અંતે મુસાફરોને જ્યાં ઉતારવાના હોય તે સ્થળનું નામ અને સરનામું:
          ${rowFill(dropPlace, 24)}
        </div>
      </div>
      <div class="gs-item">
        <div class="gs-item-no">(૫)</div>
        <div class="gs-item-body">લગ્નપ્રસંગની અસલ કંકોત્રી બિડાણ કરેલ છે કે કેમ: ${inlineFill(invitationAttached, 40)}</div>
      </div>
      <div class="gs-item">
        <div class="gs-item-no">(૬)</div>
        <div class="gs-item-body">
          મુસાફરીના અંદાજિત કિ.મી.:
          ${rowFill(estimatedKm, 22)}
        </div>
      </div>
      <div class="gs-item">
        <div class="gs-item-no">(૭)</div>
        <div class="gs-item-body">
          ખાસ નોંધ:
          ${rowFill(specialNote, 24)}
        </div>
      </div>
    </div>

    ${sigFooter()}
  </div>
</div>

<!-- PAGE 2 -->
<div class="gs-page">
  <div class="gs-frame">
    <div class="gs-cond-title">શરતો :-</div>
    <p class="gs-cond-intro">
      એસ.ટી. નિગમ દ્વારા મુસાફરોને પ્રસંગોપાત સુલભ અને સરળ રીતે સસ્તા દરે આવી સુવિધા ઉપલબ્ધ થાય તે હેતુથી એક જ ગ્રુપના મુસાફરો દ્વારા એક સ્થળેથી બીજા સ્થળે જવા તેમજ પરત આવવા માટે મુસાફરોની માંગણી મુજબના સ્થળેથી બસ સગવડ આપવા માટે નીચેની શરતોને આધીન વ્યવસ્થા કરી આપવામાં આવશે.
    </p>

    <div class="gs-cond-list">
      <div class="gs-cond-item">
        <div class="gs-cond-no">(૧)</div>
        <div class="gs-cond-body">બંને તરફી મુસાફરી માટેના કિસ્સામાં શરૂઆતના એક કલાક સુધીના રોકાણની છૂટછાટ આપવામાં આવશે. એક કલાકથી વધુ રોકાણ માટે પુન:પરત માંગ્યા મુજબના સમયે વાહન મોકલવા અને તે પેટે બંને તરફી ભાડું વસુલાત કરવામાં આવશે તથા સીટિંગ કેપેસિટી કરતાં વધુ મુસાફરોનું વહન થઈ શકશે નહિ.</div>
      </div>
      <div class="gs-cond-item">
        <div class="gs-cond-no">(૨)</div>
        <div class="gs-cond-body">આ સુવિધા ગુજરાત રાજ્યની હદમાં ફક્ત લગ્નપ્રસંગ માટે જ એક સાદી અરજી સાથે લગ્ન કંકોત્રી રજૂ કર્યેથી આ યોજનાનો લાભ આપવાનો રહેશે.</div>
      </div>
      <div class="gs-cond-item">
        <div class="gs-cond-no">(૩)</div>
        <div class="gs-cond-body">આ સુવિધા મુસાફરોને જવા અને પરત આવવા માટે બસની માંગણી કરવાની રહેશે. જો એકતરફી ટ્રીપની મુસાફરીની માંગણી થાય તો ઉપર મુજબ એક તરફી ભાડું વસુલાત કરવાનું રહેશે.</div>
      </div>
      <div class="gs-cond-item">
        <div class="gs-cond-no">(૪)</div>
        <div class="gs-cond-body">મુસાફરી દરમિયાન રસ્તામાં આવતા ટોલનાકા કે પુલ ઉપરના જે તે ટેક્સ પાર્ટીએ ભોગવવાના રહેશે.</div>
      </div>
      <div class="gs-cond-item">
        <div class="gs-cond-no">(૫)</div>
        <div class="gs-cond-body">આ યોજના માટે માંગણી આવ્યેથી બસ ડેપોથી ઉપડવાના સ્થળ તેમજ પરત તે સ્થળથી ડેપો સુધીના કિ.મી. માટે ભાડું ચૂકવવાનું રહેશે નહિ. આવા સંચાલન માટે બુકિંગની સંયુક્ત ટિકિટ ડેપો ખાતેથી એક જ વાઉચરથી આપવાની રહેશે.</div>
      </div>
      <div class="gs-cond-item">
        <div class="gs-cond-no">(૬)</div>
        <div class="gs-cond-body">આ યોજનાનો લાભ બસ ડેપો ખાતે વાહનો અને ક્રુની ઉપલબ્ધતાને ધ્યાને લઈ અરજીના અગ્રતા ક્રમ મુજબ વાહનો ફાળવવાના રહેશે.</div>
      </div>
      <div class="gs-cond-item">
        <div class="gs-cond-no">(૭)</div>
        <div class="gs-cond-body">ઉપરોક્ત સંચાલન માટે નિયત સંચાલનની લીંક સાથે આયોજન કરવામાં આવેલ ન હોય તેવી ટ્રીપ માટે કંડકટર લેસ સંચાલન કરવાનું આયોજન કરવાનું રહેશે અને આ સાથે સામેલ પત્રકની શરત નં. ૧ અને ૨ ના ક્રમ નં. ૩ માં દર્શાવેલ કિ.મી.ની મર્યાદાથી વધુ કિ.મી. માટે વાહન આપવાના રહેશે નહિ.</div>
      </div>
    </div>

    ${sigFooter()}
  </div>
</div>
`;
}
