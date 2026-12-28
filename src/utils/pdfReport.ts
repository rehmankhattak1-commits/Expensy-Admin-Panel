export interface EngagementReportRow {
  date: string;
  label: string;
  dayName: string;
  Views: number;
}

export interface EngagementReportPayload {
  businessName: string;
  ownerName: string;
  planName: string;
  fromDate: string;
  toDate: string;
  rows: EngagementReportRow[];
  totalViews: number;
  avgViews: number;
  peakLabel: string;
  peakViews: number;
  peakCount?: number;
}

const escapePdfText = (value: string): string => {
  return value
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
  rgb = '0.06 0.09 0.16'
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
    return `${fillRgb} rg ${strokeRgb} RG 0.7 w ${base} B\n`;
  }
  return `${fillRgb} rg ${base} f\n`;
};

/**
 * Generates a self-contained PDF 1.4 report for Flyer Views in pure TypeScript.
 */
const buildPdfBlob = (payload: EngagementReportPayload): Blob => {
  const pageWidth = 595.28; // A4 width in pt
  const pageHeight = 841.89; // A4 height in pt
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;

  const pageStreams: string[] = [];
  let stream = '';

  // Header Banner
  stream += drawRect(0, pageHeight - 102, pageWidth, 102, '0.05 0.08 0.17');
  stream += drawRect(0, pageHeight - 106, pageWidth, 4, '0.12 0.38 0.93');
  stream += drawText(margin, pageHeight - 40, 'SHOPPER ENGAGEMENT & CATALOG REPORT', 16, 'F2', '1 1 1');
  stream += drawText(
    margin,
    pageHeight - 60,
    payload.planName === 'Platform Summary'
      ? `${payload.businessName} - Platform-Wide Views Report - By: ${payload.ownerName}`
      : `${payload.businessName} (${payload.planName} Plan) - Owner: ${payload.ownerName}`,
    10,
    'F1',
    '0.78 0.85 0.96'
  );
  stream += drawText(
    margin,
    pageHeight - 78,
    `Date Range: ${payload.fromDate} to ${payload.toDate}  |  Generated: ${new Date().toISOString().slice(0, 10)}`,
    9,
    'F1',
    '0.64 0.74 0.88'
  );

  // KPI Summary Cards Row (3 cards)
  let cursorY = pageHeight - 130;
  const kpiGap = 12;
  const kpiWidth = (contentWidth - kpiGap * 2) / 3;
  const kpiHeight = 56;
  const isMultiPeak = Boolean(payload.peakCount && payload.peakCount > 1);
  const kpis = [
    { label: 'TOTAL FLYER VIEWS', value: payload.totalViews.toLocaleString(), color: '0.12 0.38 0.93', sub: '' },
    { label: 'DAILY AVERAGE VIEWS', value: payload.avgViews.toLocaleString(), color: '0.31 0.27 0.90', sub: '' },
    {
      label: isMultiPeak ? `PEAK DAYS (${payload.peakCount})` : 'PEAK DAY',
      value: payload.peakLabel,
      sub: isMultiPeak
        ? `${payload.peakViews.toLocaleString()} views each`
        : `${payload.peakViews.toLocaleString()} views`,
      color: '0.85 0.47 0.02'
    },
  ];

  const wrapKpiText = (text: string, maxChars: number): string[] => {
    if (text.length <= maxChars) return [text];
    const parts = text.split(', ');
    const lines: string[] = [];
    let current = '';
    for (const part of parts) {
      const candidate = current ? `${current}, ${part}` : part;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = part;
      }
    }
    if (current) lines.push(current);
    return lines.slice(0, 2).map((line, i, arr) =>
      i === arr.length - 1 && lines.length > 2 ? `${line.slice(0, Math.max(0, maxChars - 3))}...` : line
    );
  };

  kpis.forEach((kpi, idx) => {
    const cardX = margin + idx * (kpiWidth + kpiGap);
    stream += drawRect(cardX, cursorY - kpiHeight, kpiWidth, kpiHeight, '0.97 0.98 0.99', '0.88 0.91 0.94');
    stream += drawRect(cardX, cursorY - kpiHeight, 3, kpiHeight, kpi.color);
    stream += drawText(cardX + 10, cursorY - 17, kpi.label, 7, 'F2', '0.42 0.48 0.56');
    if (idx === 2 && kpi.value.length > 18) {
      const lines = wrapKpiText(kpi.value, 28);
      if (lines.length === 1) {
        stream += drawText(cardX + 10, cursorY - 35, lines[0], 9.5, 'F2', kpi.color);
      } else {
        stream += drawText(cardX + 10, cursorY - 29, lines[0], 8, 'F2', kpi.color);
        stream += drawText(cardX + 10, cursorY - 39, lines[1], 8, 'F2', kpi.color);
      }
    } else {
      stream += drawText(cardX + 10, cursorY - 38, kpi.value, 14, 'F2', kpi.color);
    }
    if (kpi.sub) {
      stream += drawText(cardX + 10, cursorY - 49, kpi.sub, 7.5, 'F1', '0.42 0.48 0.56');
    }
  });

  // Visual Bar Chart Section
  cursorY -= kpiHeight + 24;
  stream += drawText(margin, cursorY, 'DAILY FLYER VIEWS OVERVIEW', 9.5, 'F2', '0.06 0.09 0.16');
  cursorY -= 12;

  const chartHeight = 148;
  const chartBottom = cursorY - chartHeight;
  const chartLeft = margin + 40;
  const chartRight = margin + contentWidth - 14;
  const chartInnerW = chartRight - chartLeft;
  const chartInnerH = chartHeight - 36;
  const plotBottom = chartBottom + 24;

  stream += drawRect(margin, chartBottom, contentWidth, chartHeight, '1 1 1', '0.88 0.91 0.94');

  // Legend
  stream += drawRect(chartRight - 134, cursorY - 15, 8, 8, '0.12 0.38 0.93');
  stream += drawText(chartRight - 122, cursorY - 14, 'Flyer Views', 7.5, 'F2', '0.28 0.33 0.41');
  stream += drawRect(chartRight - 64, cursorY - 15, 8, 8, '0.85 0.47 0.02');
  stream += drawText(chartRight - 52, cursorY - 14, 'Peak Day', 7.5, 'F2', '0.28 0.33 0.41');

  const maxViews = Math.max(10, ...payload.rows.map(r => r.Views));

  // Horizontal grid lines
  for (let i = 0; i <= 4; i++) {
    const gy = plotBottom + (chartInnerH * i) / 4;
    stream += `0.91 0.93 0.96 RG 0.5 w ${chartLeft.toFixed(1)} ${gy.toFixed(1)} m ${chartRight.toFixed(1)} ${gy.toFixed(1)} l S\n`;
    const tickVal = Math.round((maxViews * i) / 4);
    stream += drawText(margin + 8, gy - 2.5, String(tickVal), 7, 'F1', '0.45 0.51 0.60');
  }

  // Bars
  const slotCount = Math.max(1, payload.rows.length);
  const slotW = chartInnerW / slotCount;
  const barW = Math.max(3, Math.min(24, slotW * 0.62));
  const labelEvery = Math.max(1, Math.ceil(slotCount / 10));

  payload.rows.forEach((row, idx) => {
    const centerX = chartLeft + idx * slotW + slotW / 2;
    const viewsH = Math.max(1.5, (row.Views / maxViews) * chartInnerH);
    const isPeak = payload.peakViews > 0 && row.Views === payload.peakViews;

    stream += drawRect(
      centerX - barW / 2,
      plotBottom,
      barW,
      viewsH,
      isPeak ? '0.85 0.47 0.02' : '0.12 0.38 0.93'
    );

    if (idx % labelEvery === 0 || idx === slotCount - 1) {
      stream += drawText(centerX - 10, plotBottom - 11, row.label.slice(0, 6), 6.5, 'F1', '0.40 0.46 0.55');
    }
  });

  // Table Section
  cursorY = chartBottom - 26;
  stream += drawText(margin, cursorY, 'DAILY BREAKDOWN TABLE', 9.5, 'F2', '0.06 0.09 0.16');
  cursorY -= 10;

  const colX = [margin + 14, margin + 210, margin + 390];
  const drawTableHeader = (y: number): string => {
    let hdr = drawRect(margin, y - 20, contentWidth, 20, '0.06 0.09 0.16');
    hdr += drawText(colX[0], y - 13, 'DATE', 7.5, 'F2', '1 1 1');
    hdr += drawText(colX[1], y - 13, 'DAY', 7.5, 'F2', '1 1 1');
    hdr += drawText(colX[2], y - 13, 'FLYER VIEWS', 7.5, 'F2', '1 1 1');
    return hdr;
  };

  stream += drawTableHeader(cursorY);
  cursorY -= 20;

  const rowHeight = 18;
  payload.rows.forEach((row, idx) => {
    if (cursorY - rowHeight < 52) {
      stream += drawText(margin, 26, `${payload.businessName} - Xamate Catalog Analytics Report`, 7.5, 'F1', '0.50 0.56 0.65');
      pageStreams.push(stream);
      stream = '';
      cursorY = pageHeight - 56;
      stream += drawTableHeader(cursorY);
      cursorY -= 20;
    }

    if (idx % 2 === 1) {
      stream += drawRect(margin, cursorY - rowHeight, contentWidth, rowHeight, '0.97 0.98 0.99');
    }
    stream += `0.90 0.92 0.95 RG 0.5 w ${margin.toFixed(1)} ${(cursorY - rowHeight).toFixed(1)} m ${(margin + contentWidth).toFixed(1)} ${(cursorY - rowHeight).toFixed(1)} l S\n`;

    stream += drawText(colX[0], cursorY - 12, row.date, 8, 'F1', '0.12 0.16 0.23');
    stream += drawText(colX[1], cursorY - 12, row.dayName, 8, 'F1', '0.35 0.40 0.48');
    stream += drawText(colX[2], cursorY - 12, row.Views.toLocaleString(), 8, 'F2', '0.12 0.38 0.93');

    cursorY -= rowHeight;
  });

  // Totals Footer Row
  if (cursorY - 22 < 52) {
    stream += drawText(margin, 26, `${payload.businessName} - Xamate Catalog Analytics Report`, 7.5, 'F1', '0.50 0.56 0.65');
    pageStreams.push(stream);
    stream = '';
    cursorY = pageHeight - 56;
  }
  stream += drawRect(margin, cursorY - 22, contentWidth, 22, '0.93 0.96 1.00', '0.75 0.85 0.98');
  stream += drawText(colX[0], cursorY - 14, `TOTAL (${payload.rows.length} days)`, 8, 'F2', '0.12 0.38 0.93');
  stream += drawText(colX[1], cursorY - 14, `Avg: ${payload.avgViews.toLocaleString()} / day`, 8, 'F2', '0.28 0.33 0.41');
  stream += drawText(colX[2], cursorY - 14, payload.totalViews.toLocaleString(), 8.5, 'F2', '0.12 0.38 0.93');

  stream += drawText(margin, 26, `${payload.businessName} - Xamate Catalog Analytics Report`, 7.5, 'F1', '0.50 0.56 0.65');
  pageStreams.push(stream);

  // Assemble PDF Objects
  const objects: string[] = [];
  const addObject = (body: string): number => {
    objects.push(body);
    return objects.length;
  };

  const catalogObjNum = addObject('');
  const pagesObjNum = addObject('');
  const fontRegularNum = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontBoldNum = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageObjNums: number[] = [];
  pageStreams.forEach(pageContent => {
    const contentNum = addObject(
      `<< /Length ${pageContent.length} >>\nstream\n${pageContent}endstream`
    );
    const pageNum = addObject(
      `<< /Type /Page /Parent ${pagesObjNum} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontRegularNum} 0 R /F2 ${fontBoldNum} 0 R >> >> /Contents ${contentNum} 0 R >>`
    );
    pageObjNums.push(pageNum);
  });

  objects[catalogObjNum - 1] = `<< /Type /Catalog /Pages ${pagesObjNum} 0 R >>`;
  objects[pagesObjNum - 1] = `<< /Type /Pages /Kids [${pageObjNums.map(n => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  objects.forEach((objBody, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objBody}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogObjNum} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
};

const truncateText = (value: string, maxLen: number): string => {
  if (value.length <= maxLen) return value;
  return `${value.slice(0, Math.max(0, maxLen - 2))}..`;
};

const sanitizeCurrency = (symbol: string): string => {
  const clean = symbol.replace(/[^\x20-\x7E]/g, '').trim();
  return clean || '$';
};

const triggerBlobDownload = (blob: Blob, fileName: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
};

const assemblePdfBlob = (pageStreams: string[], pageWidth: number, pageHeight: number): Blob => {
  const objects: string[] = [];
  const addObject = (body: string): number => {
    objects.push(body);
    return objects.length;
  };

  const catalogObjNum = addObject('');
  const pagesObjNum = addObject('');
  const fontRegularNum = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontBoldNum = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageObjNums: number[] = [];
  pageStreams.forEach(pageContent => {
    const contentNum = addObject(
      `<< /Length ${pageContent.length} >>\nstream\n${pageContent}endstream`
    );
    const pageNum = addObject(
      `<< /Type /Page /Parent ${pagesObjNum} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontRegularNum} 0 R /F2 ${fontBoldNum} 0 R >> >> /Contents ${contentNum} 0 R >>`
    );
    pageObjNums.push(pageNum);
  });

  objects[catalogObjNum - 1] = `<< /Type /Catalog /Pages ${pagesObjNum} 0 R >>`;
  objects[pagesObjNum - 1] = `<< /Type /Pages /Kids [${pageObjNums.map(n => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  objects.forEach((objBody, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objBody}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogObjNum} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
};

const toSafeSlug = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'report';

export const downloadEngagementPdfReport = (payload: EngagementReportPayload): void => {
  const blob = buildPdfBlob(payload);
  const safeName = toSafeSlug(payload.businessName);
  const fileName = `${safeName}-flyer-views-report-${payload.fromDate}-to-${payload.toDate}.pdf`;
  triggerBlobDownload(blob, fileName);
};

export interface MerchantReportRow {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  plan: string;
  status: string;
  paymentStatus: string;
  storesCount: number;
  branchesCount: number;
  flyersCount: number;
  views: number;
  shares: number;
  paidAmount: number;
  dueAmount: number;
  subscriptionStart: string;
  subscriptionEnd: string;
}

export interface MerchantStoreDetail {
  name: string;
  category: string;
  status: string;
}

export interface MerchantBranchDetail {
  name: string;
  city: string;
  status: string;
}

export interface MerchantFlyerDetail {
  title: string;
  status: string;
  views: number;
  shares: number;
}

export interface MerchantWiseReportPayload {
  scopeLabel: string;
  isSingleMerchant: boolean;
  currencySymbol: string;
  totalMerchants: number;
  totalStores: number;
  totalBranches: number;
  totalFlyers: number;
  totalViews: number;
  totalShares: number;
  totalPaid: number;
  totalDue: number;
  merchants: MerchantReportRow[];
  singleMerchantDetails?: {
    stores: MerchantStoreDetail[];
    branches: MerchantBranchDetail[];
    flyers: MerchantFlyerDetail[];
  };
}

export const downloadMerchantWisePdfReport = (payload: MerchantWiseReportPayload): void => {
  const pageWidth = 595.28; // A4 width in pt
  const pageHeight = 841.89; // A4 height in pt
  const margin = 36;
  const contentWidth = pageWidth - margin * 2;
  const cur = sanitizeCurrency(payload.currencySymbol);
  const today = new Date().toISOString().slice(0, 10);
  const footerText = `Xamate Super Admin - ${payload.scopeLabel} Report (${today})`;

  const pageStreams: string[] = [];
  let stream = '';

  const startNewPage = () => {
    stream += drawText(margin, 24, footerText, 7.5, 'F1', '0.50 0.56 0.65');
    pageStreams.push(stream);
    stream = '';
    return pageHeight - 52;
  };

  // Header Banner
  stream += drawRect(0, pageHeight - 102, pageWidth, 102, '0.05 0.08 0.17');
  stream += drawRect(0, pageHeight - 106, pageWidth, 4, '0.12 0.38 0.93');
  stream += drawText(
    margin,
    pageHeight - 38,
    payload.isSingleMerchant ? 'MERCHANT PERFORMANCE REPORT' : 'PLATFORM MERCHANT-WISE REPORT',
    16,
    'F2',
    '1 1 1'
  );
  stream += drawText(
    margin,
    pageHeight - 58,
    payload.isSingleMerchant
      ? `Merchant: ${payload.scopeLabel}  |  Plan: ${payload.merchants[0]?.plan || '-'}  |  Status: ${(payload.merchants[0]?.status || '-').toUpperCase()}`
      : `Scope: ${payload.scopeLabel} (${payload.totalMerchants} Merchants)  |  Xamate Platform Analytics`,
    9.5,
    'F1',
    '0.78 0.85 0.96'
  );
  stream += drawText(
    margin,
    pageHeight - 76,
    `Generated: ${today}  |  Stores: ${payload.totalStores}  |  Branches: ${payload.totalBranches}  |  Flyers: ${payload.totalFlyers}`,
    8.5,
    'F1',
    '0.64 0.74 0.88'
  );

  // KPI Cards Row (4 cards)
  let cursorY = pageHeight - 128;
  const kpiGap = 10;
  const kpiWidth = (contentWidth - kpiGap * 3) / 4;
  const kpiHeight = 54;
  const kpis = [
    {
      label: 'FLYER VIEWS',
      value: payload.totalViews.toLocaleString(),
      sub: `${payload.totalShares.toLocaleString()} shares`,
      color: '0.12 0.38 0.93'
    },
    {
      label: 'STORES / BRANCHES',
      value: `${payload.totalStores} / ${payload.totalBranches}`,
      sub: `${payload.totalFlyers} total flyers`,
      color: '0.31 0.27 0.90'
    },
    {
      label: 'REVENUE PAID',
      value: `${cur}${payload.totalPaid.toLocaleString()}`,
      sub: payload.isSingleMerchant ? payload.merchants[0]?.paymentStatus || 'Paid' : `${payload.totalMerchants} merchants`,
      color: '0.06 0.62 0.44'
    },
    {
      label: 'OUTSTANDING DUES',
      value: `${cur}${payload.totalDue.toLocaleString()}`,
      sub: payload.totalDue > 0 ? 'Balance pending' : 'Fully settled',
      color: payload.totalDue > 0 ? '0.85 0.47 0.02' : '0.40 0.46 0.55'
    }
  ];

  kpis.forEach((kpi, idx) => {
    const cardX = margin + idx * (kpiWidth + kpiGap);
    stream += drawRect(cardX, cursorY - kpiHeight, kpiWidth, kpiHeight, '0.97 0.98 0.99', '0.88 0.91 0.94');
    stream += drawRect(cardX, cursorY - kpiHeight, 3, kpiHeight, kpi.color);
    stream += drawText(cardX + 9, cursorY - 15, kpi.label, 6.5, 'F2', '0.42 0.48 0.56');
    stream += drawText(cardX + 9, cursorY - 34, truncateText(kpi.value, 14), 12.5, 'F2', kpi.color);
    stream += drawText(cardX + 9, cursorY - 46, truncateText(kpi.sub, 18), 7, 'F1', '0.42 0.48 0.56');
  });

  // Visual Comparison Bar Chart
  cursorY -= kpiHeight + 22;
  const chartItems = payload.isSingleMerchant
    ? [
        { label: 'Paid', a: payload.totalPaid, b: 0 },
        { label: 'Due', a: 0, b: payload.totalDue }
      ]
    : payload.merchants.slice(0, 8).map(m => ({
        label: truncateText(m.businessName, 11),
        a: m.paidAmount,
        b: m.dueAmount
      }));

  const showFinancialChart = chartItems.some(item => item.a > 0 || item.b > 0);
  if (showFinancialChart && !payload.isSingleMerchant) {
    stream += drawText(margin, cursorY, 'MERCHANT REVENUE COMPARISON (PAID VS DUE)', 9, 'F2', '0.06 0.09 0.16');
    cursorY -= 10;

    const chartHeight = 132;
    const chartBottom = cursorY - chartHeight;
    const chartLeft = margin + 44;
    const chartRight = margin + contentWidth - 12;
    const chartInnerW = chartRight - chartLeft;
    const chartInnerH = chartHeight - 36;
    const plotBottom = chartBottom + 22;

    stream += drawRect(margin, chartBottom, contentWidth, chartHeight, '1 1 1', '0.88 0.91 0.94');
    // Legend
    stream += drawRect(chartRight - 96, cursorY - 14, 7, 7, '0.06 0.62 0.44');
    stream += drawText(chartRight - 86, cursorY - 13, 'Paid', 7, 'F2', '0.28 0.33 0.41');
    stream += drawRect(chartRight - 50, cursorY - 14, 7, 7, '0.85 0.47 0.02');
    stream += drawText(chartRight - 40, cursorY - 13, 'Due', 7, 'F2', '0.28 0.33 0.41');

    const maxVal = Math.max(100, ...chartItems.flatMap(i => [i.a, i.b]));
    for (let i = 0; i <= 4; i++) {
      const gy = plotBottom + (chartInnerH * i) / 4;
      stream += `0.91 0.93 0.96 RG 0.5 w ${chartLeft.toFixed(1)} ${gy.toFixed(1)} m ${chartRight.toFixed(1)} ${gy.toFixed(1)} l S\n`;
      const tickVal = Math.round((maxVal * i) / 4);
      stream += drawText(margin + 6, gy - 2.5, `${cur}${tickVal}`, 6.5, 'F1', '0.45 0.51 0.60');
    }

    const slotW = chartInnerW / Math.max(1, chartItems.length);
    const barW = Math.max(5, Math.min(18, slotW * 0.32));

    chartItems.forEach((item, idx) => {
      const centerX = chartLeft + idx * slotW + slotW / 2;
      const paidH = item.a > 0 ? Math.max(2, (item.a / maxVal) * chartInnerH) : 0;
      const dueH = item.b > 0 ? Math.max(2, (item.b / maxVal) * chartInnerH) : 0;
      if (paidH > 0) {
        stream += drawRect(centerX - barW - 1.5, plotBottom, barW, paidH, '0.06 0.62 0.44');
      }
      if (dueH > 0) {
        stream += drawRect(centerX + 1.5, plotBottom, barW, dueH, '0.85 0.47 0.02');
      }
      stream += drawText(centerX - Math.min(20, slotW * 0.42), plotBottom - 11, item.label, 6, 'F1', '0.35 0.40 0.48');
    });

    cursorY = chartBottom - 22;
  }

  // Merchant Summary Table
  stream += drawText(
    margin,
    cursorY,
    payload.isSingleMerchant ? 'MERCHANT ACCOUNT SUMMARY' : 'MERCHANT-WISE BREAKDOWN',
    9,
    'F2',
    '0.06 0.09 0.16'
  );
  cursorY -= 9;

  const colX = [
    margin + 8,   // Merchant
    margin + 138, // Plan
    margin + 202, // Stores/Br
    margin + 258, // Flyers
    margin + 298, // Views
    margin + 344, // Shares
    margin + 388, // Paid
    margin + 440, // Due
    margin + 485  // Status
  ];

  const drawMerchantHeader = (y: number): string => {
    let hdr = drawRect(margin, y - 20, contentWidth, 20, '0.06 0.09 0.16');
    hdr += drawText(colX[0], y - 13, 'MERCHANT', 6.5, 'F2', '1 1 1');
    hdr += drawText(colX[1], y - 13, 'PLAN', 6.5, 'F2', '1 1 1');
    hdr += drawText(colX[2], y - 13, 'ST / BR', 6.5, 'F2', '1 1 1');
    hdr += drawText(colX[3], y - 13, 'FLYERS', 6.5, 'F2', '1 1 1');
    hdr += drawText(colX[4], y - 13, 'VIEWS', 6.5, 'F2', '1 1 1');
    hdr += drawText(colX[5], y - 13, 'SHARES', 6.5, 'F2', '1 1 1');
    hdr += drawText(colX[6], y - 13, 'PAID', 6.5, 'F2', '1 1 1');
    hdr += drawText(colX[7], y - 13, 'DUE', 6.5, 'F2', '1 1 1');
    hdr += drawText(colX[8], y - 13, 'STATUS', 6.5, 'F2', '1 1 1');
    return hdr;
  };

  stream += drawMerchantHeader(cursorY);
  cursorY -= 20;

  const rowHeight = 20;
  payload.merchants.forEach((m, idx) => {
    if (cursorY - rowHeight < 50) {
      cursorY = startNewPage();
      stream += drawMerchantHeader(cursorY);
      cursorY -= 20;
    }

    if (idx % 2 === 1) {
      stream += drawRect(margin, cursorY - rowHeight, contentWidth, rowHeight, '0.97 0.98 0.99');
    }
    stream += `0.90 0.92 0.95 RG 0.5 w ${margin.toFixed(1)} ${(cursorY - rowHeight).toFixed(1)} m ${(margin + contentWidth).toFixed(1)} ${(cursorY - rowHeight).toFixed(1)} l S\n`;

    stream += drawText(colX[0], cursorY - 13, truncateText(m.businessName, 21), 7.2, 'F2', '0.06 0.09 0.16');
    stream += drawText(colX[1], cursorY - 13, truncateText(m.plan, 12), 7, 'F1', '0.28 0.33 0.41');
    stream += drawText(colX[2], cursorY - 13, `${m.storesCount} / ${m.branchesCount}`, 7, 'F1', '0.28 0.33 0.41');
    stream += drawText(colX[3], cursorY - 13, String(m.flyersCount), 7, 'F1', '0.28 0.33 0.41');
    stream += drawText(colX[4], cursorY - 13, m.views.toLocaleString(), 7, 'F2', '0.12 0.38 0.93');
    stream += drawText(colX[5], cursorY - 13, m.shares.toLocaleString(), 7, 'F1', '0.31 0.27 0.90');
    stream += drawText(colX[6], cursorY - 13, `${cur}${m.paidAmount.toLocaleString()}`, 7, 'F2', '0.06 0.62 0.44');
    stream += drawText(colX[7], cursorY - 13, `${cur}${m.dueAmount.toLocaleString()}`, 7, 'F1', m.dueAmount > 0 ? '0.85 0.47 0.02' : '0.40 0.46 0.55');
    stream += drawText(colX[8], cursorY - 13, m.status.toUpperCase(), 6.5, 'F2', m.status === 'active' ? '0.06 0.62 0.44' : '0.75 0.20 0.20');

    cursorY -= rowHeight;
  });

  // Totals row
  if (cursorY - 22 < 50) {
    cursorY = startNewPage();
  }
  stream += drawRect(margin, cursorY - 22, contentWidth, 22, '0.93 0.96 1.00', '0.75 0.85 0.98');
  stream += drawText(colX[0], cursorY - 14, `TOTAL (${payload.totalMerchants})`, 7.2, 'F2', '0.12 0.38 0.93');
  stream += drawText(colX[2], cursorY - 14, `${payload.totalStores} / ${payload.totalBranches}`, 7.2, 'F2', '0.06 0.09 0.16');
  stream += drawText(colX[3], cursorY - 14, String(payload.totalFlyers), 7.2, 'F2', '0.06 0.09 0.16');
  stream += drawText(colX[4], cursorY - 14, payload.totalViews.toLocaleString(), 7.2, 'F2', '0.12 0.38 0.93');
  stream += drawText(colX[5], cursorY - 14, payload.totalShares.toLocaleString(), 7.2, 'F2', '0.31 0.27 0.90');
  stream += drawText(colX[6], cursorY - 14, `${cur}${payload.totalPaid.toLocaleString()}`, 7.2, 'F2', '0.06 0.62 0.44');
  stream += drawText(colX[7], cursorY - 14, `${cur}${payload.totalDue.toLocaleString()}`, 7.2, 'F2', payload.totalDue > 0 ? '0.85 0.47 0.02' : '0.40 0.46 0.55');
  cursorY -= 38;

  // Single Merchant Detailed Sections
  if (payload.isSingleMerchant && payload.merchants[0]) {
    const m = payload.merchants[0];
    if (cursorY - 58 < 50) cursorY = startNewPage();
    stream += drawRect(margin, cursorY - 46, contentWidth, 46, '0.97 0.98 0.99', '0.88 0.91 0.94');
    stream += drawText(margin + 12, cursorY - 17, `Owner: ${m.ownerName}   |   Email: ${m.email}   |   Phone: ${m.phone}`, 8, 'F1', '0.18 0.24 0.33');
    stream += drawText(
      margin + 12,
      cursorY - 34,
      `Subscription Period: ${m.subscriptionStart} to ${m.subscriptionEnd}   |   Payment Status: ${m.paymentStatus}`,
      8,
      'F1',
      '0.35 0.40 0.48'
    );
    cursorY -= 66;
  }

  if (payload.isSingleMerchant && payload.singleMerchantDetails) {
    const { stores, branches, flyers } = payload.singleMerchantDetails;

    // Stores section
    if (stores.length > 0) {
      if (cursorY - 46 < 50) cursorY = startNewPage();
      stream += drawText(margin, cursorY, `STORES (${stores.length})`, 8.5, 'F2', '0.06 0.09 0.16');
      cursorY -= 9;
      stream += drawRect(margin, cursorY - 18, contentWidth, 18, '0.15 0.23 0.36');
      stream += drawText(margin + 10, cursorY - 12, 'STORE NAME', 6.5, 'F2', '1 1 1');
      stream += drawText(margin + 240, cursorY - 12, 'CATEGORY', 6.5, 'F2', '1 1 1');
      stream += drawText(margin + 430, cursorY - 12, 'STATUS', 6.5, 'F2', '1 1 1');
      cursorY -= 18;
      stores.forEach((s, idx) => {
        if (cursorY - 18 < 50) cursorY = startNewPage();
        if (idx % 2 === 1) stream += drawRect(margin, cursorY - 18, contentWidth, 18, '0.97 0.98 0.99');
        stream += drawText(margin + 10, cursorY - 12, truncateText(s.name, 36), 7.5, 'F1', '0.12 0.16 0.23');
        stream += drawText(margin + 240, cursorY - 12, truncateText(s.category, 26), 7.5, 'F1', '0.35 0.40 0.48');
        stream += drawText(margin + 430, cursorY - 12, s.status.toUpperCase(), 6.8, 'F2', s.status === 'active' ? '0.06 0.62 0.44' : '0.45 0.51 0.60');
        cursorY -= 18;
      });
      cursorY -= 16;
    }

    // Branches section
    if (branches.length > 0) {
      if (cursorY - 46 < 50) cursorY = startNewPage();
      stream += drawText(margin, cursorY, `BRANCHES (${branches.length})`, 8.5, 'F2', '0.06 0.09 0.16');
      cursorY -= 9;
      stream += drawRect(margin, cursorY - 18, contentWidth, 18, '0.15 0.23 0.36');
      stream += drawText(margin + 10, cursorY - 12, 'BRANCH NAME', 6.5, 'F2', '1 1 1');
      stream += drawText(margin + 240, cursorY - 12, 'CITY', 6.5, 'F2', '1 1 1');
      stream += drawText(margin + 430, cursorY - 12, 'STATUS', 6.5, 'F2', '1 1 1');
      cursorY -= 18;
      branches.forEach((b, idx) => {
        if (cursorY - 18 < 50) cursorY = startNewPage();
        if (idx % 2 === 1) stream += drawRect(margin, cursorY - 18, contentWidth, 18, '0.97 0.98 0.99');
        stream += drawText(margin + 10, cursorY - 12, truncateText(b.name, 36), 7.5, 'F1', '0.12 0.16 0.23');
        stream += drawText(margin + 240, cursorY - 12, truncateText(b.city, 26), 7.5, 'F1', '0.35 0.40 0.48');
        stream += drawText(margin + 430, cursorY - 12, b.status.replace('_', ' ').toUpperCase(), 6.8, 'F2', b.status === 'active' ? '0.06 0.62 0.44' : '0.85 0.47 0.02');
        cursorY -= 18;
      });
      cursorY -= 16;
    }

    // Flyers section
    if (flyers.length > 0) {
      if (cursorY - 46 < 50) cursorY = startNewPage();
      stream += drawText(margin, cursorY, `FLYERS PERFORMANCE (${flyers.length})`, 8.5, 'F2', '0.06 0.09 0.16');
      cursorY -= 9;
      stream += drawRect(margin, cursorY - 18, contentWidth, 18, '0.15 0.23 0.36');
      stream += drawText(margin + 10, cursorY - 12, 'FLYER TITLE', 6.5, 'F2', '1 1 1');
      stream += drawText(margin + 265, cursorY - 12, 'VIEWS', 6.5, 'F2', '1 1 1');
      stream += drawText(margin + 345, cursorY - 12, 'SHARES', 6.5, 'F2', '1 1 1');
      stream += drawText(margin + 430, cursorY - 12, 'STATUS', 6.5, 'F2', '1 1 1');
      cursorY -= 18;
      flyers.forEach((f, idx) => {
        if (cursorY - 18 < 50) cursorY = startNewPage();
        if (idx % 2 === 1) stream += drawRect(margin, cursorY - 18, contentWidth, 18, '0.97 0.98 0.99');
        stream += drawText(margin + 10, cursorY - 12, truncateText(f.title, 40), 7.5, 'F1', '0.12 0.16 0.23');
        stream += drawText(margin + 265, cursorY - 12, f.views.toLocaleString(), 7.5, 'F2', '0.12 0.38 0.93');
        stream += drawText(margin + 345, cursorY - 12, f.shares.toLocaleString(), 7.5, 'F1', '0.31 0.27 0.90');
        stream += drawText(margin + 430, cursorY - 12, f.status.toUpperCase(), 6.8, 'F2', f.status === 'published' ? '0.06 0.62 0.44' : '0.45 0.51 0.60');
        cursorY -= 18;
      });
    }
  }

  stream += drawText(margin, 24, footerText, 7.5, 'F1', '0.50 0.56 0.65');
  pageStreams.push(stream);

  const blob = assemblePdfBlob(pageStreams, pageWidth, pageHeight);
  const safeScope = toSafeSlug(payload.scopeLabel);
  const fileName = payload.isSingleMerchant
    ? `xamate-merchant-report-${safeScope}-${today}.pdf`
    : `xamate-merchant-wise-report-${today}.pdf`;
  triggerBlobDownload(blob, fileName);
};

const escapeCsvField = (value: string | number): string => {
  const str = String(value ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const downloadMerchantWiseCsvReport = (
  rows: MerchantReportRow[],
  scopeLabel: string
): void => {
  const headers = [
    'Merchant ID',
    'Business Name',
    'Owner',
    'Email',
    'Phone',
    'Plan',
    'Subscription Start',
    'Subscription End',
    'Stores',
    'Branches',
    'Flyers',
    'Flyer Views',
    'Flyer Shares',
    'Paid Amount',
    'Due Amount',
    'Payment Status',
    'Account Status'
  ];

  const lines = [
    headers.map(escapeCsvField).join(','),
    ...rows.map(m =>
      [
        m.id,
        m.businessName,
        m.ownerName,
        m.email,
        m.phone,
        m.plan,
        m.subscriptionStart,
        m.subscriptionEnd,
        m.storesCount,
        m.branchesCount,
        m.flyersCount,
        m.views,
        m.shares,
        m.paidAmount,
        m.dueAmount,
        m.paymentStatus,
        m.status
      ]
        .map(escapeCsvField)
        .join(',')
    )
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const today = new Date().toISOString().slice(0, 10);
  const safeScope = toSafeSlug(scopeLabel);
  const fileName =
    rows.length === 1
      ? `xamate-merchant-report-${safeScope}-${today}.csv`
      : `xamate-merchant-wise-report-${today}.csv`;
  triggerBlobDownload(blob, fileName);
};

