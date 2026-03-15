export type PeakReading = {
  timestamp: Date;
  demandKw: number;
};

export type PeakWarning = {
  level: 90 | 95 | 100;
  triggered: boolean;
  message: string;
};

export function normalizeDemandKw(
  value: number,
  unit: "KW" | "KWH_INTERVAL",
  intervalMinutes: number,
) {
  if (unit === "KW") {
    return value;
  }

  return value * (60 / intervalMinutes);
}

export function calculateMonthlyPeak(readings: PeakReading[]) {
  const peak = readings.reduce<PeakReading | null>((currentPeak, reading) => {
    if (!currentPeak || reading.demandKw > currentPeak.demandKw) {
      return reading;
    }

    return currentPeak;
  }, null);

  return peak;
}

export function getTopPeakEvents(readings: PeakReading[], take = 5) {
  return [...readings]
    .sort((a, b) => b.demandKw - a.demandKw)
    .slice(0, take);
}

export function getPeakWarnings(
  readings: PeakReading[],
  thresholds: Array<90 | 95 | 100> = [90, 95, 100],
): PeakWarning[] {
  const peak = calculateMonthlyPeak(readings);
  const latest = readings.at(-1);

  if (!peak || !latest) {
    return thresholds.map((level) => ({
      level,
      triggered: false,
      message: "Upload interval data to start peak tracking.",
    }));
  }

  const percentOfPeak = (latest.demandKw / peak.demandKw) * 100;

  return thresholds.map((level) => ({
    level,
    triggered: percentOfPeak >= level,
    message:
      level === 100
        ? `Latest interval reached or exceeded the current monthly peak of ${peak.demandKw.toFixed(1)} kW.`
        : `Latest interval is at ${percentOfPeak.toFixed(0)}% of the current monthly peak.`,
  }));
}

export function generatePeakRecommendations(readings: PeakReading[]) {
  const topEvents = getTopPeakEvents(readings, 3);

  if (!topEvents.length) {
    return ["Upload interval data to unlock recommendations."];
  }

  const morningEvent = topEvents.find((event) => event.timestamp.getHours() < 10);
  const afternoonEvent = topEvents.find(
    (event) => event.timestamp.getHours() >= 12 && event.timestamp.getHours() <= 18,
  );
  const eveningEvent = topEvents.find((event) => event.timestamp.getHours() >= 18);

  const recommendations = [];

  if (morningEvent) {
    recommendations.push("Consider staggering HVAC startup between 8:00 and 8:30 AM.");
  }

  if (afternoonEvent) {
    recommendations.push("Avoid running multiple large loads during your afternoon peak window.");
  }

  if (eveningEvent) {
    recommendations.push("Delay EV charging until after your evening demand ramp settles.");
  }

  return recommendations.length
    ? recommendations
    : ["Review your top peak events and separate large equipment start times where possible."];
}
