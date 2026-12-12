import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import QRCode from 'qrcode';
import { sanitizeAgeInput } from '../lib/fieldConstraints';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Download,
  HelpCircle,
  Info,
  Minus,
  Plus,
  RotateCw,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { api } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import type { ToolItem } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function downloadFile(bytes: Uint8Array | Blob, name: string, type = 'application/pdf') {
  const blob = bytes instanceof Blob ? bytes : new Blob([bytes as unknown as BlobPart], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function amountToWordsEn(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'Zero Rupees';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (n: number) => (n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? ' ' + ones[n % 10] : ''}`);
  const three = (n: number) => {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    return [h ? `${ones[h]} Hundred` : '', rem ? two(rem) : ''].filter(Boolean).join(' ');
  };
  let rem = Math.floor(amount);
  const crore = Math.floor(rem / 10_000_000); rem %= 10_000_000;
  const lakh = Math.floor(rem / 100_000); rem %= 100_000;
  const thousand = Math.floor(rem / 1_000); rem %= 1_000;
  const parts: string[] = [];
  if (crore) parts.push(`${three(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (rem) parts.push(three(rem));
  return `${parts.join(' ')} Rupees`;
}

// 1. Area Unit Converter (mirrors AreaConverter in FormLogic.kt)
function AreaConverterTool() {
  const { lang, t } = useLang();
  const [val, setVal] = useState('1');
  const [from, setFrom] = useState<'SQ_FEET' | 'SQ_METER' | 'GUNTHA' | 'VIGHA' | 'ACRE' | 'HECTARE'>('VIGHA');
  const [vighaGuntha, setVighaGuntha] = useState<16 | 24>(16);

  const units = [
    { key: 'SQ_FEET', en: 'Sq. Feet', gu: 'ચોરસ ફૂટ', m2: 0.09290304 },
    { key: 'SQ_METER', en: 'Sq. Meter', gu: 'ચોરસ મીટર', m2: 1.0 },
    { key: 'GUNTHA', en: 'Guntha', gu: 'ગુંઠા', m2: 101.17141056 },
    { key: 'VIGHA', en: `Vigha (${vighaGuntha} Guntha)`, gu: `વીઘા (${vighaGuntha} ગુંઠા)`, m2: 101.17141056 * vighaGuntha },
    { key: 'ACRE', en: 'Acre', gu: 'એકર', m2: 4046.8564224 },
    { key: 'HECTARE', en: 'Hectare', gu: 'હેક્ટર', m2: 10000.0 },
  ] as const;

  const num = parseFloat(val) || 0;
  const fromUnit = units.find((u) => u.key === from)!;
  const sqMeters = num * fromUnit.m2;

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">{t('જમીનનું માપ દાખલ કરો', 'Enter Area Value')}</label>
        <input type="number" value={val} onChange={(e) => setVal(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      </div>
      <div>
        <p className="text-xs font-bold text-slate-700 mb-2">{t('એકમ પસંદ કરો:', 'Convert From Unit:')}</p>
        <div className="flex flex-wrap gap-2">
          {units.map((u) => (
            <button key={u.key} type="button" onClick={() => setFrom(u.key)} className={`rounded-full px-3 py-1.5 text-xs font-bold border cursor-pointer ${from === u.key ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white text-slate-700 border-slate-300'}`}>
              {lang === 'en' ? u.en : u.gu}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setVighaGuntha(16)} className={`rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${vighaGuntha === 16 ? 'bg-brand-orange text-white border-brand-orange' : 'bg-white text-slate-700 border-slate-300'}`}>1 Vigha = 16 Guntha (Standard)</button>
        <button type="button" onClick={() => setVighaGuntha(24)} className={`rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${vighaGuntha === 24 ? 'bg-brand-orange text-white border-brand-orange' : 'bg-white text-slate-700 border-slate-300'}`}>1 Vigha = 24 Guntha (Charotar)</button>
      </div>
      <div className="grid sm:grid-cols-2 gap-2.5">
        {units.map((u) => (
          <div key={u.key} className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex justify-between items-center shadow-xs">
            <span className="text-xs font-bold text-slate-700">{lang === 'en' ? u.en : u.gu}</span>
            <span className="text-sm font-extrabold text-brand-blue">{(sqMeters / u.m2).toFixed(4)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// 2. Market Value & Stamp Duty
function MarketValueStampDutyTool() {
  const { t } = useLang();
  const [useAreaRate, setUseAreaRate] = useState(false);
  const [amount, setAmount] = useState('2500000');
  const [areaSqM, setAreaSqM] = useState('100');
  const [ratePerSqM, setRatePerSqM] = useState('25000');
  const [femaleOwner, setFemaleOwner] = useState(false);

  const marketValue = useAreaRate ? (parseFloat(areaSqM) || 0) * (parseFloat(ratePerSqM) || 0) : parseFloat(amount) || 0;
  const duty = marketValue * 0.049;
  const regFee = femaleOwner ? 0 : marketValue * 0.01;

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
        <input type="checkbox" checked={useAreaRate} onChange={(e) => setUseAreaRate(e.target.checked)} className="accent-brand-blue" />
        {t('ક્ષેત્રફળ × જંત્રી દર થી ગણતરી કરો', 'Calculate from Area × Jantri Rate')}
      </label>
      {useAreaRate ? (
        <div className="grid sm:grid-cols-2 gap-3">
          <input type="number" value={areaSqM} onChange={(e) => setAreaSqM(e.target.value)} placeholder="Area (Sq. Meter)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input type="number" value={ratePerSqM} onChange={(e) => setRatePerSqM(e.target.value)} placeholder="Jantri Rate (₹/Sq.M)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>
      ) : (
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Property / Sale Deed Value (₹)" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      )}
      <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
        <input type="checkbox" checked={femaleOwner} onChange={(e) => setFemaleOwner(e.target.checked)} className="accent-brand-orange" />
        {t('મહિલા નામે દસ્તાવેજ (રજીસ્ટ્રેશન ફી માફી)', 'Female Sole Owner (Registration Fee Waiver)')}
      </label>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 text-sm shadow-xs">
        <div className="flex justify-between"><span>Market Value:</span><strong>₹{Math.round(marketValue).toLocaleString()}</strong></div>
        <div className="flex justify-between"><span>Stamp Duty (4.9%):</span><strong>₹{Math.round(duty).toLocaleString()}</strong></div>
        <div className="flex justify-between"><span>Registration Fee ({femaleOwner ? '0% Waiver' : '1%'}):</span><strong>₹{Math.round(regFee).toLocaleString()}</strong></div>
        <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-extrabold text-brand-blue">
          <span>Total Payable Estimate:</span><span>₹{Math.round(duty + regFee).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

// 3. Mortgage Stamp Duty
function MortgageStampDutyTool() {
  const { t } = useLang();
  const [loan, setLoan] = useState('1500000');
  const [ratePct, setRatePct] = useState<0.25 | 0.5>(0.25);
  const loanNum = parseFloat(loan) || 0;
  const duty = loanNum <= 0 ? 0 : Math.max(100, loanNum * (ratePct / 100));

  return (
    <div className="space-y-4">
      <input type="number" value={loan} onChange={(e) => setLoan(e.target.value)} placeholder={t('લોન / ગીરો રકમ (₹)', 'Loan / Mortgage Amount (₹)')} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setRatePct(0.25)} className={`rounded-full px-3.5 py-1.5 text-xs font-bold border cursor-pointer ${ratePct === 0.25 ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>Equitable / Title Deed (0.25%)</button>
        <button type="button" onClick={() => setRatePct(0.5)} className={`rounded-full px-3.5 py-1.5 text-xs font-bold border cursor-pointer ${ratePct === 0.5 ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>Simple / Registered (0.50%)</button>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5 text-sm">
        <p>Loan Amount: <strong>₹{Math.round(loanNum).toLocaleString()}</strong></p>
        <p>Applied Rate: {ratePct}% (min ₹100)</p>
        <p className="text-base font-extrabold text-brand-blue pt-1">Estimated Mortgage Stamp Duty: ₹{Math.round(duty).toLocaleString()}</p>
      </div>
    </div>
  );
}

// 4. Agricultural / Open Land Stamp Duty
function OpenLandStampDutyTool() {
  const { t } = useLang();
  const [isAgri, setIsAgri] = useState(true);
  const [useArea, setUseArea] = useState(true);
  const [area, setArea] = useState('2500');
  const [jantri, setJantri] = useState('1200');
  const [directVal, setDirectVal] = useState('3000000');
  const [female, setFemale] = useState(false);

  const marketValue = useArea ? (parseFloat(area) || 0) * (parseFloat(jantri) || 0) : parseFloat(directVal) || 0;
  const duty = marketValue * 0.049;
  const reg = female ? 0 : marketValue * 0.01;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setIsAgri(true)} className={`rounded-full px-3.5 py-1.5 text-xs font-bold border cursor-pointer ${isAgri ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>{t('ખેતીની જમીન', 'Agricultural Land')}</button>
        <button type="button" onClick={() => setIsAgri(false)} className={`rounded-full px-3.5 py-1.5 text-xs font-bold border cursor-pointer ${!isAgri ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>{t('બિન-ખેતી ખુલ્લો પ્લોટ (NA)', 'NA Open Land')}</button>
      </div>
      <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
        <input type="checkbox" checked={useArea} onChange={(e) => setUseArea(e.target.checked)} />
        Calculate from Area (Sq.M) × Jantri Rate
      </label>
      {useArea ? (
        <div className="grid sm:grid-cols-2 gap-3">
          <input type="number" value={area} onChange={(e) => setArea(e.target.value)} placeholder="Land Area (Sq.M)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input type="number" value={jantri} onChange={(e) => setJantri(e.target.value)} placeholder="Jantri Rate (₹/Sq.M)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>
      ) : (
        <input type="number" value={directVal} onChange={(e) => setDirectVal(e.target.value)} placeholder="Declared / Jantri Value (₹)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
      )}
      <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
        <input type="checkbox" checked={female} onChange={(e) => setFemale(e.target.checked)} />
        {t('મહિલા નામે ખરીદી (રજીસ્ટ્રેશન ફી માફી)', 'Female Sole Purchaser (Reg. Fee Waiver)')}
      </label>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5 text-sm">
        <p>Land Type: <strong>{isAgri ? 'Agricultural Land' : 'NA Open Plot'}</strong></p>
        <p>Jantri Value: ₹{Math.round(marketValue).toLocaleString()}</p>
        <p>Stamp Duty (4.9%): ₹{Math.round(duty).toLocaleString()} • Reg. Fee: ₹{Math.round(reg).toLocaleString()}</p>
        <p className="font-extrabold text-brand-blue text-base">Total Payable: ₹{Math.round(duty + reg).toLocaleString()}</p>
      </div>
    </div>
  );
}

// 5. Cash Denomination Calculator (exact APK UI)
const DENOMS = [500, 200, 100, 50, 20, 10, 5, 2, 1];
function CashDenominationTool() {
  const { t } = useLang();
  const [counts, setCounts] = useState<Record<number, number>>({});
  const total = DENOMS.reduce((acc, d) => acc + d * (counts[d] || 0), 0);
  const pieces = DENOMS.reduce((acc, d) => acc + (counts[d] || 0), 0);
  const words = amountToWordsEn(total);

  const copySummary = async () => {
    const lines = ['Cash Tally Summary:'];
    DENOMS.forEach((d) => {
      const q = counts[d] || 0;
      if (q > 0) lines.push(`₹${d} × ${q} = ₹${d * q}`);
    });
    lines.push(`Total Pieces: ${pieces}`);
    lines.push(`Grand Total: ₹${total} (${words})`);
    await navigator.clipboard.writeText(lines.join('\n'));
    window.alert('Copied cash tally!');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#dbeafe] p-4 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold text-brand-blue">{t(`કુલ રકમ: ₹${total.toLocaleString()}`, `Total Cash: ₹${total.toLocaleString()}`)}</h2>
          <div className="flex gap-2">
            <button type="button" onClick={() => setCounts({})} className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-slate-700 cursor-pointer">Reset</button>
            <button type="button" onClick={copySummary} className="inline-flex items-center gap-1 rounded-lg bg-brand-blue px-3 py-1 text-xs font-bold text-white cursor-pointer"><Copy className="w-3.5 h-3.5" /> Copy</button>
          </div>
        </div>
        <p className="text-xs font-semibold text-slate-700">{pieces} notes/coins • {words}</p>
      </div>
      <div className="space-y-2">
        {DENOMS.map((d) => {
          const qty = counts[d] || 0;
          return (
            <div key={d} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <span className="w-12 font-bold text-sm">₹{d}</span>
              <button type="button" onClick={() => setCounts((c) => ({ ...c, [d]: Math.max(0, (c[d] || 0) - 1) }))} className="p-1.5 rounded-lg border border-slate-200 cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
              <input type="number" min={0} value={qty || ''} placeholder="0" onChange={(e) => setCounts((c) => ({ ...c, [d]: Math.max(0, Number(e.target.value) || 0) }))} className="w-24 rounded-lg border border-slate-300 px-2.5 py-1 text-sm text-center" />
              <button type="button" onClick={() => setCounts((c) => ({ ...c, [d]: (c[d] || 0) + 1 }))} className="p-1.5 rounded-lg border border-slate-200 cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
              <span className="ml-auto font-bold text-sm text-brand-blue">₹{(d * qty).toLocaleString()}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 6. QR Code Generator
function QrGeneratorTool() {
  const { t } = useLang();
  const [text, setText] = useState('https://court-forms-web.pages.dev/');
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (!text.trim()) { setQrDataUrl(''); return; }
    QRCode.toDataURL(text, { width: 420, margin: 2 }).then(setQrDataUrl).catch(() => setQrDataUrl(''));
  }, [text]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setText('https://')} className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-bold cursor-pointer">Website URL</button>
        <button type="button" onClick={() => setText('tel:+91')} className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-bold cursor-pointer">Phone Call</button>
        <button type="button" onClick={() => setText('upi://pay?pa=name@upi&pn=Name&cu=INR')} className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-bold cursor-pointer">UPI Pay</button>
        <button type="button" onClick={() => setText('')} className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-700 cursor-pointer">Clear</button>
      </div>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('URL, ફોન નંબર કે લખાણ', 'URL, Phone, UPI, or Text')} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      {qrDataUrl && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col items-center gap-3">
          <img src={qrDataUrl} alt="QR Code" className="w-52 h-52 rounded-lg border border-slate-200" />
          <div className="flex gap-2">
            <a href={qrDataUrl} download={`qr-${Date.now()}.png`} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white"><Download className="w-3.5 h-3.5" /> Save PNG</a>
            <button type="button" onClick={() => navigator.share?.({ title: 'QR Code', url: text })} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-white cursor-pointer"><Share2 className="w-3.5 h-3.5" /> Share</button>
          </div>
        </div>
      )}
    </div>
  );
}

// 7. All-in-One Calculator (Age, EMI, SIP, BMI)
function AllInOneCalcTool() {
  const [tab, setTab] = useState<'Age' | 'EMI' | 'SIP' | 'BMI'>('Age');
  const [dob, setDob] = useState('1995-08-15');
  const [asOf, setAsOf] = useState(() => new Date().toISOString().slice(0, 10));
  const [emiP, setEmiP] = useState('500000');
  const [emiR, setEmiR] = useState('9.0');
  const [emiM, setEmiM] = useState('60');
  const [sipM, setSipM] = useState('5000');
  const [sipR, setSipR] = useState('12');
  const [sipY, setSipY] = useState('10');
  const [kg, setKg] = useState('68');
  const [cm, setCm] = useState('170');

  const ageCalc = (() => {
    const b = new Date(dob); const a = new Date(asOf);
    if (Number.isNaN(b.getTime()) || Number.isNaN(a.getTime()) || a < b) return null;
    let y = a.getFullYear() - b.getFullYear();
    let m = a.getMonth() - b.getMonth();
    let d = a.getDate() - b.getDate();
    if (d < 0) { m--; d += 30; }
    if (m < 0) { y--; m += 12; }
    const days = Math.floor((a.getTime() - b.getTime()) / 86400000);
    return { y, m, d, days };
  })();

  const emiMonthly = (() => {
    const P = parseFloat(emiP) || 0; const months = parseInt(emiM, 10) || 0; const r = (parseFloat(emiR) || 0) / 1200;
    if (P <= 0 || months <= 0) return 0;
    if (r === 0) return P / months;
    const f = Math.pow(1 + r, months);
    return (P * r * f) / (f - 1);
  })();

  const sipFv = (() => {
    const m = parseFloat(sipM) || 0; const months = (parseInt(sipY, 10) || 0) * 12; const r = (parseFloat(sipR) || 0) / 1200;
    if (m <= 0 || months <= 0) return 0;
    if (r === 0) return m * months;
    return m * (((Math.pow(1 + r, months) - 1) / r) * (1 + r));
  })();

  const bmi = (() => {
    const w = parseFloat(kg) || 0; const h = (parseFloat(cm) || 0) / 100;
    return w > 0 && h > 0 ? w / (h * h) : 0;
  })();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2 bg-slate-100 p-1 rounded-xl">
        {(['Age', 'EMI', 'SIP', 'BMI'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${tab === t ? 'bg-brand-blue text-white' : 'text-slate-700'}`}>{t}</button>
        ))}
      </div>
      {tab === 'Age' && (
        <div className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className="text-xs font-bold">Date of Birth</label><input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
            <div><label className="text-xs font-bold">Age As Of</label><input type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
          </div>
          {ageCalc && <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="font-extrabold text-brand-blue text-lg">{ageCalc.y} Years, {ageCalc.m} Months, {ageCalc.d} Days</p><p className="text-xs text-slate-600 mt-1">Total Days Lived: {ageCalc.days.toLocaleString()}</p></div>}
        </div>
      )}
      {tab === 'EMI' && (
        <div className="space-y-3">
          <div className="grid sm:grid-cols-3 gap-3">
            <div><label className="text-xs font-bold">Principal (₹)</label><input type="number" value={emiP} onChange={(e) => setEmiP(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
            <div><label className="text-xs font-bold">Rate (% p.a.)</label><input type="number" step="0.1" value={emiR} onChange={(e) => setEmiR(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
            <div><label className="text-xs font-bold">Months</label><input type="number" value={emiM} onChange={(e) => setEmiM(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="font-extrabold text-brand-blue text-lg">Monthly EMI: ₹{emiMonthly.toFixed(2)}</p><p className="text-xs text-slate-600 mt-1">Total Payment: ₹{Math.round(emiMonthly * (parseInt(emiM, 10) || 0)).toLocaleString()}</p></div>
        </div>
      )}
      {tab === 'SIP' && (
        <div className="space-y-3">
          <div className="grid sm:grid-cols-3 gap-3">
            <div><label className="text-xs font-bold">Monthly SIP (₹)</label><input type="number" value={sipM} onChange={(e) => setSipM(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
            <div><label className="text-xs font-bold">Return (% p.a.)</label><input type="number" step="0.5" value={sipR} onChange={(e) => setSipR(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
            <div><label className="text-xs font-bold">Years</label><input type="number" value={sipY} onChange={(e) => setSipY(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="font-extrabold text-brand-blue text-lg">Maturity Value: ₹{Math.round(sipFv).toLocaleString()}</p><p className="text-xs text-slate-600 mt-1">Invested: ₹{Math.round((parseFloat(sipM) || 0) * (parseInt(sipY, 10) || 0) * 12).toLocaleString()}</p></div>
        </div>
      )}
      {tab === 'BMI' && (
        <div className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className="text-xs font-bold">Weight (kg)</label><input type="number" value={kg} onChange={(e) => setKg(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
            <div><label className="text-xs font-bold">Height (cm)</label><input type="number" value={cm} onChange={(e) => setCm(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="font-extrabold text-brand-blue text-lg">BMI: {bmi.toFixed(1)}</p><p className="text-xs font-bold text-slate-700 mt-1">Category: {bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese'}</p></div>
        </div>
      )}
    </div>
  );
}

// 8. Family Tree Maker (Pedhinamu PDF)
function FamilyTreeTool() {
  const { t } = useLang();
  const [headName, setHeadName] = useState('');
  const [village, setVillage] = useState('');
  const [members, setMembers] = useState([{ name: '', relation: 'Son / પુત્ર', age: '', isAlive: true }]);
  const rels = ['Wife / પત્ની', 'Husband / પતિ', 'Son / પુત્ર', 'Daughter / પુત્રી', 'Grandson / પૌત્ર', 'Granddaughter / પૌત્રી'];

  const createPdf = async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([595.28, 841.89]);
    const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
    const fontReg = await doc.embedFont(StandardFonts.Helvetica);

    // Render clean header via high-DPI Canvas so Gujarati head/village renders crisply
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 2200;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0f4ba1';
    ctx.font = 'bold 46px "Noto Sans Gujarati", "Segoe UI", sans-serif';
    ctx.fillText('કુટુંબની વંશાવળી / પેઢીનામું (PEDHINAMU)', 120, 120);
    ctx.fillStyle = '#334155';
    ctx.font = '600 32px "Noto Sans Gujarati", "Segoe UI", sans-serif';
    ctx.fillText(`મૂળ ખાતેદાર (Head of Family): ${headName || '—'}`, 120, 210);
    if (village) ctx.fillText(`ગામ / તાલુકો / જિલ્લો: ${village}`, 120, 265);
    ctx.strokeStyle = '#ff6200';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(120, 305); ctx.lineTo(1480, 305); ctx.stroke();

    let y = 370;
    members.filter((m) => m.name.trim()).forEach((m, i) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(120, y - 42, 1360, 74);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.strokeRect(120, y - 42, 1360, 74);
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 28px "Noto Sans Gujarati", "Segoe UI", sans-serif';
      ctx.fillText(`${i + 1}. ${m.name}   |   ${m.relation}   |   Age: ${m.age || '-'}   |   ${m.isAlive ? 'Living / હયાત' : 'Deceased / અવસાન'}`, 145, y + 4);
      y += 96;
    });

    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
    if (blob) {
      const img = await doc.embedPng(await blob.arrayBuffer());
      page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
    } else {
      page.drawText(`PEDHINAMU: ${headName}`, { x: 50, y: 780, size: 16, font: fontBold, color: rgb(0, 0, 0) });
      page.drawText(village, { x: 50, y: 755, size: 12, font: fontReg });
    }
    downloadFile(await doc.save(), `pedhinamu-${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-4">
      <input value={headName} onChange={(e) => setHeadName(e.target.value)} placeholder={t('મૂળ ખાતેદારનું નામ', 'Head of Family Name')} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      <input value={village} onChange={(e) => setVillage(e.target.value)} placeholder={t('ગામ / તાલુકો / જિલ્લો (વૈકલ્પિક)', 'Village / Taluka / District (Optional)')} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      {members.map((m, idx) => (
        <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex justify-between items-center"><strong className="text-xs text-brand-blue">Member #{idx + 1}</strong>{members.length > 1 && <button type="button" onClick={() => setMembers((arr) => arr.filter((_, i) => i !== idx))} className="text-red-600"><Trash2 className="w-4 h-4" /></button>}</div>
          <input value={m.name} onChange={(e) => setMembers((arr) => arr.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} placeholder="Full Name" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <div className="flex flex-wrap gap-1.5">{rels.map((r) => <button key={r} type="button" onClick={() => setMembers((arr) => arr.map((x, i) => (i === idx ? { ...x, relation: r } : x)))} className={`rounded-full px-2.5 py-1 text-xs font-semibold border cursor-pointer ${m.relation === r ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>{r}</button>)}</div>
          <div className="flex items-center gap-4">
            <input
              type="text"
              inputMode="numeric"
              maxLength={3}
              pattern="\d{1,3}"
              value={m.age}
              onChange={(e) => {
                const ageVal = sanitizeAgeInput(e.target.value);
                setMembers((arr) => arr.map((x, i) => (i === idx ? { ...x, age: ageVal } : x)));
              }}
              placeholder="Age (0-199)"
              className="w-28 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer"><input type="checkbox" checked={m.isAlive} onChange={(e) => setMembers((arr) => arr.map((x, i) => (i === idx ? { ...x, isAlive: e.target.checked } : x)))} /> {m.isAlive ? 'Living / હયાત' : 'Deceased / અવસાન'}</label>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => setMembers((arr) => [...arr, { name: '', relation: 'Son / પુત્ર', age: '', isAlive: true }])} className="w-full rounded-xl border border-brand-blue py-2 text-xs font-bold text-brand-blue cursor-pointer">+ {t('વારસદાર ઉમેરો', 'Add Heir / Family Member')}</button>
      <button type="button" onClick={createPdf} className="w-full rounded-xl bg-green-600 py-3 text-sm font-bold text-white cursor-pointer hover:bg-green-700">{t('વંશાવળી PDF બનાવો', 'Generate Pedhinamu PDF')}</button>
    </div>
  );
}

// 9. Images to PDF (with Up / Down / Remove ordering matching APK)
function ImagesToPdfTool() {
  const { t } = useLang();
  const [files, setFiles] = useState<File[]>([]);
  const addFiles = (list: FileList | null) => { if (list) setFiles((prev) => [...prev, ...Array.from(list)]); };
  const generate = async () => {
    const doc = await PDFDocument.create();
    for (const f of files) {
      const bytes = await f.arrayBuffer();
      const img = f.type.includes('png') ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
      const page = doc.addPage([595.28, 841.89]);
      const sc = Math.min(540 / img.width, 780 / img.height);
      const w = img.width * sc; const h = img.height * sc;
      page.drawImage(img, { x: (595.28 - w) / 2, y: (841.89 - h) / 2, width: w, height: h });
    }
    downloadFile(await doc.save(), `images-${Date.now()}.pdf`);
  };
  return (
    <div className="space-y-4">
      <label className="block text-center rounded-xl border-2 border-dashed border-brand-blue bg-blue-50/40 p-5 cursor-pointer text-xs font-bold text-brand-blue">
        {t('ફોટા પસંદ કરો / ઉમેરો', 'Select / Add Photos')}
        <input type="file" multiple accept="image/*" onChange={(e) => addFiles(e.target.files)} className="hidden" />
      </label>
      {files.map((f, i) => (
        <div key={`${f.name}-${i}`} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">
          <span className="flex-1 truncate font-semibold">{i + 1}. {f.name}</span>
          <button type="button" onClick={() => i > 0 && setFiles((a) => { const c = [...a]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; return c; })}><ArrowUp className="w-4 h-4" /></button>
          <button type="button" onClick={() => i < files.length - 1 && setFiles((a) => { const c = [...a]; [c[i + 1], c[i]] = [c[i], c[i + 1]]; return c; })}><ArrowDown className="w-4 h-4" /></button>
          <button type="button" onClick={() => setFiles((a) => a.filter((_, idx) => idx !== i))} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
        </div>
      ))}
      {files.length > 0 && <button type="button" onClick={generate} className="w-full rounded-xl bg-green-600 py-3 text-sm font-bold text-white cursor-pointer">{t(`${files.length} ફોટામાંથી PDF બનાવો`, `Create PDF (${files.length} Photos)`)}</button>}
    </div>
  );
}

// 10. PDF Merge
function PdfMergeTool() {
  const { t } = useLang();
  const [queue, setQueue] = useState<Array<{ file: File; pages: number }>>([]);
  const onPick = async (list: FileList | null) => {
    if (!list) return;
    for (const f of Array.from(list)) {
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      setQueue((q) => [...q, { file: f, pages: doc.getPageCount() }]);
    }
  };
  const merge = async () => {
    const out = await PDFDocument.create();
    for (const q of queue) {
      const src = await PDFDocument.load(await q.file.arrayBuffer(), { ignoreEncryption: true });
      const copied = await out.copyPages(src, src.getPageIndices());
      copied.forEach((p) => out.addPage(p));
    }
    downloadFile(await out.save(), `merged-${Date.now()}.pdf`);
  };
  return (
    <div className="space-y-4">
      <label className="block text-center rounded-xl border-2 border-dashed border-brand-blue bg-blue-50/40 p-5 cursor-pointer text-xs font-bold text-brand-blue">
        {t('PDF ફાઈલો ઉમેરો', 'Add PDF Files')}
        <input type="file" multiple accept="application/pdf" onChange={(e) => onPick(e.target.files)} className="hidden" />
      </label>
      {queue.map((q, i) => (
        <div key={`${q.file.name}-${i}`} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">
          <div className="flex-1 min-w-0"><p className="font-bold truncate">{i + 1}. {q.file.name}</p><p className="text-slate-500">{q.pages} pages</p></div>
          <button type="button" onClick={() => i > 0 && setQueue((a) => { const c = [...a]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; return c; })}><ArrowUp className="w-4 h-4" /></button>
          <button type="button" onClick={() => i < queue.length - 1 && setQueue((a) => { const c = [...a]; [c[i + 1], c[i]] = [c[i], c[i + 1]]; return c; })}><ArrowDown className="w-4 h-4" /></button>
          <button type="button" onClick={() => setQueue((a) => a.filter((_, idx) => idx !== i))} className="text-red-600"><Trash2 className="w-4 h-4" /></button>
        </div>
      ))}
      {queue.length >= 2 && <button type="button" onClick={merge} className="w-full rounded-xl bg-green-600 py-3 text-sm font-bold text-white cursor-pointer">{t(`${queue.length} PDF મર્જ કરો`, `Merge ${queue.length} PDFs`)}</button>}
    </div>
  );
}

// 11. PDF Page Organizer (Thumbnails + Rotate 90 + Up/Down/Delete)
function PdfPageOrganizerTool() {
  const { t } = useLang();
  const [rawBytes, setRawBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState<Array<{ srcIdx: number; thumb: string; rotate: number }>>([]);

  const loadPdf = async (file: File | undefined) => {
    if (!file) return;
    const bytes = new Uint8Array(await file.arrayBuffer());
    setRawBytes(bytes);
    const doc = await pdfjsLib.getDocument({ data: bytes.slice() }).promise;
    const items: Array<{ srcIdx: number; thumb: string; rotate: number }> = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const p = await doc.getPage(i);
      const vp = p.getViewport({ scale: 0.35 });
      const c = document.createElement('canvas');
      c.width = vp.width; c.height = vp.height;
      await p.render({ canvasContext: c.getContext('2d')!, viewport: vp }).promise;
      items.push({ srcIdx: i - 1, thumb: c.toDataURL(), rotate: 0 });
    }
    setPages(items);
  };

  const saveOrganized = async () => {
    if (!rawBytes || !pages.length) return;
    const src = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const out = await PDFDocument.create();
    for (const item of pages) {
      const [copied] = await out.copyPages(src, [item.srcIdx]);
      if (item.rotate) {
        const cur = copied.getRotation().angle;
        copied.setRotation({ type: 'degrees', angle: (cur + item.rotate) % 360 } as never);
      }
      out.addPage(copied);
    }
    downloadFile(await out.save(), `organized-${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-4">
      <label className="block text-center rounded-xl border-2 border-dashed border-brand-blue bg-blue-50/40 p-5 cursor-pointer text-xs font-bold text-brand-blue">
        {pages.length ? 'Change PDF' : 'Select PDF to Organize'}
        <input type="file" accept="application/pdf" onChange={(e) => loadPdf(e.target.files?.[0])} className="hidden" />
      </label>
      {pages.map((p, idx) => (
        <div key={`${p.srcIdx}-${idx}`} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs">
          <img src={p.thumb} alt="" className="w-12 h-16 object-contain border border-slate-200 rounded" style={{ transform: `rotate(${p.rotate}deg)` }} />
          <div className="flex-1"><p className="font-bold">Page #{idx + 1} (Orig {p.srcIdx + 1})</p><p className="text-slate-500">Rotation: {p.rotate}°</p></div>
          <button type="button" onClick={() => setPages((a) => a.map((x, i) => (i === idx ? { ...x, rotate: (x.rotate + 90) % 360 } : x)))}><RotateCw className="w-4 h-4 text-brand-blue" /></button>
          <button type="button" onClick={() => idx > 0 && setPages((a) => { const c = [...a]; [c[idx - 1], c[idx]] = [c[idx], c[idx - 1]]; return c; })}><ArrowUp className="w-4 h-4" /></button>
          <button type="button" onClick={() => idx < pages.length - 1 && setPages((a) => { const c = [...a]; [c[idx + 1], c[idx]] = [c[idx], c[idx + 1]]; return c; })}><ArrowDown className="w-4 h-4" /></button>
          {pages.length > 1 && <button type="button" onClick={() => setPages((a) => a.filter((_, i) => i !== idx))} className="text-red-600"><Trash2 className="w-4 h-4" /></button>}
        </div>
      ))}
      {pages.length > 0 && <button type="button" onClick={saveOrganized} className="w-full rounded-xl bg-green-600 py-3 text-sm font-bold text-white cursor-pointer">{t(`સુધારેલ PDF સાચવો (${pages.length} પાના)`, `Save Organized PDF (${pages.length} Pages)`)}</button>}
    </div>
  );
}

// 12. Compress PDF (Light / Balanced / Strong presets matching APK)
function CompressPdfTool() {
  const { t } = useLang();
  const [scale, setScale] = useState<0.72 | 0.55 | 0.4>(0.55);
  const [stats, setStats] = useState('');
  const [busy, setBusy] = useState(false);

  const handleCompress = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
      const out = await PDFDocument.create();
      const q = scale === 0.72 ? 0.8 : scale === 0.55 ? 0.62 : 0.45;
      for (let i = 1; i <= pdf.numPages; i++) {
        const p = await pdf.getPage(i);
        const vp = p.getViewport({ scale: scale * 1.5 });
        const c = document.createElement('canvas');
        c.width = vp.width; c.height = vp.height;
        await p.render({ canvasContext: c.getContext('2d')!, viewport: vp }).promise;
        const jpgBytes = await (await fetch(c.toDataURL('image/jpeg', q))).arrayBuffer();
        const img = await out.embedJpg(jpgBytes);
        const origVp = p.getViewport({ scale: 1 });
        const page = out.addPage([origVp.width, origVp.height]);
        page.drawImage(img, { x: 0, y: 0, width: origVp.width, height: origVp.height });
      }
      const saved = await out.save({ useObjectStreams: true });
      setStats(`Original: ${Math.round(file.size / 1024)} KB → Compressed: ${Math.round(saved.byteLength / 1024)} KB`);
      downloadFile(saved, `compressed-${file.name}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setScale(0.72)} className={`rounded-full px-3 py-1.5 text-xs font-bold border cursor-pointer ${scale === 0.72 ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>Light (High Quality)</button>
        <button type="button" onClick={() => setScale(0.55)} className={`rounded-full px-3 py-1.5 text-xs font-bold border cursor-pointer ${scale === 0.55 ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>Balanced</button>
        <button type="button" onClick={() => setScale(0.4)} className={`rounded-full px-3 py-1.5 text-xs font-bold border cursor-pointer ${scale === 0.4 ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>Strong (Smallest)</button>
      </div>
      <label className="block text-center rounded-xl bg-brand-blue py-3 text-sm font-bold text-white cursor-pointer">
        {busy ? 'Compressing PDF...' : t('PDF પસંદ કરી કમ્પ્રેસ કરો', 'Select PDF to Compress')}
        <input type="file" accept="application/pdf" disabled={busy} onChange={(e) => handleCompress(e.target.files?.[0])} className="hidden" />
      </label>
      {stats && <p className="rounded-xl bg-green-50 border border-green-200 px-4 py-2.5 text-xs font-bold text-green-800">{stats}</p>}
    </div>
  );
}

// 13. Image Size Reducer (20KB, 50KB, 100KB, 200KB, 500KB, 1MB presets matching APK)
function ImageReducerTool() {
  const { t } = useLang();
  const [targetKb, setTargetKb] = useState(100);
  const [preview, setPreview] = useState('');
  const [info, setInfo] = useState('');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await new Promise((r) => (img.onload = r));
    const c = document.createElement('canvas');
    c.width = Math.min(1400, img.width);
    c.height = Math.round(img.height * (c.width / img.width));
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    let q = 0.9;
    let url = c.toDataURL('image/jpeg', q);
    while ((url.length * 3) / 4 / 1024 > targetKb && q > 0.12) {
      q -= 0.08;
      url = c.toDataURL('image/jpeg', q);
    }
    setPreview(url);
    setInfo(`Compressed: ~${Math.round((url.length * 3) / 4 / 1024)} KB (target <= ${targetKb} KB)`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[20, 50, 100, 200, 500, 1024].map((kb) => (
          <button key={kb} type="button" onClick={() => setTargetKb(kb)} className={`rounded-full px-3 py-1 text-xs font-bold border cursor-pointer ${targetKb === kb ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>
            {kb === 1024 ? '1 MB' : `${kb} KB`}
          </button>
        ))}
      </div>
      <input type="number" value={targetKb} onChange={(e) => setTargetKb(Number(e.target.value) || 50)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
      <label className="block text-center rounded-xl bg-brand-blue py-3 text-sm font-bold text-white cursor-pointer">
        {t('ફોટો પસંદ કરી સાઈઝ ઘટાડો', 'Pick Image & Compress')}
        <input type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0])} className="hidden" />
      </label>
      {preview && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
          <img src={preview} alt="Compressed" className="max-h-48 mx-auto rounded" />
          <p className="text-xs font-bold text-center text-brand-blue">{info}</p>
          <a href={preview} download={`reduced-${targetKb}kb.jpg`} className="block text-center rounded-lg bg-green-600 py-2 text-xs font-bold text-white">Download JPG</a>
        </div>
      )}
    </div>
  );
}

// 14. Passport Photo Maker (Single JPG or A4 PDF Sheet with 4, 6, 9, 12 copies + cut border)
function PassportPhotoTool() {
  const { t } = useLang();
  const [asPdfSheet, setAsPdfSheet] = useState(true);
  const [copies, setCopies] = useState<4 | 6 | 9 | 12>(6);
  const [addBorder, setAddBorder] = useState(true);
  const [previewJpg, setPreviewJpg] = useState('');

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return;
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await new Promise((r) => (img.onload = r));
    const c = document.createElement('canvas');
    c.width = 413; c.height = 531;
    const ctx = c.getContext('2d')!;
    const sc = Math.max(c.width / img.width, c.height / img.height);
    ctx.drawImage(img, (c.width - img.width * sc) / 2, (c.height - img.height * sc) / 2, img.width * sc, img.height * sc);
    if (addBorder) {
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, c.width - 4, c.height - 4);
    }
    const jpgUrl = c.toDataURL('image/jpeg', 0.9);
    if (!asPdfSheet) {
      setPreviewJpg(jpgUrl);
      return;
    }
    const doc = await PDFDocument.create();
    const page = doc.addPage([595.28, 841.89]);
    const embedded = await doc.embedJpg(await (await fetch(jpgUrl)).arrayBuffer());
    const pw = 99; const ph = 127; // ~35x45mm in points
    const cols = 3;
    const gap = 24;
    const startX = (595.28 - (cols * pw + (cols - 1) * gap)) / 2;
    for (let i = 0; i < copies; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      page.drawImage(embedded, { x: startX + col * (pw + gap), y: 841.89 - 80 - (row + 1) * ph - row * gap, width: pw, height: ph });
    }
    downloadFile(await doc.save(), `passport-sheet-${copies}.pdf`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setAsPdfSheet(false)} className={`rounded-full px-3.5 py-1.5 text-xs font-bold border cursor-pointer ${!asPdfSheet ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>Single Photo (JPG)</button>
        <button type="button" onClick={() => setAsPdfSheet(true)} className={`rounded-full px-3.5 py-1.5 text-xs font-bold border cursor-pointer ${asPdfSheet ? 'bg-brand-blue text-white border-brand-blue' : 'bg-white border-slate-300'}`}>Printable A4 Sheet (PDF)</button>
      </div>
      {asPdfSheet && (
        <div className="flex flex-wrap gap-2">
          {([4, 6, 9, 12] as const).map((cnt) => (
            <button key={cnt} type="button" onClick={() => setCopies(cnt)} className={`rounded-lg px-3 py-1 text-xs font-bold border cursor-pointer ${copies === cnt ? 'bg-brand-orange text-white border-brand-orange' : 'bg-white border-slate-300'}`}>{cnt} Photos</button>
          ))}
        </div>
      )}
      <label className="flex items-center gap-2 text-xs font-bold cursor-pointer"><input type="checkbox" checked={addBorder} onChange={(e) => setAddBorder(e.target.checked)} /> Add clean cut border</label>
      <label className="block text-center rounded-xl bg-brand-blue py-3 text-sm font-bold text-white cursor-pointer">
        {t('પાસપોર્ટ ફોટો બનાવો', 'Pick Photo & Generate')}
        <input type="file" accept="image/*" onChange={(e) => handlePhoto(e.target.files?.[0])} className="hidden" />
      </label>
      {previewJpg && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center space-y-2">
          <img src={previewJpg} alt="Passport" className="w-32 mx-auto rounded" />
          <a href={previewJpg} download="passport-35x45mm.jpg" className="inline-block rounded-lg bg-green-600 px-4 py-2 text-xs font-bold text-white">Download JPG</a>
        </div>
      )}
    </div>
  );
}

// 15. Signature Resizer (exact OJAS/GPSC/SSC pixel & KB image resizer from APK)
function SignatureResizerTool() {
  const { t } = useLang();
  const [w, setW] = useState(200);
  const [h, setH] = useState(80);
  const [maxKb, setMaxKb] = useState(20);
  const [preview, setPreview] = useState('');
  const [info, setInfo] = useState('');

  const handlePick = async (file: File | undefined) => {
    if (!file) return;
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await new Promise((r) => (img.onload = r));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    let q = 0.92;
    let url = c.toDataURL('image/jpeg', q);
    while ((url.length * 3) / 4 / 1024 > maxKb && q > 0.15) {
      q -= 0.08;
      url = c.toDataURL('image/jpeg', q);
    }
    setPreview(url);
    setInfo(`${w}×${h} px • ~${Math.round((url.length * 3) / 4 / 1024)} KB (max ${maxKb} KB)`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { setW(150); setH(60); setMaxKb(15); }} className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-bold cursor-pointer">OJAS (150×60, 15KB)</button>
        <button type="button" onClick={() => { setW(200); setH(80); setMaxKb(30); }} className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-bold cursor-pointer">GPSC (200×80, 30KB)</button>
        <button type="button" onClick={() => { setW(140); setH(60); setMaxKb(20); }} className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-bold cursor-pointer">SSC (140×60, 20KB)</button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div><label className="text-xs font-bold">Width (px)</label><input type="number" value={w} onChange={(e) => setW(Number(e.target.value) || 200)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
        <div><label className="text-xs font-bold">Height (px)</label><input type="number" value={h} onChange={(e) => setH(Number(e.target.value) || 80)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
        <div><label className="text-xs font-bold">Max KB</label><input type="number" value={maxKb} onChange={(e) => setMaxKb(Number(e.target.value) || 20)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mt-1" /></div>
      </div>
      <label className="block text-center rounded-xl bg-brand-blue py-3 text-sm font-bold text-white cursor-pointer">
        {t('સહી ઈમેજ પસંદ કરો', 'Pick Signature Image')}
        <input type="file" accept="image/*" onChange={(e) => handlePick(e.target.files?.[0])} className="hidden" />
      </label>
      {preview && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center space-y-2">
          <img src={preview} alt="Resized signature" className="mx-auto border border-slate-200 rounded" />
          <p className="text-xs font-bold text-brand-blue">{info}</p>
          <a href={preview} download={`sig-${w}x${h}.jpg`} className="inline-block rounded-lg bg-green-600 px-4 py-2 text-xs font-bold text-white">Download JPG</a>
        </div>
      )}
    </div>
  );
}

interface ToolGuide {
  whatGu: string;
  whatEn: string;
  stepsGu: string[];
  stepsEn: string[];
  tipGu: string;
  tipEn: string;
}

const TOOL_GUIDES: Record<string, ToolGuide> = {
  'images-to-pdf': {
    whatGu: 'તમારા મોબાઇલ કે કમ્પ્યુટરમાં રહેલા એક કે વધુ ફોટા / ડોક્યુમેન્ટ સ્કેનને જોડીને એક જ સુઘડ A4 PDF બનાવો.',
    whatEn: 'Combine one or more photos or document scans from your phone/computer into a clean multi-page A4 PDF.',
    stepsGu: ['"ફોટા પસંદ કરો / ઉમેરો" પર ક્લિક કરી બધા ફોટા પસંદ કરો.', 'તીર (↑ / ↓) વડે ફોટાનો ક્રમ ગોઠવો અથવા ન જોઈતો ફોટો દૂર કરો.', '"PDF બનાવો" દબાવતા જ PDF આપમેળે ડાઉનલોડ થશે.'],
    stepsEn: ['Click "Select / Add Photos" to choose JPG or PNG images.', 'Use the ↑ / ↓ buttons to arrange page order or remove unwanted pages.', 'Click "Create PDF" to download the combined A4 PDF instantly.'],
    tipGu: 'કોર્ટ કે અરજી સાથે જોડવા માટે આધાર કાર્ડ, રેશન કાર્ડ અને લાઈટ બીલ એકસાથે PDF કરવા માટે ઉત્તમ.',
    tipEn: 'Ideal for combining Aadhaar, Ration Card, and supporting documents into a single uploadable PDF.',
  },
  'pdf-merge': {
    whatGu: 'બે કે તેથી વધુ અલગ-અલગ PDF ફાઈલોને જોડીને એક જ સળંગ PDF ફાઈલ બનાવો.',
    whatEn: 'Combine two or more separate PDF documents in your chosen sequence into one unified PDF.',
    stepsGu: ['"PDF ફાઈલો ઉમેરો" પર ક્લિક કરીને ઓછામાં ઓછી ૨ PDF પસંદ કરો.', 'તીર (↑ / ↓) વડે આગળ-પાછળ ગોઠવી ફાઈલોનો ક્રમ નક્કી કરો.', '"PDF મર્જ કરો" બટન દબાવીને નવી જોડેલી PDF ડાઉનલોડ કરો.'],
    stepsEn: ['Click "Add PDF Files" and choose 2 or more PDF documents.', 'Arrange the file order using the ↑ / ↓ buttons.', 'Click "Merge PDFs" to save the combined document instantly.'],
    tipGu: 'તમામ PDF ફક્ત તમારા બ્રાઉઝરમાં જ જોડાય છે — સર્વર પર અપલોડ થતી નથી.',
    tipEn: 'Merging happens 100% locally in your browser — files never leave your device.',
  },
  'pdf-page-organizer': {
    whatGu: 'PDF માંથી કોઈપણ પાનું ફેરવો (90°), ક્રમ બદલો અથવા વધારાના પાનાં દૂર કરો.',
    whatEn: 'Preview every page thumbnail, rotate sideways pages 90°, reorder pages, or delete extra pages.',
    stepsGu: ['તમારી PDF પસંદ કરતા જ બધા પાનાંના પ્રીવ્યૂ દેખાશે.', 'દરેક પાનાની બાજુમાં Rotate (↻), ↑ / ↓ અથવા Delete બટન વાપરો.', 'છેલ્લે "સુધારેલ PDF સાચવો" પર ક્લિક કરો.'],
    stepsEn: ['Select a PDF file to load thumbnails for every page.', 'Use Rotate (↻), ↑ / ↓ to reorder, or Trash to remove unwanted pages.', 'Click "Save Organized PDF" to download the updated file.'],
    tipGu: 'આડા સ્કેન થયેલા ડોક્યુમેન્ટ સીધા કરવા માટે ખૂબ ઉપયોગી.',
    tipEn: 'Great for fixing upside-down or sideways scanned pages before government portal upload.',
  },
  'compress-pdf': {
    whatGu: 'મોટી સાઈઝની PDF ની MB/KB સાઈઝ ઘટાડીને સરકારી વેબસાઈટ કે ઓનલાઈન પોર્ટલ પર અપલોડ કરવા યોગ્ય બનાવો.',
    whatEn: 'Reduce large PDF file size into compact KB/MB suitable for online court & government upload limits.',
    stepsGu: ['જરૂર મુજબ Quality પસંદ કરો (Light, Balanced, અથવા Strong).', '"PDF પસંદ કરી કમ્પ્રેસ કરો" પર ક્લિક કરો.', 'થોડી સેકન્ડમાં કમ્પ્રેસ થયેલ PDF ડાઉનલોડ થઈ જશે અને જૂની vs નવી સાઈઝ દેખાશે.'],
    stepsEn: ['Choose your compression level (Light, Balanced, or Strong).', 'Pick the PDF file you want to compress.', 'Wait a moment — your smaller PDF downloads automatically with size stats.'],
    tipGu: 'જો સ્પષ્ટ લખાણ વાંચવું જરૂરી હોય તો Balanced (મધ્યમ) વિકલ્પ શ્રેષ્ઠ છે.',
    tipEn: 'Use "Balanced" for crisp readable text under strict upload limits.',
  },
  'reduce-image-size': {
    whatGu: 'ફોટા કે ડોક્યુમેન્ટ ઈમેજની સાઈઝ ચોક્કસ KB (જેમ કે 20 KB, 50 KB, 100 KB) મુજબ ઓછી કરો.',
    whatEn: 'Shrink any photo or document JPG to fit strict KB upload limits (20 KB, 50 KB, 100 KB, 200 KB, 500 KB).',
    stepsGu: ['ઉપરથી જરૂરી KB પ્રીસેટ પસંદ કરો અથવા જાતે KB લખો.', '"ફોટો પસંદ કરી સાઈઝ ઘટાડો" પર ક્લિક કરો.', 'પ્રીવ્યૂ અને બનેલ KB સાઈઝ ચકાસીને "Download JPG" દબાવો.'],
    stepsEn: ['Pick a preset KB button (e.g., 50 KB or 100 KB) or enter a custom target KB.', 'Select your photo/document image.', 'Verify the resulting KB size below the preview and click "Download JPG".'],
    tipGu: 'OJAS, Digital Gujarat અને Ration Card પોર્ટલ પર અપલોડ માટે ઉપયોગી.',
    tipEn: 'Ideal for OJAS, Digital Gujarat, and Ration Card portal image upload limits.',
  },
  'passport-photo-maker': {
    whatGu: 'કોઈપણ ફોટામાંથી સરળતાથી 35×45mm પાસપોર્ટ સાઈઝ ફોટો અથવા પ્રિન્ટ માટે A4 શીટ બનાવો.',
    whatEn: 'Create a standard 35×45mm passport photo JPG or a print-ready A4 PDF sheet (4, 6, 9, or 12 copies).',
    stepsGu: ['Single Photo (JPG) અથવા Printable A4 Sheet (PDF) પસંદ કરો.', 'A4 શીટ માટે કેટલા ફોટા જોઈએ તે (4, 6, 9, 12) પસંદ કરો અને Cut Border ચાલુ/બંધ રાખો.', '"પાસપોર્ટ ફોટો બનાવો" દબાવી ફોટો પસંદ કરતા જ ફાઈલ તૈયાર થઈ જશે.'],
    stepsEn: ['Choose Single Photo (JPG) or Printable A4 Sheet (PDF).', 'Select 4, 6, 9, or 12 copies for A4 sheets and toggle the cut border.', 'Pick your portrait photo — your JPG preview or A4 PDF downloads immediately.'],
    tipGu: 'પ્રિન્ટ કરતી વખતે A4 કાગળ પર 100% સ્કેલ (Actual Size) રાખીને પ્રિન્ટ કરવું.',
    tipEn: 'When printing the A4 PDF, select "Actual Size (100%)" for exact 35×45mm dimensions.',
  },
  'signature-resizer': {
    whatGu: 'OJAS, GPSC, SSC જેવા ઓનલાઈન ફોર્મ માટે સહીનો ફોટો ચોક્કસ Pixel (Width × Height) અને KB સાઈઝમાં તૈયાર કરો.',
    whatEn: 'Resize and compress signature images to exact pixel dimensions and KB limits for OJAS, GPSC, SSC, or exam forms.',
    stepsGu: ['ઉપરથી OJAS, GPSC, SSC પ્રીસેટ પસંદ કરો અથવા Width, Height (px) અને Max KB લખો.', '"સહી ઈમેજ પસંદ કરો" પર ક્લિક કરીને તમારી સહીનો ફોટો અપલોડ કરો.', 'પ્રીવ્યૂ અને અંદાજિત KB ચકાસીને "Download JPG" દબાવો.'],
    stepsEn: ['Tap a quick preset (OJAS / GPSC / SSC) or enter custom Width, Height, and Max KB.', 'Select your cropped signature photo.', 'Check the preview and output KB size, then click "Download JPG".'],
    tipGu: 'સફેદ કોરા કાગળ પર કાળી કે વાદળી પેનથી સહી કરીને સ્પષ્ટ પ્રકાશમાં ફોટો પાડવો.',
    tipEn: 'Sign on plain white paper with dark ink and crop closely before uploading.',
  },
  'area-unit-converter': {
    whatGu: 'જમીનના માપ — વીઘા (16 કે 24 ગુંઠા), ગુંઠા, એકર, હેક્ટર, ચોરસ મીટર અને ચોરસ ફૂટ વચ્ચે તરત રૂપાંતર કરો.',
    whatEn: 'Instantly convert Gujarat land measurements across Vigha (16 or 24 Guntha), Guntha, Acre, Hectare, Sq. Meter, and Sq. Feet.',
    stepsGu: ['જમીનનું માપ (સંખ્યા) દાખલ કરો.', 'તમારી પાસે કયું એકમ છે તે બટન પસંદ કરો (દા.ત. વીઘા, ગુંઠા, હેક્ટર).', 'નીચે ૧ વીઘા = ૧૬ ગુંઠા (સામાન્ય) કે ૨૪ ગુંઠા (ચરોતર) પસંદ કરો — બધા માપ તરત દેખાશે.'],
    stepsEn: ['Enter the land measurement number.', 'Select the source unit (Vigha, Guntha, Acre, Hectare, Sq. Feet, or Sq. Meter).', 'Choose 16 Guntha (Standard Gujarat) or 24 Guntha (Charotar) — all converted units update live.'],
    tipGu: '૭/૧૨ ના ઉતારામાં સામાન્ય રીતે હેક્ટર-આરે-ચો.મી. હોય છે (૧ હેક્ટર = ૧૦,૦૦૦ ચો.મી.).',
    tipEn: '7/12 extracts typically list Hectare-Are-Sq.Meter (1 Hectare = 10,000 Sq. Meter).',
  },
  'market-value-stamp-duty': {
    whatGu: 'મિલકતની કિંમત અથવા ક્ષેત્રફળ × જંત્રી દર પરથી ગુજરાત સ્ટેમ્પ ડ્યુટી (4.9%) અને રજીસ્ટ્રેશન ફી (1%) ગણો.',
    whatEn: 'Calculate estimated Gujarat Stamp Duty (4.9%) and Registration Fee (1%, or 0% for female sole owner) from property value or Jantri rate.',
    stepsGu: ['સીધી મિલકત કિંમત લખો અથવા "ક્ષેત્રફળ × જંત્રી દર" ચાલુ કરી Area અને દર લખો.', 'જો દસ્તાવેજ મહિલાના એકમાત્ર નામે હોય તો નીચેનું બોક્સ ટિક કરો (રજી. ફી માફી).', 'નીચે સ્ટેમ્પ ડ્યુટી, રજીસ્ટ્રેશન ફી અને કુલ અંદાજિત રકમ દેખાશે.'],
    stepsEn: ['Enter direct Property Value OR toggle "Area × Jantri Rate" to compute market value.', 'Tick Female Sole Owner if applicable to apply the 1% registration fee waiver.', 'View itemized Stamp Duty, Registration Fee, and Total Estimate immediately.'],
    tipGu: 'આ અંદાજિત ગણતરી છે — અંતિમ ફી સબ-રજીસ્ટ્રાર કચેરી અને વર્તમાન જંત્રી મુજબ નક્કી થાય છે.',
    tipEn: 'Figures are indicative estimates; final payable duty depends on Sub-Registrar Jantri assessment.',
  },
  'mortgage-stamp-duty': {
    whatGu: 'બેંક લોન અથવા મિલકત ગીરોખત (Equitable કે Registered Mortgage) માટે અંદાજિત સ્ટેમ્પ ડ્યુટી ગણો.',
    whatEn: 'Estimate Stamp Duty on Home/Business Loan Mortgage Deeds for Equitable (0.25%) or Simple/Registered (0.50%) rates.',
    stepsGu: ['તમારી લોન / ગીરો રકમ (₹) દાખલ કરો.', 'Equitable / Title Deed (0.25%) અથવા Registered Mortgage (0.50%) પસંદ કરો.', 'નીચે લઘુત્તમ ₹૧૦૦ સહિત કુલ અંદાજિત ડ્યુટી તરત જ ગણાઈને દેખાશે.'],
    stepsEn: ['Enter your Loan or Mortgage amount (₹).', 'Choose Equitable / Title Deed (0.25%) or Simple / Registered (0.50%).', 'Review the calculated mortgage stamp duty (minimum ₹100) right below.'],
    tipGu: 'બેંક લોન પ્રોસેસિંગ પહેલા અંદાજિત ખર્ચ જાણવા માટે ખૂબ જ ઉપયોગી.',
    tipEn: 'Helpful for budgeting mortgage deed expenses prior to bank loan execution.',
  },
  'open-land-stamp-duty': {
    whatGu: 'ખેતીની જમીન કે બિન-ખેતી (NA) ખુલ્લા પ્લોટ માટે જંત્રી દર મુજબ સ્ટેમ્પ ડ્યુટી અને રજીસ્ટ્રેશન ફી ગણો.',
    whatEn: 'Estimate Stamp Duty & Registration Fee for Agricultural Land or Non-Agricultural (NA) open plots using Area × Jantri rate.',
    stepsGu: ['ખેતીની જમીન અથવા NA પ્લોટ પસંદ કરો.', 'જમીનનું ક્ષેત્રફળ (ચો.મી.) અને જંત્રી દર લખો (અથવા સીધી કિંમત લખો).', 'મહિલા નામે ખરીદી હોય તો ફી માફી ટિક કરો અને કુલ અંદાજિત ફી જુઓ.'],
    stepsEn: ['Select Agricultural Land or NA Open Land.', 'Enter Land Area (Sq.M) × Jantri Rate, or uncheck to enter declared value directly.', 'Check the female purchaser waiver option if applicable to see total payable duty.'],
    tipGu: 'જંત્રી દર જાણતા ન હોવ તો ગરવી ગુજરાત પોર્ટલ પરથી તમારા સર્વે નંબરનો દર જોઈ શકો છો.',
    tipEn: 'Verify the exact Survey No. / TP plot Jantri rate on the official Garvi Gujarat portal.',
  },
  'cash-denomination-calculator': {
    whatGu: '₹500 થી ₹1 સુધીની દરેક નોટ અને સિક્કાની ગણતરી કરી કુલ રકમ, કુલ નોટ અને શબ્દોમાં રકમ જુઓ તથા કોપી કરો.',
    whatEn: 'Quickly count currency notes and coins (₹500 down to ₹1) with instant grand total, note count, amount in words, and 1-click Copy.',
    stepsGu: ['દરેક નોટ સામે + / - દબાવો અથવા નોટની સંખ્યા બોક્સમાં લખો.', 'ઉપર કુલ રકમ (₹), કુલ નોટ અને શબ્દોમાં રકમ આપમેળે બદલાશે.', 'હિસાબ મોકલવા માટે "Copy" બટન દબાવી WhatsApp/Notes માં પેસ્ટ કરો.'],
    stepsEn: ['Tap + / - or type the note quantity beside each denomination.', 'Total Cash, Total Pieces, and Amount in Words update automatically at the top.', 'Click "Copy" to copy a formatted tally summary for sharing or records.'],
    tipGu: 'બેંક સ્લિપ ભરતી વખતે કે દુકાન/ઓફિસના રોકડ હિસાબ માટે સમય બચાવે છે.',
    tipEn: 'Great for filling bank deposit slips and daily office cash tallying.',
  },
  'qr-code-generator': {
    whatGu: 'વેબસાઈટ લિંક, મોબાઈલ નંબર, UPI પેમેન્ટ અથવા કોઈપણ લખાણ માટે તરત જ સાફ QR કોડ બનાવો.',
    whatEn: 'Create sharp scannable QR codes instantly for website links, phone numbers, UPI IDs, or any plain text.',
    stepsGu: ['Website URL, Phone Call, UPI Pay માંથી પ્રીસેટ પસંદ કરો અથવા સીધું લખાણ લખો.', 'બાજુમાં/નીચે તરત જ લાઈવ QR કોડ તૈયાર થશે.', '"Save PNG" વડે ડાઉનલોડ કરો અથવા "Share" પર ક્લિક કરો.'],
    stepsEn: ['Use a quick template (Website URL, Phone Call, UPI Pay) or type any custom text.', 'Your crisp QR code generates live as you type.', 'Click "Save PNG" to download the high-res image or click "Share".'],
    tipGu: 'વિઝિટિંગ કાર્ડ, અરજી કવર પેજ અથવા દુકાન કાઉન્ટર માટે UPI QR તરત બનાવી શકાય છે.',
    tipEn: 'Use UPI template format "upi://pay?pa=yourid@upi&pn=Name&cu=INR" for payment QR codes.',
  },
  'all-in-one-calculator': {
    whatGu: 'ઉંમર (જન્મ તારીખ મુજબ), બેંક લોન EMI, SIP રોકાણ અને BMI એક જ જગ્યાએ સરળતાથી ગણો.',
    whatEn: 'Switch between Exact Age Calculator, Loan EMI, Mutual Fund SIP Return, and Health BMI inside one tool.',
    stepsGu: ['ઉપરથી જરૂરી ટેબ પસંદ કરો: Age (ઉંમર), EMI, SIP, અથવા BMI.', 'તમારી તારીખ કે રકમની વિગતો દાખલ કરો.', 'જવાબ તરત જ નીચેના કાર્ડમાં સ્પષ્ટ રીતે દેખાશે.'],
    stepsEn: ['Pick a calculator tab at the top: Age, EMI, SIP, or BMI.', 'Enter your dates, loan/investment numbers, or weight/height.', 'Instant results appear immediately in the result summary below.'],
    tipGu: 'સરકારી નોકરીના ફોર્મમાં ચોક્કસ તારીખ મુજબ ઉંમર જાણવા "Age" ટેબ ખૂબ ઉપયોગી છે.',
    tipEn: 'Use "Age As Of" on the Age tab to check exact eligibility cut-off dates for exam applications.',
  },
  'family-tree-maker': {
    whatGu: 'પેઢીવાર કુટુંબના ખાતેદાર અને વારસદારોની વિગત ઉમેરી સુંદર A4 પેઢીનામું (વંશાવળી) PDF તૈયાર કરો.',
    whatEn: 'Build a clean Gujarati & English Family Tree (Pedhinamu / Vanshavali) A4 PDF with living/deceased heir status.',
    stepsGu: ['મૂળ ખાતેદારનું પૂર્ણ નામ અને ગામ/તાલુકો/જિલ્લો લખો.', 'દરેક વારસદારનું નામ, સંબંધ, ઉંમર અને હયાત/અવસાન સ્થિતિ પસંદ કરો ("વારસદાર ઉમેરો" વડે વધુ ઉમેરો).', 'નીચે "વંશાવળી PDF બનાવો" દબાવતા જ પ્રિન્ટ માટે PDF ડાઉનલોડ થશે.'],
    stepsEn: ['Enter the Head of Family name and optional Village / Taluka / District.', 'Fill each heir’s Name, Relation, Age, and Living/Deceased status (+ Add Heir for more).', 'Click "Generate Pedhinamu PDF" to download a neat printable A4 tree document.'],
    tipGu: 'તલાટી સમક્ષ રજૂ કરવા માટેના પેઢીનામાના ડ્રાફ્ટ તૈયાર કરવા ઉત્તમ સાધન.',
    tipEn: 'Helpful for preparing clean family hierarchy drafts for Talati / Revenue inheritance applications.',
  },
};

export function ToolRunnerPage() {
  const { slug = '' } = useParams();
  const { lang, t } = useLang();
  const [tool, setTool] = useState<ToolItem | null>(null);

  useEffect(() => {
    api.getTools().then((r) => setTool(r.tools.find((x) => x.slug === slug) ?? null)).catch(() => undefined);
  }, [slug]);

  const guide = TOOL_GUIDES[slug];

  const renderTool = (): React.ReactNode => {
    switch (slug) {
      case 'area-unit-converter': return <AreaConverterTool />;
      case 'market-value-stamp-duty': return <MarketValueStampDutyTool />;
      case 'mortgage-stamp-duty': return <MortgageStampDutyTool />;
      case 'open-land-stamp-duty': return <OpenLandStampDutyTool />;
      case 'cash-denomination-calculator': return <CashDenominationTool />;
      case 'qr-code-generator': return <QrGeneratorTool />;
      case 'all-in-one-calculator': return <AllInOneCalcTool />;
      case 'family-tree-maker': return <FamilyTreeTool />;
      case 'images-to-pdf': return <ImagesToPdfTool />;
      case 'pdf-merge': return <PdfMergeTool />;
      case 'pdf-page-organizer': return <PdfPageOrganizerTool />;
      case 'compress-pdf': return <CompressPdfTool />;
      case 'reduce-image-size': return <ImageReducerTool />;
      case 'passport-photo-maker': return <PassportPhotoTool />;
      case 'signature-resizer': return <SignatureResizerTool />;
      default: return <p className="text-sm text-red-600 font-bold">Tool not found.</p>;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex-1 flex flex-col gap-4">
      {/* Compact Header Bar with Back to Tools */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('બધા ટૂલ્સ', 'All Tools')}</span>
          </Link>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-extrabold text-brand-blue truncate">
              {tool ? (lang === 'en' ? tool.title_en : tool.title_gu) : slug}
            </h1>
            <p className="text-xs text-slate-500 truncate">
              {tool ? (lang === 'en' ? tool.description_en : tool.description_gu) : t('ઓન-ડિવાઇસ ટૂલ', 'On-Device Utility Tool')}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 border border-green-200 px-3 py-1 text-[11px] font-bold text-green-700 shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" /> {t('100% પ્રાઇવેટ • ફક્ત તમારા ડિવાઇસમાં', '100% Private On-Device')}
        </span>
      </div>

      {/* Quick 1-line "What this tool does" banner so users immediately understand before using */}
      {guide && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 flex items-start gap-2.5 text-xs sm:text-sm text-slate-800">
          <Info className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
          <p className="font-medium leading-relaxed">{lang === 'en' ? guide.whatEn : guide.whatGu}</p>
        </div>
      )}

      {/* Full-Height Spacious Tool Workbench + Step-by-Step Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start flex-1">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm min-h-[460px]">
          {renderTool()}
        </div>

        {guide && (
          <aside className="lg:col-span-4 lg:sticky lg:top-20 rounded-2xl border border-[#ffad7a] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <HelpCircle className="w-4.5 h-4.5 text-brand-orange shrink-0" />
              <h2 className="font-bold text-sm text-brand-blue">
                {t('આ ટૂલ કેવી રીતે વાપરવું?', 'How to Use This Tool')}
              </h2>
            </div>

            <ol className="space-y-2.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              {(lang === 'en' ? guide.stepsEn : guide.stepsGu).map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-brand-blue text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 leading-relaxed">
              <strong className="block text-amber-800 mb-0.5">{t('ઉપયોગી ટિપ:', 'Helpful Tip:')}</strong>
              {lang === 'en' ? guide.tipEn : guide.tipGu}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
