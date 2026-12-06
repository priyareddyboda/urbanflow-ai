import React, { useState } from 'react';
import Papa from 'papaparse';
import { TrafficRecord } from '../types';
import { validateTrafficDataset, DataValidationResult } from '../utils/trafficAnalytics';
import {
  processTrafficImageDataset,
  createSample24HourDatasetZip,
  ProcessingStepProgress,
} from '../utils/imageDatasetProcessor';
import {
  Upload,
  FileArchive,
  Image as ImageIcon,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  FileText,
  Download,
  Sparkles,
  Layers,
  Clock,
  Compass,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

interface DataUploadProps {
  onDataLoaded: (records: TrafficRecord[], csvText: string) => void;
  onResetDemo: () => void;
  currentRecordCount: number;
}

export const DataUpload: React.FC<DataUploadProps> = ({
  onDataLoaded,
  onResetDemo,
  currentRecordCount,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingProgress, setProcessingProgress] = useState<ProcessingStepProgress | null>(null);
  const [validationResult, setValidationResult] = useState<DataValidationResult | null>(null);
  const [previewData, setPreviewData] = useState<TrafficRecord[]>([]);
  const [datasetStats, setDatasetStats] = useState<{
    imageCount: number;
    metadataCount: number;
    recordCount: number;
  } | null>(null);
  const [isDownloadingSample, setIsDownloadingSample] = useState(false);

  const handleProcessImageDatasetFile = async (file: File) => {
    setIsProcessing(true);
    setUploadStatus(null);
    setValidationResult(null);

    try {
      if (file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
        // Fallback for CSV files
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          processLegacyCSV(text);
          setIsProcessing(false);
        };
        reader.readAsText(file);
        return;
      }

      // Process 24-Hour Image Dataset ZIP
      const result = await processTrafficImageDataset(file, (progress) => {
        setProcessingProgress(progress);
      });

      const val = validateTrafficDataset(result.records);
      setValidationResult(val);
      setPreviewData(result.records.slice(0, 12));
      setDatasetStats({
        imageCount: result.imageCount,
        metadataCount: result.metadataCount,
        recordCount: result.records.length,
      });

      onDataLoaded(result.records, result.csvOutput);
      setUploadStatus(
        `Successfully processed 24-Hour Image Dataset! ${result.records.length} time-series traffic records generated across intersections & directions.`
      );
    } catch (err: any) {
      console.error('Error processing image dataset:', err);
      setUploadStatus(`Dataset Processing Error: ${err?.message || 'Failed to extract and process images'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const processLegacyCSV = (csvText: string) => {
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        const rawData = results.data as any[];
        const val = validateTrafficDataset(rawData);
        setValidationResult(val);

        if (val.isValid) {
          const parsedRecords: TrafficRecord[] = rawData.map((r: any) => ({
            timestamp: String(r.timestamp || '08:00'),
            intersection_id: String(r.intersection_id || 'HYD-INT-01'),
            intersection_name: r.intersection_name || String(r.intersection_id || 'Intersection'),
            approach: String(r.approach || 'North'),
            road_name: r.road_name || `${r.approach} Road`,
            vehicles_per_minute: Math.max(0, Number(r.vehicles_per_minute || 0)),
            lanes: Math.max(1, Number(r.lanes || 2)),
            speed_limit: Number(r.speed_limit || 50),
            left_turn_ratio: Number(r.left_turn_ratio || 0.2),
            straight_ratio: Number(r.straight_ratio || 0.6),
            right_turn_ratio: Number(r.right_turn_ratio || 0.2),
            incident: String(r.incident || 'None'),
          }));

          setPreviewData(parsedRecords.slice(0, 10));
          onDataLoaded(parsedRecords, csvText);
          setUploadStatus('Data successfully loaded and validated!');
        } else {
          setUploadStatus('Validation failed. Please review errors below.');
        }
      },
      error: (err) => {
        setUploadStatus(`Error parsing data: ${err.message}`);
      },
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleProcessImageDatasetFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleProcessImageDatasetFile(file);
    }
  };

  const handleDownloadSampleZip = async () => {
    setIsDownloadingSample(true);
    try {
      const blob = await createSample24HourDatasetZip();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'traffic_24h_dataset.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to generate sample zip:', err);
    } finally {
      setIsDownloadingSample(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered 24-Hour Image Dataset Ingestion</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            24-Hour Traffic Image Dataset Processing & Analytics
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            Upload a 24-hour traffic image dataset (ZIP archive containing multi-temporal road camera images and metadata). Our AI vehicle detection pipeline automatically detects vehicles (cars, motorcycles, buses, trucks), extracts flow densities, builds time-series traffic metrics, and feeds all existing analytics and signal timing recommendations.
          </p>
        </div>
      </div>

      {/* Dataset Structure Guide Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20">
            <Clock className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-white">24-Hour Temporal Coverage</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Images captured across morning peak, afternoon off-peak, and evening rush hours.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
            <Compass className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-white">4-Directional & Multi-Junction</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Includes North, South, East, and West approaches across key urban intersections.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
            <Layers className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-white">Zero Manual Counting</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              AI automatically extracts densities, flow rates, and feeds Webster signal algorithms.
            </p>
          </div>
        </div>
      </div>

      {/* Upload Dropzone & Demo Action */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Box */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Upload className="w-4 h-4 text-cyan-400" />
              Upload 24-Hour Traffic Image Dataset (.zip)
            </h3>
            <span className="text-xs text-slate-400">Supported: .zip (images + metadata.csv), .csv</span>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
              dragActive
                ? 'border-indigo-500 bg-indigo-500/15 scale-[1.01]'
                : 'border-slate-700 bg-slate-950/50 hover:border-slate-600'
            }`}
          >
            <input
              type="file"
              accept=".zip,.csv,.tar,.gz"
              onChange={handleFileUpload}
              className="hidden"
              id="dataset-zip-input"
              disabled={isProcessing}
            />
            <label htmlFor="dataset-zip-input" className="cursor-pointer space-y-3 block">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center mx-auto shadow-inner">
                {isProcessing ? (
                  <RefreshCw className="w-7 h-7 animate-spin text-cyan-400" />
                ) : (
                  <FileArchive className="w-7 h-7" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-200">
                  {isProcessing ? (
                    <span className="text-cyan-300">Processing Dataset in Background...</span>
                  ) : (
                    <>
                      Drag & Drop 24-Hour Dataset (.zip) here, or{' '}
                      <span className="text-indigo-400 underline">Browse</span>
                    </>
                  )}
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  Dataset should contain images folder + metadata.csv (timestamp, intersection, direction, filename)
                </p>
              </div>
            </label>
          </div>

          {/* Processing Progress Bar */}
          {isProcessing && processingProgress && (
            <div className="p-4 rounded-xl bg-slate-950 border border-indigo-500/30 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-cyan-300 flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  {processingProgress.message}
                </span>
                <span className="text-indigo-400 font-mono">{processingProgress.progressPct}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 h-full transition-all duration-300"
                  style={{ width: `${processingProgress.progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Pipeline: Upload → Extract → AI Detect → Density Metrics → Time Series</span>
              </div>
            </div>
          )}

          {uploadStatus && (
            <div
              className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 ${
                validationResult?.isValid
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
              }`}
            >
              {validationResult?.isValid ? (
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span className="leading-relaxed">{uploadStatus}</span>
            </div>
          )}
        </div>

        {/* Action Panel: Sample Dataset & Demo */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
              <FileText className="w-4 h-4" />
              <span>Dataset Tools & Presets</span>
            </div>
            <h3 className="text-base font-bold text-white">24-Hour Synthetic Benchmark</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generate or load multi-intersection 24-hour traffic image datasets representing Hyderabad IT Corridor (Cyber Towers, Gachibowli, Jubilee Hills).
            </p>

            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-300">
                <span>Active Records:</span>
                <strong className="text-white font-mono">{currentRecordCount}</strong>
              </div>
              {datasetStats && (
                <div className="flex justify-between text-slate-300">
                  <span>Extracted Images:</span>
                  <strong className="text-cyan-400 font-mono">{datasetStats.imageCount}</strong>
                </div>
              )}
              <div className="flex justify-between text-slate-300">
                <span>Target City:</span>
                <strong className="text-cyan-400">Hyderabad Metropolitan</strong>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              onClick={handleDownloadSampleZip}
              disabled={isDownloadingSample}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 shadow"
            >
              {isDownloadingSample ? (
                <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
              ) : (
                <Download className="w-4 h-4 text-cyan-400" />
              )}
              <span>Download Sample 24h Dataset (.zip)</span>
            </button>

            <button
              onClick={onResetDemo}
              className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/30 active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload 24-Hour Benchmark Dataset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Validation Feedback */}
      {validationResult && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">Dataset Validation & Schema Check</h3>
            <span className="text-xs text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Webster Signal Optimization
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {validationResult.errors.length > 0 && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 space-y-1">
                <span className="text-xs font-bold text-rose-400 uppercase">
                  Errors Found ({validationResult.errors.length})
                </span>
                <ul className="text-xs text-rose-300 list-disc list-inside space-y-0.5">
                  {validationResult.errors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {validationResult.warnings.length > 0 && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase">
                  Warnings ({validationResult.warnings.length})
                </span>
                <ul className="text-xs text-amber-300 list-disc list-inside space-y-0.5">
                  {validationResult.warnings.map((warn, idx) => (
                    <li key={idx}>{warn}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Raw Generated Data Preview */}
      {previewData.length > 0 && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">
              Generated 24-Hour Time-Series Traffic Data (First 12 Observations)
            </h3>
            <span className="text-xs text-slate-400">Total Records in Active Analytics: {currentRecordCount}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/70 text-slate-400 uppercase font-semibold text-[11px] border-b border-slate-800">
                <tr>
                  <th className="px-3 py-2.5">Timestamp</th>
                  <th className="px-3 py-2.5">Intersection</th>
                  <th className="px-3 py-2.5">Direction</th>
                  <th className="px-3 py-2.5">Road Name</th>
                  <th className="px-3 py-2.5">Flow (Veh/Min)</th>
                  <th className="px-3 py-2.5">Lanes</th>
                  <th className="px-3 py-2.5">Speed</th>
                  <th className="px-3 py-2.5">Turning (L/S/R)</th>
                  <th className="px-3 py-2.5">Condition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {previewData.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40">
                    <td className="px-3 py-2 text-cyan-400 font-semibold">{r.timestamp}</td>
                    <td className="px-3 py-2 font-sans font-medium text-white">{r.intersection_name || r.intersection_id}</td>
                    <td className="px-3 py-2">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                        {r.approach}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-sans text-slate-300">{r.road_name}</td>
                    <td className="px-3 py-2 font-bold text-white">{r.vehicles_per_minute}</td>
                    <td className="px-3 py-2">{r.lanes}</td>
                    <td className="px-3 py-2">{r.speed_limit} km/h</td>
                    <td className="px-3 py-2 text-slate-400">
                      {r.left_turn_ratio} / {r.straight_ratio} / {r.right_turn_ratio}
                    </td>
                    <td className="px-3 py-2 font-sans">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          r.incident !== 'None'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {r.incident}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
