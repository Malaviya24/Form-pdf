import { clean, esc } from '../../shared/helpers.js';
import {
  COURT_STYLES,
  lineField,
  renderCourtFooter,
  renderCourtHeader,
} from '../../shared/courtTemplateHelper.js';

export default function renderCommonApplicationPursis(d = {}) {
  const party = clean(d.represented_party);
  const kind = clean(d.doc_kind) || 'અરજી/પુરસીસ';
  const heading = clean(d.custom_heading);
  const bodyText = clean(d.application_body);

  return `
${COURT_STYLES}
<div class="ct-page">
  ${renderCourtHeader(d, { title: heading })}
  <div class="ct-body">
    <p>
      અમો આ કામના ${lineField(party, 120)} તરફે વકીલશ્રી આપ નામદાર કોર્ટને માનસર
      ${esc(kind)} આપી જાહેર કરીએ છીએ કે,
    </p>
    ${
      bodyText
        ? `<p>${esc(bodyText)}</p>`
        : `
          <p class="ct-no-indent"><span class="ct-blank" style="width:100%"></span></p>
          <p class="ct-no-indent"><span class="ct-blank" style="width:100%"></span></p>
          <p class="ct-no-indent"><span class="ct-blank" style="width:100%"></span></p>
          <p class="ct-no-indent"><span class="ct-blank" style="width:100%"></span></p>
        `
    }
  </div>
  ${renderCourtFooter(d)}
</div>
`;
}
