import { clean, date } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderMaintenanceRecoveryPahoch(d = {}) {
  const appDate = date(d.date);
  const paidTo = clean(d.paid_to) || 'તમો પહોંચ લખાવી લેનાર / તમો લખાવી લેનારના વકીલ';

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-title" style="margin-top:4px;font-size:14pt;">પહોંચ</div>
  <div class="ct-body">
    <p>
      અમો પહોંચ લખી આપનાર ${lineField(d.giver_name, 220)}, મુ. ${lineField(d.giver_village, 110)},
      તા. ${lineField(d.giver_taluka, 100)}, જી. ${lineField(d.giver_district, 100)} ના
      તમો પહોંચ અમો પહોંચ લખાવી લેનાર ${lineField(d.receiver_name, 220)}, મુ. ${lineField(d.receiver_village, 110)},
      તા. ${lineField(d.receiver_taluka, 100)}, જી. ${lineField(d.receiver_district, 100)} નાને નીચે જણાવેલ વિગતે પહોંચ લખી આપીએ છીએ કે,
    </p>
    <p>
      અમો પહોંચ લખી આપનારે તમો પહોંચ લખાવી લેનાર વિરુદ્ધ મે. સિવિલ કોર્ટ ${lineField(d.civil_court_name, 130)} ખાતે
      ભરણપોષણની રકમ વસુલ લેવા માટે કરેલ ક્રિ.પ્ર.અ.નં. ${lineField(d.cri_misc_app_no, 120)} અરજી રકમ પેટે
      રૂા. ${lineField(d.amount, 95)}, અંકે રૂપિયા ${lineField(d.amount_words, 200)} પુરા
      ${lineField(paidTo, 180)} ને રોકડા ભારતીય ચલણમાં ચૂકવેલ છે. જે મેળવી ગણી સ્વીકારી આ પહોંચ આખરે સહી મતુ કરેલ છે.
    </p>
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p>
        જે બદલ આ પહોંચ લખી આપેલ છે જે ખરી અને બરાબર છે.
      </p>
    </div>

    <div class="ct-footer" style="margin-top:44px;">
      <div class="ct-place-date">
        <div>મુ. :- ${lineField(d.place, 120)}</div>
        <div>તા. :- ${lineField(appDate, 120)}</div>
      </div>
      <div class="ct-sign-box">
        <div class="ct-sig-space"></div>
        <div>( પહોંચ લખી આપનારની સહી )</div>
      </div>
    </div>
  </div>
</div>
`;
}
