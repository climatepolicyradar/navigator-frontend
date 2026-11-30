// For converting Hex to HSL for use in our calculation
// https://htmlcolors.com/hex-to-hsl
export const getMapGeoFill = (count: number, max: number, isActive: boolean) => {
  const maxLog = Math.log10(max);
  const countLog = Math.log10(count || 1);

  const ratio = countLog / maxLog;
  const fillLightness = count === 0 ? 80 : 60 - ratio * 25;

  return isActive ? "var(--color-bg-brand)" : `hsl(206, 14%, ${fillLightness}%)`;
};

export const getMapMarkerFill = (value: number, min: number, max: number, isActive: boolean) => {
  if (isActive) {
    return "var(--color-bg-brand)";
  }
  const offset = ((value - min) / (max - min)) * 100;
  return `hsl(200, 50%, ${100 - offset}%)`;
};

export const getMapMarkerStroke = (isActive: boolean) => {
  return isActive ? "#fff" : "#1D2939";
};
