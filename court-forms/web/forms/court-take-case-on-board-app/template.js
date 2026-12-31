import { clean, date, esc } from '../../shared/helpers.js';
import {
  COURT_STYLES,
  lineField,
  renderCourtFooter,
  renderCourtHeader,
} from '../../shared/courtTemplateHelper.js';

export default function renderTakeCaseOnBoardApp(d = {}) {
  const party = clean(d.represented_party);
  const mudatDate = date(d.scheduled_mudat_date);
  const reason = clean(d.board_reason);

  return `
${COURT_STYLES}
<div class="ct-page">
  ${renderCourtHeader(d, { title: 'કામ બોર્ડ ઉપર લેવાની અરજી', showOrderDate: true })}
  <div class="ct-body">
    <p>
      અમો આ કામના ${lineField(party, 120)} તરફે આપ નામદાર કોર્ટને માનસર અરજ છે કે,
    </p>
  </div>
  <div class="ct-keep-together">
    <div class="ct-body">
      <p>
        સદર કામની મુદત તારીખ ${lineField(mudatDate, 120)} ના રોજ છે. પરંતુ સદર કામમાં આજરોજ
        ${reason ? `<span class="ct-val">${esc(reason)}</span>` : 'જરૂરી અરજી'} આપવાની હોવાથી
        સદર કામ આજરોજ બોર્ડ ઉપર લેવા હુકમ કરવા મે. કરશોજી.
      </p>
    </div>
    ${renderCourtFooter(d)}
  </div>
</div>
`;
}
