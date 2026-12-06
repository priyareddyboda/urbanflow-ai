import { SignalRecommendation, SimResult, SimTimePoint, TrafficRecord } from '../types';
import { SATURATION_FLOW_PER_LANE_VPM } from './trafficAnalytics';

export function runQueueSimulation(
  records: TrafficRecord[],
  recommendation: SignalRecommendation
): SimResult {
  const intersectionId = recommendation.intersection_id;
  const filtered = records.filter((r) => r.intersection_id === intersectionId);

  // Group records by timestamp
  const timeMap: Record<string, TrafficRecord[]> = {};
  filtered.forEach((r) => {
    if (!timeMap[r.timestamp]) timeMap[r.timestamp] = [];
    timeMap[r.timestamp].push(r);
  });

  const timestamps = Object.keys(timeMap).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
  );

  let beforeTotalDelaySum = 0;
  let afterTotalDelaySum = 0;
  let beforeMaxQueue = 0;
  let afterMaxQueue = 0;
  let beforeTotalThroughput = 0;
  let afterTotalThroughput = 0;

  let beforeAccQueue = 0;
  let afterAccQueue = 0;

  const currentTiming = recommendation.current_timing;
  const recTiming = recommendation.recommended_timing;

  const timeSeries: SimTimePoint[] = [];

  // Cumulative delay tracking over time window
  let beforeCumDelay = 0;
  let afterCumDelay = 0;

  timestamps.forEach((time) => {
    const approachesData = timeMap[time];
    let totalDemandVpm = 0;
    let beforeCapacityVpm = 0;
    let afterCapacityVpm = 0;

    approachesData.forEach((app) => {
      totalDemandVpm += app.vehicles_per_minute;
      const lanes = app.lanes || 2;
      const maxSatFlow = lanes * SATURATION_FLOW_PER_LANE_VPM;

      // Effective green ratio under current vs recommended
      const appKey = `${app.approach.toLowerCase()}_green` as keyof typeof currentTiming;
      const beforeGreen = (currentTiming[appKey] as number) || 26;
      const afterGreen = (recTiming[appKey] as number) || 32;

      const beforeGreenRatio = beforeGreen / currentTiming.total_cycle_sec;
      const afterGreenRatio = afterGreen / recTiming.total_cycle_sec;

      beforeCapacityVpm += maxSatFlow * beforeGreenRatio;
      afterCapacityVpm += maxSatFlow * afterGreenRatio;
    });

    // Queue buildup dynamics (oversaturation accumulation)
    const beforeNetArrival = Math.max(0, totalDemandVpm - beforeCapacityVpm);
    const afterNetArrival = Math.max(0, totalDemandVpm - afterCapacityVpm);

    beforeAccQueue = Math.max(0, beforeAccQueue + beforeNetArrival * 0.85);
    afterAccQueue = Math.max(0, afterAccQueue + afterNetArrival * 0.45);

    beforeMaxQueue = Math.max(beforeMaxQueue, Math.round(beforeAccQueue));
    afterMaxQueue = Math.max(afterMaxQueue, Math.round(afterAccQueue));

    // Webster 2-term delay formula estimation
    const beforeVc = Math.min(1.35, totalDemandVpm / Math.max(1, beforeCapacityVpm));
    const afterVc = Math.min(1.15, totalDemandVpm / Math.max(1, afterCapacityVpm));

    // Incremental delay addition per minute interval (sec)
    const beforeStepDelay = 18 + Math.pow(beforeVc, 2.4) * 35 + beforeAccQueue * 1.8;
    const afterStepDelay = 14 + Math.pow(afterVc, 1.8) * 20 + afterAccQueue * 0.9;

    beforeCumDelay += beforeStepDelay;
    afterCumDelay += afterStepDelay;

    // Throughput (veh/min served)
    const beforeThroughput = Math.round(Math.min(totalDemandVpm, beforeCapacityVpm + Math.min(10, beforeAccQueue * 0.2)));
    const afterThroughput = Math.round(Math.min(totalDemandVpm, afterCapacityVpm + Math.min(15, afterAccQueue * 0.25)));

    beforeTotalDelaySum += Math.round(beforeStepDelay);
    afterTotalDelaySum += Math.round(afterStepDelay);
    beforeTotalThroughput += beforeThroughput;
    afterTotalThroughput += afterThroughput;

    timeSeries.push({
      time,
      before_delay_sec: Math.round(beforeCumDelay),
      after_delay_sec: Math.round(afterCumDelay),
      before_queue_veh: Math.round(beforeAccQueue),
      after_queue_veh: Math.round(afterAccQueue),
      before_throughput_vpm: beforeThroughput,
      after_throughput_vpm: afterThroughput,
    });
  });

  const numPoints = Math.max(1, timestamps.length);
  const beforeAvgDelaySec = Math.round(beforeTotalDelaySum / numPoints);
  const afterAvgDelaySec = Math.round(afterTotalDelaySum / numPoints);

  const delayChangePct = Number((((afterAvgDelaySec - beforeAvgDelaySec) / Math.max(1, beforeAvgDelaySec)) * 100).toFixed(1));
  const queueChangePct = Number((((afterMaxQueue - beforeMaxQueue) / Math.max(1, beforeMaxQueue)) * 100).toFixed(1));

  const beforeAvgThroughput = Math.round(beforeTotalThroughput / numPoints);
  const afterAvgThroughput = Math.round(afterTotalThroughput / numPoints);
  const throughputChangePct = Number((((afterAvgThroughput - beforeAvgThroughput) / Math.max(1, beforeAvgThroughput)) * 100).toFixed(1));

  return {
    intersection_id: intersectionId,
    intersection_name: recommendation.intersection_name,
    before_avg_delay_sec: beforeAvgDelaySec,
    after_avg_delay_sec: afterAvgDelaySec,
    delay_change_pct: delayChangePct,
    before_max_queue_veh: beforeMaxQueue,
    after_max_queue_veh: afterMaxQueue,
    queue_change_pct: queueChangePct,
    before_throughput_vpm: beforeAvgThroughput,
    after_throughput_vpm: afterAvgThroughput,
    throughput_change_pct: throughputChangePct,
    timeSeries,
  };
}
