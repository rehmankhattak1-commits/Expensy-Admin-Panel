import { MoneyExchange, MoneyExchangeBranch, MoneyExchangeDailyMetric } from '../types';

export interface AnalyticsDailyPoint {
  date: string;
  rateViews: number;
  whatsappClicks: number;
  locationClicks: number;
}

export interface AnalyticsBranchRow {
  branchId: string;
  branchName: string;
  type: string;
  rateViews: number;
  whatsappClicks: number;
  locationClicks: number;
  engagementRate: number;
}

export interface ExchangeAnalyticsReportPayload {
  exchange: MoneyExchange;
  selectedBranch: MoneyExchangeBranch | null; // null = All Branches
  rangeLabel: string;
  totals: {
    rateViews: number;
    whatsappClicks: number;
    locationClicks: number;
    engagementRate: number;
  };
  todayTotals: {
    rateViews: number;
    whatsappClicks: number;
    locationClicks: number;
  };
  dailySeries: AnalyticsDailyPoint[];
  branchRows: AnalyticsBranchRow[];
  rawMetrics: MoneyExchangeDailyMetric[];
}

const escapePdfText = (value: string): string =>
  String(value ?? '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

const drawText = (
  x: number,
  y: number,
  text: string,
  size: number,
  font: 'F1' | 'F2' = 'F1',
  rgb = '0.06 0.12 0.25'
): string =>
  `BT /${font} ${size} Tf ${rgb} rg 1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdfText(text)}) Tj ET\n`;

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

const safeFilenameSlug = (text: string): string =>
  String(text || 'exchange')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'exchange';

const triggerDownload = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const csvCell = (val: string | number): string => {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
};

/**
 * Downloads a detailed CSV analytics report for the selected exchange/branch & date range.
 */
export const downloadExchangeAnalyticsCsv = (payload: ExchangeAnalyticsReportPayload): void => {
  const scopeLabel = payload.selectedBranch ? payload.selectedBranch.name : 'All Branches';
  const lines: string[] = [];

  lines.push(['Xamate Money Exchange Analytics Report', payload.exchange.name].map(csvCell).join(','));
  lines.push(['Scope', scopeLabel, 'Range', payload.rangeLabel, 'Generated', new Date().toISOString().slice(0, 10)].map(csvCell).join(','));
  lines.push('');
  lines.push(['Summary KPI', 'Count'].join(','));
  lines.push(['Today Rate Views', payload.todayTotals.rateViews].join(','));
  lines.push(['Today WhatsApp Clicks', payload.todayTotals.whatsappClicks].join(','));
  lines.push(['Today Location Clicks', payload.todayTotals.locationClicks].join(','));
  lines.push(['Period Total Rate Views', payload.totals.rateViews].join(','));
  lines.push(['Period Total WhatsApp Clicks', payload.totals.whatsappClicks].join(','));
  lines.push(['Period Total Location Clicks', payload.totals.locationClicks].join(','));
  lines.push(['Engagement Rate (%)', payload.totals.engagementRate.toFixed(1)].join(','));
  lines.push('');

  if (payload.branchRows.length > 0) {
    lines.push(['Branch Performance Breakdown'].join(','));
    lines.push(['Branch Name', 'Type', 'Rate Views', 'WhatsApp Clicks', 'Location Clicks', 'Engagement Rate (%)'].join(','));
    for (const row of payload.branchRows) {
      lines.push(
        [
          row.branchName,
          row.type,
          row.rateViews,
          row.whatsappClicks,
          row.locationClicks,
          row.engagementRate.toFixed(1),
        ]
          .map(csvCell)
          .join(',')
      );
    }
    lines.push('');
  }

  lines.push(['Daily Visitor Traffic'].join(','));
  lines.push(['Date', 'Rate Views', 'WhatsApp Clicks', 'Location Clicks', 'Total Actions', 'Engagement Rate (%)'].join(','));
  for (const pt of payload.dailySeries) {
    const actions = pt.whatsappClicks + pt.locationClicks;
    const conv = pt.rateViews > 0 ? (actions / pt.rateViews) * 100 : 0;
    lines.push(
      [pt.date, pt.rateViews, pt.whatsappClicks, pt.locationClicks, actions, conv.toFixed(1)]
        .map(csvCell)
        .join(',')
    );
  }

  const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
  const scopeSlug = safeFilenameSlug(scopeLabel);
  const exSlug = safeFilenameSlug(payload.exchange.name);
  const today = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `xamate-analytics-${exSlug}-${scopeSlug}-${today}.csv`);
};

/**
 * Generates a branded A4 PDF 1.4 visitor analytics report with embedded vector charts,
 * KPI summary boxes, branch comparison table, and daily breakdown table.
 */
export const buildExchangeAnalyticsPdfBlob = (payload: ExchangeAnalyticsReportPayload): Blob => {
  const { exchange, selectedBranch, rangeLabel, totals, todayTotals, dailySeries, branchRows } = payload;
  const scopeLabel = selectedBranch ? `${selectedBranch.name} (${selectedBranch.type})` : 'All Branches';
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 32;
  const contentWidth = pageWidth - margin * 2;
  const pageStreams: string[] = [];

  const drawHeader = (pageIndex: number): { stream: string; y: number } => {
    let s = '';
    s += drawRect(0, pageHeight - 90, pageWidth, 90, '0.055 0.145 0.400');
    s += drawRect(0, pageHeight - 94, pageWidth, 4, '0.106 0.247 0.627');
    s += drawRect(pageWidth - margin - 110, pageHeight - 38, 110, 20, '0.122 0.639 0.420');
    s += drawText(pageWidth - margin - 102, pageHeight - 25, 'ANALYTICS REPORT', 8, 'F2', '1 1 1');

    s += drawText(margin, pageHeight - 33, 'VISITOR VIEWS & ENGAGEMENT REPORT', 14.5, 'F2', '1 1 1');
    s += drawText(
      margin,
      pageHeight - 53,
      `${exchange.name}  |  ${scopeLabel}`,
      10.5,
      'F2',
      '0.82 0.89 0.99'
    );
    s += drawText(
      margin,
      pageHeight - 70,
      `Period: ${rangeLabel}  |  Generated: ${new Date().toISOString().slice(0, 10)}  |  Page ${pageIndex}`,
      8.2,
      'F1',
      '0.70 0.79 0.93'
    );
    return { stream: s, y: pageHeight - 112 };
  };

  const drawFooter = (s: string): string => {
    let out = s;
    out += drawRect(margin, 38, contentWidth, 0.7, '0.82 0.86 0.92');
    out += drawText(
      margin,
      25,
      `Xamate Money Exchange Analytics  |  ${exchange.name} - ${scopeLabel}  |  ${rangeLabel}`,
      7.4,
      'F1',
      '0.45 0.52 0.62'
    );
    return out;
  };

  let pageNumber = 1;
  let { stream, y } = drawHeader(pageNumber);

  // KPI Summary Cards (4 columns)
  const kpiGap = 10;
  const kpiW = (contentWidth - kpiGap * 3) / 4;
  const kpiH = 56;
  const kpis = [
    { label: 'RATE VIEWS', value: String(totals.rateViews), sub: `Today: ${todayTotals.rateViews}`, rgb: '0.055 0.145 0.400' },
    { label: 'WHATSAPP CLICKS', value: String(totals.whatsappClicks), sub: `Today: ${todayTotals.whatsappClicks}`, rgb: '0.122 0.639 0.420' },
    { label: 'LOCATION CLICKS', value: String(totals.locationClicks), sub: `Today: ${todayTotals.locationClicks}`, rgb: '0.106 0.247 0.627' },
    { label: 'ENGAGEMENT RATE', value: `${totals.engagementRate.toFixed(1)}%`, sub: 'Clicks / Views', rgb: '0.32 0.24 0.72' },
  ];

  kpis.forEach((k, idx) => {
    const x = margin + idx * (kpiW + kpiGap);
    stream += drawRect(x, y - kpiH, kpiW, kpiH, '0.968 0.978 0.996', '0.82 0.86 0.92');
    stream += drawRect(x, y - 3, kpiW, 3, k.rgb);
    stream += drawText(x + 9, y - 16, k.label, 6.8, 'F2', '0.38 0.45 0.56');
    stream += drawText(x + 9, y - 35, k.value, 16, 'F2', k.rgb);
    stream += drawText(x + 9, y - 48, k.sub, 7.2, 'F1', '0.42 0.48 0.58');
  });
  y -= kpiH + 18;

  // Embedded Vector Bar Chart (Recent Daily Activity)
  const chartSeries = dailySeries.slice(-14);
  const chartH = 128;
  stream += drawText(margin, y, 'DAILY ACTIVITY CHART (Views / WhatsApp / Location)', 8.5, 'F2', '0.055 0.145 0.400');
  y -= 10;
  stream += drawRect(margin, y - chartH, contentWidth, chartH, '0.985 0.990 0.998', '0.84 0.88 0.94');

  // Legend
  const lx = margin + contentWidth - 205;
  stream += drawRect(lx, y - 14, 7, 7, '0.055 0.145 0.400');
  stream += drawText(lx + 10, y - 13, 'Views', 6.8, 'F2', '0.25 0.32 0.42');
  stream += drawRect(lx + 52, y - 14, 7, 7, '0.122 0.639 0.420');
  stream += drawText(lx + 62, y - 13, 'WhatsApp', 6.8, 'F2', '0.25 0.32 0.42');
  stream += drawRect(lx + 120, y - 14, 7, 7, '0.106 0.247 0.627');
  stream += drawText(lx + 130, y - 13, 'Location', 6.8, 'F2', '0.25 0.32 0.42');

  const plotLeft = margin + 30;
  const plotRight = margin + contentWidth - 12;
  const plotTop = y - 24;
  const plotBottom = y - chartH + 22;
  const plotW = plotRight - plotLeft;
  const plotH = plotTop - plotBottom;

  const maxVal = Math.max(
    1,
    ...chartSeries.map(d => Math.max(d.rateViews, d.whatsappClicks, d.locationClicks))
  );

  // Horizontal grid lines
  for (let g = 0; g <= 3; g++) {
    const gy = plotBottom + (plotH * g) / 3;
    stream += drawRect(plotLeft, gy, plotW, 0.4, '0.85 0.88 0.93');
    const tick = Math.round((maxVal * g) / 3);
    stream += drawText(margin + 6, gy - 2, String(tick), 6.2, 'F1', '0.45 0.52 0.62');
  }

  if (chartSeries.length === 0) {
    stream += drawText(plotLeft + 100, plotBottom + plotH / 2, 'No visitor events recorded for this period yet.', 8.5, 'F1', '0.45 0.52 0.62');
  } else {
    const slotW = plotW / chartSeries.length;
    const barW = Math.min(10, Math.max(2.5, (slotW - 6) / 3));
    chartSeries.forEach((pt, i) => {
      const baseX = plotLeft + i * slotW + (slotW - barW * 3 - 2) / 2;
      const vh = (pt.rateViews / maxVal) * plotH;
      const wh = (pt.whatsappClicks / maxVal) * plotH;
      const lh = (pt.locationClicks / maxVal) * plotH;
      if (vh > 0) stream += drawRect(baseX, plotBottom, barW, vh, '0.055 0.145 0.400');
      if (wh > 0) stream += drawRect(baseX + barW + 1, plotBottom, barW, wh, '0.122 0.639 0.420');
      if (lh > 0) stream += drawRect(baseX + (barW + 1) * 2, plotBottom, barW, lh, '0.106 0.247 0.627');

      const shortDate = pt.date.length >= 10 ? pt.date.slice(5) : pt.date;
      if (chartSeries.length <= 10 || i % 2 === 0 || i === chartSeries.length - 1) {
        stream += drawText(baseX - 2, plotBottom - 11, shortDate, 5.8, 'F1', '0.40 0.46 0.56');
      }
    });
  }

  y -= chartH + 20;

  // Branch Breakdown Table (when viewing All Branches or multiple rows)
  if (!selectedBranch && branchRows.length > 0) {
    stream += drawText(margin, y, 'BRANCH-WISE PERFORMANCE BREAKDOWN', 8.5, 'F2', '0.055 0.145 0.400');
    y -= 8;
    const bCols = [
      { label: 'Branch Name', w: 185 },
      { label: 'Type', w: 72 },
      { label: 'Rate Views', w: 68 },
      { label: 'WhatsApp', w: 68 },
      { label: 'Location', w: 68 },
      { label: 'Eng. %', w: 70.28 },
    ];
    stream += drawRect(margin, y - 20, contentWidth, 20, '0.055 0.145 0.400');
    let bx = margin;
    bCols.forEach(c => {
      stream += drawText(bx + 5, y - 13, c.label, 7.2, 'F2', '1 1 1');
      bx += c.w;
    });
    y -= 20;

    branchRows.forEach((row, idx) => {
      const rowH = 18;
      if (y - rowH < 56) {
        pageStreams.push(drawFooter(stream));
        pageNumber += 1;
        const next = drawHeader(pageNumber);
        stream = next.stream;
        y = next.y;
      }
      const bg = idx % 2 === 0 ? '1 1 1' : '0.968 0.978 0.995';
      stream += drawRect(margin, y - rowH, contentWidth, rowH, bg, '0.88 0.91 0.95');
      const bName = row.branchName.length > 34 ? `${row.branchName.slice(0, 32)}..` : row.branchName;
      const vals = [
        bName,
        row.type,
        String(row.rateViews),
        String(row.whatsappClicks),
        String(row.locationClicks),
        `${row.engagementRate.toFixed(1)}%`,
      ];
      let cx = margin;
      bCols.forEach((c, ci) => {
        stream += drawText(cx + 5, y - 12, vals[ci], 7.2, ci === 0 ? 'F2' : 'F1', '0.10 0.15 0.25');
        cx += c.w;
      });
      y -= rowH;
    });
    y -= 18;
  }

  // Daily Traffic Table
  if (y < 120) {
    pageStreams.push(drawFooter(stream));
    pageNumber += 1;
    const next = drawHeader(pageNumber);
    stream = next.stream;
    y = next.y;
  }

  stream += drawText(margin, y, 'DAILY VISITOR LOG', 8.5, 'F2', '0.055 0.145 0.400');
  y -= 8;

  const dCols = [
    { label: 'Date', w: 100 },
    { label: 'Rate Views', w: 92 },
    { label: 'WhatsApp Clicks', w: 96 },
    { label: 'Location Clicks', w: 96 },
    { label: 'Total Actions', w: 77 },
    { label: 'Eng. %', w: 70.28 },
  ];

  const drawDailyHeader = () => {
    stream += drawRect(margin, y - 20, contentWidth, 20, '0.055 0.145 0.400');
    let dx = margin;
    dCols.forEach(c => {
      stream += drawText(dx + 5, y - 13, c.label, 7.2, 'F2', '1 1 1');
      dx += c.w;
    });
    y -= 20;
  };

  drawDailyHeader();

  const descending = [...dailySeries].reverse();
  if (descending.length === 0) {
    stream += drawRect(margin, y - 28, contentWidth, 28, '0.98 0.99 1', '0.86 0.89 0.94');
    stream += drawText(margin + 10, y - 18, 'No visitor activity recorded for this range.', 8, 'F1', '0.42 0.48 0.58');
    y -= 32;
  } else {
    descending.forEach((pt, idx) => {
      const rowH = 17.5;
      if (y - rowH < 56) {
        pageStreams.push(drawFooter(stream));
        pageNumber += 1;
        const next = drawHeader(pageNumber);
        stream = next.stream;
        y = next.y;
        drawDailyHeader();
      }
      const actions = pt.whatsappClicks + pt.locationClicks;
      const conv = pt.rateViews > 0 ? (actions / pt.rateViews) * 100 : 0;
      const bg = idx % 2 === 0 ? '1 1 1' : '0.968 0.978 0.995';
      stream += drawRect(margin, y - rowH, contentWidth, rowH, bg, '0.88 0.91 0.95');
      const vals = [
        pt.date,
        String(pt.rateViews),
        String(pt.whatsappClicks),
        String(pt.locationClicks),
        String(actions),
        `${conv.toFixed(1)}%`,
      ];
      let cx = margin;
      dCols.forEach((c, ci) => {
        stream += drawText(cx + 5, y - 12, vals[ci], 7.1, ci === 0 ? 'F2' : 'F1', '0.10 0.15 0.25');
        cx += c.w;
      });
      y -= rowH;
    });
  }

  pageStreams.push(drawFooter(stream));

  // Assemble PDF 1.4
  const objects: string[] = [];
  const addObj = (content: string): number => {
    objects.push(content);
    return objects.length;
  };
  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  const pagesObjPlaceholder = addObj('');
  const pageIds: number[] = [];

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

export const downloadExchangeAnalyticsPdf = (payload: ExchangeAnalyticsReportPayload): void => {
  const blob = buildExchangeAnalyticsPdfBlob(payload);
  const scopeLabel = payload.selectedBranch ? payload.selectedBranch.name : 'all-branches';
  const exSlug = safeFilenameSlug(payload.exchange.name);
  const scopeSlug = safeFilenameSlug(scopeLabel);
  const today = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `xamate-analytics-${exSlug}-${scopeSlug}-${today}.pdf`);
};
