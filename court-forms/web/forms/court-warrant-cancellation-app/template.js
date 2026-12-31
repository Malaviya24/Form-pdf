import { clean, esc } from '../../shared/helpers.js';
import {
  COURT_STYLES,
  lineField,
  renderCourtFooter,
  renderCourtHeader,
} from '../../shared/courtTemplateHelper.js';

export default function renderWarrantCancellationApp(d = {}) {
  const party = clean(d.represented_party);
  const role = clean(d.warrant_person_role) || 'આરોપી';
  const includeIndigent = d.include_indigent_clause !== false && d.include_indigent_clause !== 'false';
  const roleText = esc(role);

  return `
${COURT_STYLES}
<div class="ct-page">
  ${renderCourtHeader(d, { title: 'વોરંટ રદ કરવાની અરજી' })}
  <div class="ct-body">
    <p>
      અમો આ કામના ${lineField(party, 120)} તરફે વકીલશ્રી આપ નામદાર કોર્ટને માનસર અરજ/પુરસીસ આપી જાહેર કરીએ છીએ કે,
    </p>
  </div>
  <div class="ct-keep-together">
    <div class="ct-body">
      <p>
        સદર અમો આ કામના ${roleText} ગઈ મુદત તારીખના રોજ શરતચૂક થવાથી આપ નામદાર કોર્ટમાં હાજર રહી શકેલ નહીં.
        જેથી આપ નામદાર કોર્ટે અમો ${roleText} સામે વોરંટ ઇસ્યુ કરવાનો હુકમ કરેલ છે.
        પરંતુ ${includeIndigent ? `અમો ${roleText} ગરીબ વર્ગના માણસ છીએ અને ` : ''}અમો ${roleText} આજરોજ સ્વેચ્છાએ
        આપ નામદાર કોર્ટ રૂબરૂ હાજર થયેલ છીએ. જેથી અમો ${roleText} ઉપર દયાભાવ રાખી અમો ${roleText} સામેનું
        વોરંટ રદ કરવા હુકમ કરવા મે. કરશોજી.
      </p>
    </div>
    ${renderCourtFooter(d)}
  </div>
</div>
`;
}
