import React, { useState, useMemo, useEffect } from 'react';
import { TrafficRecord, AIExplanationResponse, ImageAnalysisResponse } from './types';
import { INITIAL_DEMO_RECORDS, generateHyderabadDemoData } from './data/demoDataset';
import { detectBottlenecks, analyzePeakPeriods } from './utils/trafficAnalytics';
import { generateSignalRecommendations } from './utils/signalOptimizer';
import { runQueueSimulation } from './utils/trafficSimulator';
import { fetchAIExplanation } from './utils/aiExplainer';

import { Navbar } from './components/Navbar';
import { Sidebar, TabType } from './components/Sidebar';
import { ImageTrafficAnalyzer } from './components/ImageTrafficAnalyzer';
import { OverviewDashboard } from './components/OverviewDashboard';
import { DataUpload } from './components/DataUpload';
import { TrafficAnalysis } from './components/TrafficAnalysis';
import { BottlenecksView } from './components/BottlenecksView';
import { SignalOptimizationView } from './components/SignalOptimizationView';
import { SimulationView } from './components/SimulationView';
import { MapView } from './components/MapView';
import { AIInsightsView } from './components/AIInsightsView';
import { ReportsView } from './components/ReportsView';
import { AssumptionsView } from './components/AssumptionsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('image-analysis');
  const [records, setRecords] = useState<TrafficRecord[]>(INITIAL_DEMO_RECORDS);
  const [aiResponse, setAiResponse] = useState<AIExplanationResponse | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState<boolean>(false);

  // Analyze peak periods
  const peaks = useMemo(() => {
    return analyzePeakPeriods(records);
  }, [records]);

  // Compute detected bottlenecks
  const bottleneckData = useMemo(() => {
    return detectBottlenecks(records);
  }, [records]);

  // Compute Webster optimization signal recommendations
  const recommendations = useMemo(() => {
    return generateSignalRecommendations(records);
  }, [records]);

  // Run microsimulation for Before vs After delay analysis
  const simResults = useMemo(() => {
    return recommendations.map((rec) => runQueueSimulation(records, rec));
  }, [records, recommendations]);

  const intersectionCount = useMemo(() => {
    return new Set(records.map((r) => r.intersection_id)).size;
  }, [records]);

  // Handler to fetch AI Insights
  const handleGenerateAI = async () => {
    setIsLoadingAI(true);
    try {
      const res = await fetchAIExplanation(recommendations, simResults);
      setAiResponse(res);
    } catch (err) {
      console.error('Failed to fetch AI insights', err);
    } finally {
      setIsLoadingAI(false);
    }
  };

  // Initial load of AI explanation
  useEffect(() => {
    handleGenerateAI();
  }, [recommendations, simResults]);

  const handleDataLoaded = (newRecords: TrafficRecord[]) => {
    setRecords(newRecords);
  };

  const handleResetDemo = () => {
    setRecords(generateHyderabadDemoData());
  };

  const handleImageAnalysisComplete = (imgResults: ImageAnalysisResponse) => {
    // Optionally update current active junction records based on detected image timings
    const baseDemandMap: Record<string, number> = {
      North: Math.round((imgResults.north.greenTime / 60) * 110),
      South: Math.round((imgResults.south.greenTime / 60) * 110),
      East: Math.round((imgResults.east.greenTime / 60) * 110),
      West: Math.round((imgResults.west.greenTime / 60) * 110),
    };

    setRecords((prevRecords) => {
      return prevRecords.map((r) => {
        if (r.intersection_id === 'HYD-INT-01' && baseDemandMap[r.approach] !== undefined) {
          return {
            ...r,
            vehicles_per_minute: Math.max(10, baseDemandMap[r.approach]),
          };
        }
        return r;
      });
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased flex flex-col">
      {/* Top Navbar */}
      <Navbar
        onLoadDemo={handleResetDemo}
        recordCount={records.length}
        intersectionCount={intersectionCount}
      />

      {/* Main Container with Sidebar + Content */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          bottleneckCount={bottleneckData.bottleneckCount}
        />

        {/* Dynamic View Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          {activeTab === 'image-analysis' && (
            <ImageTrafficAnalyzer onAnalysisComplete={handleImageAnalysisComplete} />
          )}

          {activeTab === 'overview' && (
            <OverviewDashboard
              records={records}
              peaks={peaks}
              bottlenecks={bottleneckData.bottlenecks}
              bottleneckCount={bottleneckData.bottleneckCount}
              simResults={simResults}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === 'upload' && (
            <DataUpload
              onDataLoaded={handleDataLoaded}
              onResetDemo={handleResetDemo}
              currentRecordCount={records.length}
            />
          )}

          {activeTab === 'analysis' && (
            <TrafficAnalysis records={records} peaks={peaks} />
          )}

          {activeTab === 'bottlenecks' && (
            <BottlenecksView bottlenecks={bottleneckData.bottlenecks} />
          )}

          {activeTab === 'signal' && (
            <SignalOptimizationView recommendations={recommendations} records={records} />
          )}

          {activeTab === 'simulation' && (
            <SimulationView
              simResults={simResults}
              recommendations={recommendations}
            />
          )}

          {activeTab === 'map' && (
            <MapView
              bottlenecks={bottleneckData.bottlenecks}
              recommendations={recommendations}
            />
          )}

          {activeTab === 'ai' && (
            <AIInsightsView
              recommendations={recommendations}
              simResults={simResults}
              aiResponse={aiResponse}
              onRefreshAI={handleGenerateAI}
              isLoading={isLoadingAI}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              recommendations={recommendations}
              simResults={simResults}
            />
          )}

          {activeTab === 'assumptions' && <AssumptionsView />}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <p>
          UrbanFlow Signal Optimization Platform &copy; 2026. Engineered for Hyderabad Urban Development Authority.
        </p>
      </footer>
    </div>
  );
}
