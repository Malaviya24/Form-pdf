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

  const paras = bodyText
    ? bodyText
        .split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  let leadingParasHtml = '';
  let tailParaHtml = '';
  if (paras.length > 1) {
    leadingParasHtml = paras
      .slice(0, -1)
      .map((p) => `<p>${esc(p)}</p>`)
      .join('\n');
    const last = paras[paras.length - 1];
    tailParaHtml = last.length <= 500 ? `<p>${esc(last)}</p>` : '';
    if (!tailParaHtml) leadingParasHtml += `\n<p>${esc(last)}</p>`;
  } else if (paras.length === 1) {
    const single = paras[0];
    if (single.length <= 500) {
      tailParaHtml = `<p>${esc(single)}</p>`;
    } else {
      const sentences = single.split(/(?<=[।.!?])\s+/).filter(Boolean);
      if (sentences.length > 1) {
        const lastSentence = sentences[sentences.length - 1];
        leadingParasHtml = `<p>${esc(sentences.slice(0, -1).join(' '))}</p>`;
        tailParaHtml = lastSentence.length <= 500 ? `<p>${esc(lastSentence)}</p>` : '';
        if (!tailParaHtml) leadingParasHtml = `<p>${esc(single)}</p>`;
      } else {
        leadingParasHtml = `<p>${esc(single)}</p>`;
      }
    }
  } else {
    leadingParasHtml = `
      <p class="ct-no-indent"><span class="ct-blank" style="width:100%"></span></p>
      <p class="ct-no-indent"><span class="ct-blank" style="width:100%"></span></p>
    `;
    tailParaHtml = `
      <p class="ct-no-indent"><span class="ct-blank" style="width:100%"></span></p>
      <p class="ct-no-indent"><span class="ct-blank" style="width:100%"></span></p>
    `;
  }

  return `
${COURT_STYLES}
<div class="ct-page">
  ${renderCourtHeader(d, { title: heading })}
  <div class="ct-body">
    <p>
      અમો આ કામના ${lineField(party, 120)} તરફે વકીલશ્રી આપ નામદાર કોર્ટને માનસર
      ${esc(kind)} આપી જાહેર કરીએ છીએ કે,
    </p>
    ${leadingParasHtml}
  </div>
  <div class="ct-keep-together">
    ${tailParaHtml ? `<div class="ct-body">${tailParaHtml}</div>` : ''}
    ${renderCourtFooter(d)}
  </div>
</div>
`;
}
