import { clean, esc } from '../../shared/helpers.js';
import {
  COURT_STYLES,
  lineField,
  renderCourtFooter,
  renderCourtHeader,
} from '../../shared/courtTemplateHelper.js';

export default function renderDocumentPermissionApp(d = {}) {
  const party = clean(d.represented_party);
  const note = clean(d.document_list_note);

  return `
${COURT_STYLES}
<div class="ct-page">
  ${renderCourtHeader(d, { title: 'પરવાનગી અરજી' })}
  <div class="ct-body">
    <p>
      સદર કામમાં ${lineField(party, 110)} તરફે આપ નામદાર સાહેબને માનસર અરજ છે કે,
    </p>
    ${
      note
        ? `<p>
            સદર કામમાં અમો આજરોજ દસ્તાવેજો લીસ્ટથી રજુ કરવા માંગીએ છીએ, સદર દસ્તાવેજો ન્યાય નિર્ણય માટે
            અતિમહત્વના હોય તથા પુરાવાના કાયદા મુજબ પુરાવામાં ગ્રાહ્ય હોય જેથી સદર દસ્તાવેજો રજુ કરવા પરવાનગી આપવા મે. કરશોજી.
          </p>`
        : ''
    }
  </div>
  <div class="ct-keep-together">
    <div class="ct-body">
      ${
        note
          ? `<p><strong>રજૂ કરવાના દસ્તાવેજો :</strong> ${esc(note)}</p>`
          : `<p>
              સદર કામમાં અમો આજરોજ દસ્તાવેજો લીસ્ટથી રજુ કરવા માંગીએ છીએ, સદર દસ્તાવેજો ન્યાય નિર્ણય માટે
              અતિમહત્વના હોય તથા પુરાવાના કાયદા મુજબ પુરાવામાં ગ્રાહ્ય હોય જેથી સદર દસ્તાવેજો રજુ કરવા પરવાનગી આપવા મે. કરશોજી.
            </p>`
      }
    </div>
    ${renderCourtFooter(d)}
  </div>
</div>
`;
}
