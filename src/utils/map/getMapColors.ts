// For converting Hex to HSL for use in our calculation
// https://htmlcolors.com/hex-to-hsl
export const getMapGeoFill = (count: number, max: number, isActive: boolean) => {
  const maxLog = Math.log10(max);
  const countLog = Math.log10(count || 1);

  const ratio = countLog / maxLog;
  const fillLightness = count === 0 ? 80 : 60 - ratio * 25;

  return isActive ? "var(--color-bg-brand)" : `hsl(206, 14%, ${fillLightness}%)`;
};

export const getMapMarkerFill = (isActive: boolean) => (isActive ? "var(--color-bg-brand)" : "#fff");

export const getMapMarkerStroke = (isActive: boolean) => {
  return isActive ? "#fff" : "#1D2939";
};
