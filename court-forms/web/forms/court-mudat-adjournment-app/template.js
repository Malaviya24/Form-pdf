import { clean } from '../../shared/helpers.js';
import {
  COURT_STYLES,
  lineField,
  renderCourtFooter,
  renderCourtHeader,
} from '../../shared/courtTemplateHelper.js';

export default function renderMudatAdjournmentApp(d = {}) {
  const party = clean(d.represented_party);
  const reason =
    d.mudat_reason === 'અન્ય' ? clean(d.mudat_reason_custom) : clean(d.mudat_reason);

  return `
${COURT_STYLES}
<div class="ct-page">
  ${renderCourtHeader(d, { title: 'મુદત અરજી / પુરસીસ' })}
  <div class="ct-body">
    <p>
      અમો આ કામના ${lineField(party, 120)} તરફે વકીલશ્રી આપ નામદાર કોર્ટને માનસર અરજ/પુરસીસ આપી જાહેર કરીએ છીએ કે,
    </p>
  </div>
  <div class="ct-keep-together">
    <div class="ct-body">
      <p>
        સદર કામમાં આજરોજ સંજોગોવસાત ${lineField(reason, 220)}. જેથી જવાબ તૈયાર થઈ શકેલ નહીં,
        જેથી ન્યાયના વિશાળહિતમાં મુદત આપવા મે. કરશોજી.
      </p>
    </div>
    ${renderCourtFooter(d)}
  </div>
</div>
`;
}
