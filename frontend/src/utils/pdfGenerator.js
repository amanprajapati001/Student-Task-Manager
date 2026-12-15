// Lightweight pure-JS PDF generator for Notes and PYQ Question Papers (no external deps)
const escapePdfText = (str) =>
  String(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');

export const createPdfBlobUrl = (title, subtitle, lines = []) => {
  const safeLines = [
    title,
    subtitle,
    '----------------------------------------------------------------------',
    ...lines,
  ].slice(0, 42);

  let streamContent = 'BT\n/F1 14 Tf\n50 760 Td\n';
  safeLines.forEach((line, idx) => {
    const fontCmd = idx === 0 ? '/F1 15 Tf' : idx === 1 ? '/F1 11 Tf' : '/F1 10 Tf';
    const yStep = idx === 0 ? '' : '0 -18 Td\n';
    streamContent += `${yStep}${fontCmd}\n(${escapePdfText(line)}) Tj\n`;
  });
  streamContent += 'ET';

  const objects = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push(
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n'
  );
  objects.push(
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`
  );
  objects.push(
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n'
  );

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  return URL.createObjectURL(blob);
};

export const downloadPdf = (filename, title, subtitle, lines) => {
  const url = createPdfBlobUrl(title, subtitle, lines);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};

export const openPdf = (title, subtitle, lines) => {
  const url = createPdfBlobUrl(title, subtitle, lines);
  window.open(url, '_blank', 'noopener,noreferrer');
};
