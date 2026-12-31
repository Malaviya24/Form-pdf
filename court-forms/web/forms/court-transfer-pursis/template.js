import { clean } from '../../shared/helpers.js';
import {
  COURT_STYLES,
  lineField,
  renderCourtFooter,
  renderCourtHeader,
} from '../../shared/courtTemplateHelper.js';

export default function renderTransferPursis(d = {}) {
  const party = clean(d.represented_party);
  const reason =
    d.transfer_reason === 'અન્ય' ? clean(d.transfer_reason_custom) : clean(d.transfer_reason);

  return `
${COURT_STYLES}
<div class="ct-page">
  ${renderCourtHeader(d, { title: 'ટ્રાન્સફર પુરસીસ' })}
  <div class="ct-body">
    <p>
      આ કામના ${lineField(party, 120)} તરફે વકીલશ્રી આપ નામદાર કોર્ટને માનસર અરજ/પુરસીસ આપી જાહેર કરીએ છીએ કે,
    </p>
  </div>
  <div class="ct-keep-together">
    <div class="ct-body">
      <p>
        સદર કામમાં અમો આજરોજ માહીતગાર વકીલશ્રી ${lineField(reason, 180)} હોવાથી નામ. કોર્ટમાં આવી શકે તેમ નથી.
        જેથી આજરોજ પૂરતું આગળ ચલાવવા વકીલશ્રી ${lineField(d.receiving_advocate_name, 190)} ને આ ટ્રાન્સફર આપીએ છીએ.
        તે અમોને કબૂલ છે.
      </p>
    </div>
    ${renderCourtFooter(d)}
  </div>
</div>
`;
}
