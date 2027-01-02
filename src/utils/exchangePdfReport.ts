import { MoneyExchange, MoneyExchangeBranch, MoneyExchangeRatePost } from '../types';

export interface MonthlyExchangeReportPayload {
  exchange: MoneyExchange;
  branches: MoneyExchangeBranch[];
  ratePosts: MoneyExchangeRatePost[];
  month: number; // 1-12
  year: number;
}

const escapePdfText = (value: string): string => {
  return String(value ?? '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
};

const drawText = (
  x: number,
  y: number,
  text: string,
  size: number,
  font: 'F1' | 'F2' = 'F1',
  rgb = '0.06 0.12 0.25'
): string => {
  return `BT /${font} ${size} Tf ${rgb} rg 1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdfText(text)}) Tj ET\n`;
};

const drawRect = (
  x: number,
  y: number,
  w: number,
  h: number,
  fillRgb: string,
  strokeRgb?: string
): string => {
  const base = `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re`;
  if (strokeRgb) {
    return `${fillRgb} rg ${strokeRgb} RG 0.6 w ${base} B\n`;
  }
  return `${fillRgb} rg ${base} f\n`;
};

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const formatRate = (val: number): string => {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return '-';
  return n.toFixed(2);
};

/**
 * Generates a printable A4 PDF 1.4 monthly exchange rate report with Xamate blue branding
 * (#0E2566 navy, #1B3FA0 royal blue, #1FA36B green) using zero external dependencies.
 */
export const buildMonthlyExchangePdfBlob = (payload: MonthlyExchangeReportPayload): Blob => {
  const { exchange, branches, ratePosts, month, year } = payload;
  const pageWidth = 595.28; // A4 portrait width (pt)
  const pageHeight = 841.89; // A4 portrait height (pt)
  const margin = 32;
  const contentWidth = pageWidth - margin * 2;
  const monthLabel = `${MONTH_NAMES[month - 1] || 'Month'} ${year}`;

  // Sort chronological ascending for report readability
  const sortedPosts = [...ratePosts].sort((a, b) => {
    const byDate = (a.date || '').localeCompare(b.date || '');
    if (byDate !== 0) return byDate;
    return (a.createdAt || '').localeCompare(b.createdAt || '');
  });

  const branchNameById = new Map<string, string>();
  for (const b of branches) {
    branchNameById.set(b.id, b.name);
  }

  // Column widths summing to contentWidth (531.28pt)
  const cols = [
    { key: 'date', label: 'Date', w: 58 },
    { key: 'scope', label: 'Branch / Scope', w: 96 },
    { key: 'PKR', label: 'PKR', w: 46 },
    { key: 'INR', label: 'INR', w: 46 },
    { key: 'BDT', label: 'BDT', w: 46 },
    { key: 'PHP', label: 'PHP', w: 46 },
    { key: 'LKR', label: 'LKR', w: 46 },
    { key: 'NPR', label: 'NPR', w: 46 },
    { key: 'fee', label: 'Fee', w: 42 },
    { key: 'status', label: 'Status', w: 59.28 },
  ];

  const pageStreams: string[] = [];

  const drawHeader = (pageIndex: number): { stream: string; y: number } => {
    let s = '';
    // Navy #0E2566 banner
    s += drawRect(0, pageHeight - 92, pageWidth, 92, '0.055 0.145 0.400');
    // Royal blue #1B3FA0 accent bar
    s += drawRect(0, pageHeight - 96, pageWidth, 4, '0.106 0.247 0.627');
    // Green #1FA36B pill badge
    s += drawRect(pageWidth - margin - 102, pageHeight - 40, 102, 20, '0.122 0.639 0.420');
    s += drawText(pageWidth - margin - 94, pageHeight - 27, 'XAMATE OFFICIAL', 8.5, 'F2', '1 1 1');

    s += drawText(margin, pageHeight - 34, 'MONEY EXCHANGE MONTHLY RATE REPORT', 14.5, 'F2', '1 1 1');
    s += drawText(
      margin,
      pageHeight - 54,
      `${exchange.name}  |  ${monthLabel}`,
      11,
      'F2',
      '0.82 0.89 0.99'
    );
    s += drawText(
      margin,
      pageHeight - 72,
      `Generated: ${new Date().toISOString().slice(0, 10)}  |  Page ${pageIndex}`,
      8.5,
      'F1',
      '0.70 0.79 0.93'
    );

    let y = pageHeight - 114;

    if (pageIndex === 1) {
      // Exchange Profile Box
      s += drawRect(margin, y - 62, contentWidth, 62, '0.965 0.976 0.996', '0.82 0.86 0.92');
      s += drawRect(margin, y - 62, 4, 62, '0.106 0.247 0.627');

      const colLeft = margin + 14;
      const colMid = margin + 190;
      const colRight = margin + 370;

      s += drawText(colLeft, y - 16, 'EXCHANGE HOUSE', 7, 'F2', '0.35 0.42 0.55');
      s += drawText(colLeft, y - 29, exchange.name, 9.5, 'F2', '0.055 0.145 0.400');
      s += drawText(colLeft, y - 43, `CR Number: ${exchange.crNumber || '-'}`, 8, 'F1', '0.20 0.25 0.35');
      s += drawText(colLeft, y - 54, `Main Office: ${exchange.mainOfficeLocation || '-'}`, 8, 'F1', '0.20 0.25 0.35');

      s += drawText(colMid, y - 16, 'CONTACT DETAILS', 7, 'F2', '0.35 0.42 0.55');
      s += drawText(colMid, y - 29, `Person: ${exchange.contactPerson || '-'}`, 8.5, 'F2', '0.10 0.15 0.25');
      s += drawText(colMid, y - 43, `WhatsApp: ${exchange.whatsapp || '-'}`, 8, 'F1', '0.20 0.25 0.35');
      s += drawText(colMid, y - 54, `Email: ${exchange.email || '-'}`, 8, 'F1', '0.20 0.25 0.35');

      s += drawText(colRight, y - 16, 'REPORT SUMMARY', 7, 'F2', '0.35 0.42 0.55');
      s += drawText(colRight, y - 29, `Period: ${monthLabel}`, 8.5, 'F2', '0.10 0.15 0.25');
      s += drawText(colRight, y - 43, `Rate Entries: ${sortedPosts.length}`, 8, 'F1', '0.20 0.25 0.35');
      const statusLabel = exchange.enabled ? 'Enabled' : 'Disabled';
      const statusRgb = exchange.enabled ? '0.122 0.639 0.420' : '0.78 0.15 0.22';
      s += drawText(colRight, y - 54, `Account: ${statusLabel}`, 8, 'F2', statusRgb);

      y -= 78;
    }

    // Table header row
    s += drawRect(margin, y - 22, contentWidth, 22, '0.055 0.145 0.400');
    let cx = margin;
    for (const col of cols) {
      s += drawText(cx + 4, y - 14, col.label, 7.5, 'F2', '1 1 1');
      cx += col.w;
    }
    y -= 22;

    return { stream: s, y };
  };

  let pageNumber = 1;
  let { stream, y } = drawHeader(pageNumber);

  if (sortedPosts.length === 0) {
    stream += drawRect(margin, y - 34, contentWidth, 34, '0.98 0.99 1', '0.85 0.88 0.93');
    stream += drawText(
      margin + 12,
      y - 21,
      `No exchange rate posts were recorded for ${monthLabel}.`,
      9,
      'F1',
      '0.35 0.42 0.52'
    );
    y -= 42;
  } else {
    sortedPosts.forEach((post, idx) => {
      const rowH = 19;
      if (y - rowH < 52) {
        // Footer on current page before starting next
        stream += drawText(
          margin,
          28,
          `Xamate Money Exchange Module  |  Rates shown per 1 QAR  |  ${exchange.name}`,
          7.5,
          'F1',
          '0.45 0.52 0.62'
        );
        pageStreams.push(stream);
        pageNumber += 1;
        const next = drawHeader(pageNumber);
        stream = next.stream;
        y = next.y;
      }

      const bg = idx % 2 === 0 ? '1 1 1' : '0.968 0.978 0.995';
      stream += drawRect(margin, y - rowH, contentWidth, rowH, bg, '0.88 0.91 0.95');

      const rawScope =
        post.branchId === 'all'
          ? 'All Branches'
          : branchNameById.get(post.branchId) || 'Branch';
      const scope = rawScope.length > 18 ? `${rawScope.slice(0, 16)}..` : rawScope;

      const statusText = post.enabled ? 'Enabled' : 'Disabled';
      const statusRgb = post.enabled ? '0.122 0.639 0.420' : '0.78 0.15 0.22';

      const values: Record<string, string> = {
        date: post.date || '-',
        scope,
        PKR: formatRate(post.rates?.PKR),
        INR: formatRate(post.rates?.INR),
        BDT: formatRate(post.rates?.BDT),
        PHP: formatRate(post.rates?.PHP),
        LKR: formatRate(post.rates?.LKR),
        NPR: formatRate(post.rates?.NPR),
        fee: `${Number(post.fee || 0).toFixed(0)} QAR`,
        status: statusText,
      };

      let cx = margin;
      for (const col of cols) {
        const text = values[col.key] || '-';
        const rgb = col.key === 'status' ? statusRgb : '0.10 0.15 0.24';
        const font = col.key === 'date' || col.key === 'status' ? 'F2' : 'F1';
        stream += drawText(cx + 4, y - 13, text, 7.2, font, rgb);
        cx += col.w;
      }
      y -= rowH;
    });
  }

  // Final page footer
  stream += drawRect(margin, 40, contentWidth, 0.7, '0.82 0.86 0.92');
  stream += drawText(
    margin,
    27,
    `Xamate Money Exchange Module  |  All rates quoted per 1 QAR  |  ${exchange.name} (${monthLabel})`,
    7.5,
    'F1',
    '0.45 0.52 0.62'
  );
  pageStreams.push(stream);

  // Assemble PDF 1.4 objects
  const objects: string[] = [];
  const addObj = (content: string): number => {
    objects.push(content);
    return objects.length;
  };

  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageIds: number[] = [];
  const pagesObjPlaceholder = addObj(''); // reserved for /Pages

  for (const s of pageStreams) {
    const streamLen = new TextEncoder().encode(s).length;
    const contentId = addObj(`<< /Length ${streamLen} >>\nstream\n${s}endstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesObjPlaceholder} 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[pagesObjPlaceholder - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesObjPlaceholder} 0 R >>`);

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
};

export const downloadMonthlyExchangePdf = (payload: MonthlyExchangeReportPayload): void => {
  const blob = buildMonthlyExchangePdfBlob(payload);
  const url = URL.createObjectURL(blob);
  const safeName = payload.exchange.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'exchange';
  const mm = String(payload.month).padStart(2, '0');
  const link = document.createElement('a');
  link.href = url;
  link.download = `xamate-rates-${safeName}-${payload.year}-${mm}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
