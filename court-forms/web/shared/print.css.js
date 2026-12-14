export default `
@page { size: A4; margin: 16mm 18mm; }
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #fff;
  color: #000;
  font-family: 'Noto Serif Gujarati', serif;
  font-size: 11pt;
  line-height: 1.8;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
h1, h2 {
  text-align: center;
  font-size: 14pt;
  margin: 4px 0;
}
.filled {
  font-weight: 700;
  border-bottom: 1px dotted #000;
  padding: 0 6px;
  overflow-wrap: anywhere;
}
.blank {
  display: inline-block;
  border-bottom: 1px dotted #000;
  height: 1.1em;
  vertical-align: baseline;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th, td {
  border: 1px solid #000;
  padding: 3px 8px;
  vertical-align: top;
  overflow-wrap: anywhere;
}
tr, .signature {
  break-inside: avoid;
}
.new-page {
  break-before: page;
}
`;
