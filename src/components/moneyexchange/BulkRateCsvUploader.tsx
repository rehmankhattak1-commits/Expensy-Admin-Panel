import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Trash2,
  Upload,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { MoneyExchange, MoneyExchangeBranch } from '../../types';
import { EXCHANGE_CURRENCIES } from '../../utils/exchangeRates';
import {
  ParsedCsvRateRow,
  downloadExchangeRatesCsvTemplate,
  getCurrencyDisplayMeta,
  parseExchangeRatesCsv,
} from '../../utils/exchangeCsv';
import { AddRatePostInput, useMoneyExchange } from '../../context/MoneyExchangeContext';
import { useApp } from '../../context/AppContext';

interface BulkRateCsvUploaderProps {
  exchange: MoneyExchange;
  branches: MoneyExchangeBranch[];
  onImported: () => void;
}

export const BulkRateCsvUploader: React.FC<BulkRateCsvUploaderProps> = ({
  exchange,
  branches,
  onImported,
}) => {
  const { addToast } = useApp();
  const { bulkAddRatePosts, customCurrencies } = useMoneyExchange();

  const allCurrencyCodes = useMemo(
    () => [...EXCHANGE_CURRENCIES, ...customCurrencies.map(c => c.code.toUpperCase())],
    [customCurrencies]
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileError, setFileError] = useState('');
  const [parsedRows, setParsedRows] = useState<ParsedCsvRateRow[]>([]);

  const validRows = useMemo(
    () => parsedRows.filter(r => r.errors.length === 0),
    [parsedRows]
  );
  const errorRows = useMemo(
    () => parsedRows.filter(r => r.errors.length > 0),
    [parsedRows]
  );
  const warningRowsCount = useMemo(
    () => parsedRows.filter(r => r.warnings.length > 0).length,
    [parsedRows]
  );

  const handleDownloadTemplate = () => {
    downloadExchangeRatesCsvTemplate(exchange.name, branches, customCurrencies);
    addToast('success', 'CSV template downloaded. Fill in your rates and upload it below.');
  };

  const processFile = async (file: File) => {
    setFileError('');
    setParsedRows([]);
    setFileName(file.name);

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.csv') && file.type && !file.type.includes('csv') && !file.type.includes('text')) {
      setFileError('Please select a valid .csv file.');
      return;
    }

    try {
      const text = await file.text();
      const result = parseExchangeRatesCsv(text, branches, customCurrencies);
      if (result.fileError) {
        setFileError(result.fileError);
        return;
      }
      setParsedRows(result.rows);
      const validCount = result.rows.filter(r => r.errors.length === 0).length;
      const errCount = result.rows.length - validCount;
      if (errCount > 0) {
        addToast('warning', `Parsed ${result.rows.length} row(s): ${validCount} valid, ${errCount} need fixing.`);
      } else {
        addToast('success', `Ready to import ${validCount} valid rate row(s).`);
      }
    } catch {
      setFileError('Could not read the uploaded CSV file. Please try again.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleClear = () => {
    setFileName('');
    setFileError('');
    setParsedRows([]);
  };

  const handleImport = () => {
    if (validRows.length === 0) {
      addToast('error', 'No valid rows to import. Please fix the errors in your CSV and re-upload.');
      return;
    }

    const inputs: AddRatePostInput[] = validRows.map(r => ({
      exchangeId: exchange.id,
      date: r.date,
      branchId: r.branchId,
      rates: r.rates,
      fee: r.fee,
      note: r.note,
      enabled: r.enabled,
    }));

    bulkAddRatePosts(inputs);
    handleClear();
    onImported();
  };

  return (
    <div className="space-y-4">
      {/* Step 1: Template Download & Format Guide */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0E2566] text-white flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm sm:text-base font-bold text-[#0E2566]">
                1. Download CSV Format Template
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Fill your daily rates in Excel or Google Sheets, save as <strong>.csv</strong>, then upload below.
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-download-rate-csv-template"
            onClick={handleDownloadTemplate}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#0E2566] hover:bg-[#1B3FA0] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4" />
            Download CSV Template
          </button>
        </div>

        {/* Column Format Pills */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0E2566]">
            <Info className="w-3.5 h-3.5 text-[#1B3FA0]" />
            Required CSV Columns (in header row)
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
            {['date', 'branch', ...allCurrencyCodes, 'fee', 'note', 'enabled'].map(col => (
              <span
                key={col}
                className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-800 font-bold"
              >
                {col}
              </span>
            ))}
          </div>
          <ul className="text-[11px] text-slate-600 space-y-1 list-disc list-inside">
            <li>
              <strong>date</strong>: <code className="font-mono text-slate-800">YYYY-MM-DD</code> (or <code className="font-mono text-slate-800">DD/MM/YYYY</code> from Excel)
            </li>
            <li>
              <strong>branch</strong>: use <code className="font-mono text-[#1B3FA0] font-bold">all</code> for All Branches, or type the exact branch name below
            </li>
            <li>
              <strong>PKR–NPR</strong>: rate per <strong>1 QAR</strong> • <strong>fee</strong>: QAR transfer fee • <strong>enabled</strong>: <code className="font-mono">true</code> / <code className="font-mono">false</code>
            </li>
          </ul>

          {branches.length > 0 && (
            <div className="pt-2 border-t border-slate-200/70">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Your Available Branch Names
              </p>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-[#0E2566] text-white text-[10px] font-mono font-bold">
                  all
                </span>
                {branches.map(b => (
                  <span
                    key={b.id}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                      b.enabled
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}
                  >
                    {b.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Step 2: Drag & Drop / Upload Zone */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs space-y-3">
        <h4 className="text-sm sm:text-base font-bold text-[#0E2566]">
          2. Upload Completed CSV File
        </h4>

        <input
          ref={fileInputRef}
          id="input-upload-rate-csv"
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          className="hidden"
        />

        <div
          onDragOver={e => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-[#1B3FA0] bg-blue-50/70'
              : 'border-slate-300 hover:border-[#1B3FA0] hover:bg-slate-50/80'
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#1B3FA0]/10 text-[#1B3FA0] flex items-center justify-center mx-auto mb-3">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-slate-900">
            {fileName ? `Selected: ${fileName}` : 'Tap to choose CSV file or drag & drop here'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Supports Excel UTF-8 CSV exports &amp; multiple branches in one file
          </p>
        </div>

        {fileError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{fileError}</span>
          </div>
        )}
      </div>

      {/* Step 3: Preview & Import */}
      {parsedRows.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h4 className="text-sm sm:text-base font-bold text-[#0E2566]">
                3. Review &amp; Confirm Import
              </h4>
              <div className="flex items-center gap-2 flex-wrap text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#1FA36B] border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {validRows.length} Valid
                </span>
                {errorRows.length > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                    <AlertCircle className="w-3.5 h-3.5" /> {errorRows.length} Error{errorRows.length === 1 ? '' : 's'} (will skip)
                  </span>
                )}
                {warningRowsCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    <AlertTriangle className="w-3.5 h-3.5" /> {warningRowsCount} Warning{warningRowsCount === 1 ? '' : 's'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleClear}
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
              <button
                type="button"
                id="btn-import-rate-csv-rows"
                disabled={validRows.length === 0}
                onClick={handleImport}
                className="px-5 py-2.5 rounded-xl bg-[#1FA36B] hover:bg-[#178a59] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Import {validRows.length} Valid Row{validRows.length === 1 ? '' : 's'}
              </button>
            </div>
          </div>

          {/* Desktop Table Preview */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2.5">Row</th>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Branch Scope</th>
                  {allCurrencyCodes.map(c => (
                    <th key={c} className="px-2.5 py-2.5 text-right">{c}</th>
                  ))}
                  <th className="px-2.5 py-2.5 text-right">Fee</th>
                  <th className="px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {parsedRows.map(row => {
                  const hasErr = row.errors.length > 0;
                  return (
                    <tr key={row.rowNumber} className={hasErr ? 'bg-rose-50/60' : 'hover:bg-slate-50/60'}>
                      <td className="px-3 py-2.5 font-mono text-slate-500">#{row.rowNumber}</td>
                      <td className="px-3 py-2.5 font-bold text-slate-800 whitespace-nowrap">{row.date}</td>
                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-slate-900">{row.branchLabel}</div>
                        {row.note && <div className="text-[10px] text-slate-500 truncate max-w-[160px]">{row.note}</div>}
                        {hasErr && (
                          <div className="text-[10px] text-rose-700 font-semibold mt-0.5">
                            {row.errors.join(' • ')}
                          </div>
                        )}
                        {!hasErr && row.warnings.length > 0 && (
                          <div className="text-[10px] text-amber-700 font-medium mt-0.5">
                            {row.warnings.join(' • ')}
                          </div>
                        )}
                      </td>
                      {allCurrencyCodes.map(c => (
                        <td key={c} className="px-2.5 py-2.5 text-right font-mono font-semibold tabular-nums text-slate-800">
                          {(row.rates[c] || 0) > 0 ? Number(row.rates[c]).toFixed(row.rates[c] < 2 ? 4 : 2) : '—'}
                        </td>
                      ))}
                      <td className="px-2.5 py-2.5 text-right font-semibold tabular-nums whitespace-nowrap">
                        {row.fee} QAR
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {hasErr ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                            Error
                          </span>
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.enabled
                                ? 'bg-[#1FA36B]/15 text-[#1FA36B]'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {row.enabled ? 'Enabled' : 'Disabled'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards Preview */}
          <div className="md:hidden divide-y divide-slate-100">
            {parsedRows.map(row => {
              const hasErr = row.errors.length > 0;
              return (
                <div key={row.rowNumber} className={`p-3.5 space-y-2 ${hasErr ? 'bg-rose-50/70' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#0E2566]">
                        Row #{row.rowNumber} • {row.date}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-700 truncate">
                        {row.branchLabel} • Fee: {row.fee} QAR
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        hasErr
                          ? 'bg-rose-100 text-rose-700'
                          : row.enabled
                            ? 'bg-[#1FA36B]/15 text-[#1FA36B]'
                            : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {hasErr ? 'Error' : row.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    {allCurrencyCodes.map(c => (
                      <div key={c} className="bg-slate-50 rounded-lg p-1.5 border border-slate-100">
                        <p className="text-[9px] font-bold text-[#1B3FA0]">
                          {getCurrencyDisplayMeta(c, customCurrencies).flag} {c}
                        </p>
                        <p className="text-xs font-black text-slate-900 tabular-nums">
                          {(row.rates[c] || 0) > 0 ? Number(row.rates[c]).toFixed(row.rates[c] < 2 ? 4 : 2) : '—'}
                        </p>
                      </div>
                    ))}
                  </div>

                  {row.note && <p className="text-[11px] text-slate-500">{row.note}</p>}
                  {hasErr && (
                    <p className="text-[11px] font-semibold text-rose-700">{row.errors.join(' • ')}</p>
                  )}
                  {!hasErr && row.warnings.length > 0 && (
                    <p className="text-[11px] font-medium text-amber-700">{row.warnings.join(' • ')}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
