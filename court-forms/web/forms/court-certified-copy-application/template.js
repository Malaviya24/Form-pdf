import { clean } from '../../shared/helpers.js';
import {
  COURT_STYLES,
  lineField,
  renderCourtFooter,
  renderCourtHeader,
} from '../../shared/courtTemplateHelper.js';

export default function renderCertifiedCopyApplication(d = {}) {
  const party = clean(d.represented_party);
  const purpose =
    d.copy_purpose === 'અન્ય' ? clean(d.copy_purpose_custom) : clean(d.copy_purpose);

  return `
${COURT_STYLES}
<div class="ct-page">
  ${renderCourtHeader(d, { title: 'સર્ટિફાઈડ નકલ મેળવવાની અરજી', showOrderDate: true })}
  <div class="ct-body">
    <p>
      અમો આ કામના ${lineField(party, 110)} તરફે વકીલશ્રી આપ નામદાર કોર્ટને માનસર અરજ છે કે,
    </p>
    <p>
      સદર કામમાંથી અમારે ${lineField(d.exhibit_mark, 190)} આંકની સર્ટિફાઈડ ઝેરોક્ષ નકલ અમારે
      ${lineField(purpose, 180)} કામે જરૂર હોઈ અમોને તાકીદે કાઢી આપવા મે. કરશોજી.
    </p>
  </div>
  <div class="ct-keep-together">
    <div class="ct-body">
      <p>
        નકલ ફી પેટે રૂા. ${lineField(d.copy_fee_amount, 75)} અંકે રૂા. ${lineField(d.copy_fee_words, 180)}
        સાથે રજુ કરેલ છે. વધઘટ થશે તો ભરપાઈ કરવા રાજીખુશી છીએ.
      </p>
    </div>
    ${renderCourtFooter(d)}
  </div>
</div>
`;
}
