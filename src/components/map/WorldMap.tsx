"use client";

import { Popover } from "@base-ui/react/popover";
import React, { useRef, useState, useMemo, useEffect, useContext } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { ComposableMap, Geographies, Geography, Graticule, Marker, Sphere, ZoomableGroup } from "react-simple-maps";

import { getCardClasses } from "@/components/atoms/card/Card";
import { FiveColumns } from "@/components/atoms/columns/FiveColumns";
import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { EXCLUDED_ISO_CODES } from "@/constants/geography";
import { MAX_MARKER_SIZE, MAX_ZOOM, MIN_MARKER_SIZE, MIN_ZOOM } from "@/constants/map";
import { GEO_CENTER_POINTS } from "@/constants/mapCentres";
import { ThemeContext } from "@/context/ThemeContext";
import useConfig from "@/hooks/useConfig";
import useGeographies from "@/hooks/useGeographies";
import { useMcfData } from "@/hooks/useMcfData";
import { useWorldMapData } from "@/hooks/useWorldMapData";
import { TGeography, TLabelCategoryValue } from "@/types";
import { getCountryCount } from "@/utils/map/getCountryCount";
import { getMapGeoFill, getMapMarkerFill, getMapMarkerStroke } from "@/utils/map/getMapColors";
import { joinTailwindClasses } from "@/utils/tailwind";

import { GeographyCard } from "./GeographyCard";
import GeographySelect from "./GeographySelect";
import { ZoomControls } from "./ZoomControls";

const geoUrl = "/data/map/world-countries-50m.json";

type TPoint = [number, number];

type TGeoPopover = { coords: TPoint; geography: string };

type TGeoFamilyCounts = {
  UNFCCC: number;
  EXECUTIVE: number;
  LEGISLATIVE: number;
  MCF: number;
  REPORTS: number;
  LITIGATION: number;
};

type TGeoMarkers = {
  lawsPolicies: number;
  unfccc: number;
  mcf: number;
  reports: number;
  litigation: number;
};

export type TGeographyWithCoords = TGeography & {
  coords: TPoint;
  familyCounts: TGeoFamilyCounts;
  markers: TGeoMarkers;
};

export type TGeographiesWithCoords = { [key: string]: TGeographyWithCoords };

type TMapData = {
  maxLawsPolicies: number;
  maxUnfccc: number;
  maxMcf: number;
  maxReports: number;
  maxLitigation: number;
  geographies: TGeographiesWithCoords;
};

const pointAnchor = ([x, y]: TPoint) => ({ getBoundingClientRect: () => DOMRect.fromRect({ x, y, width: 0, height: 0 }) });

interface IProps {
  className?: string;
}

export const WorldMap = ({ className }: IProps) => {
  const configQuery = useConfig();
  const geographiesQuery = useGeographies();
  const { data: { countries: configCountries = [] } = {} } = configQuery;
  const { data: mapDataRaw = [], status: mapDataStatus } = geographiesQuery;
  const [geoPopover, setGeoPopover] = useState<TGeoPopover | null>(null);
  const mapRef = useRef(null);
  const [activeGeography, setActiveGeography] = useState("");
  const [mapCenter, setMapCenter] = useState<TPoint>([0, 0]);
  const [mapZoom, setMapZoom] = useState(1);
  const [selectedFamCategory, setSelectedFamCategory] = useState<"lawsPolicies" | "unfccc" | "mcf" | "reports" | "litigation">("lawsPolicies");
  const showMcf = useMcfData();

  // vvvvvvvv

  /**
   * TODO
   * get per category per country data for all categories in the app
   */
  const worldMapData = useWorldMapData();
  const { theme, themeConfig } = useContext(ThemeContext);
  const hasSingleCategory = themeConfig.searchCategories.length === 1;

  const [selectedCategory, setSelectedCategory] = useState<TLabelCategoryValue | null>(hasSingleCategory ? themeConfig.searchCategories[0] : null);

  const maxCount = useMemo(
    () => Math.max(...Object.values(worldMapData.countries).map((country) => getCountryCount(country, selectedCategory))),
    [selectedCategory, worldMapData]
  );

  console.log({ worldMapData, selectedCategory, maxCount });

  // ^^^^^^^^

  useEffect(() => {
    if (theme === "ccc") {
      setSelectedFamCategory("litigation");
    }
  }, [theme]);

  // Combine the data from the coordinates and the map data from the API into a unified object
  const mapData: TMapData = useMemo(() => {
    // Calculate size of marker
    const maxLawsPolicies = mapDataRaw.length
      ? Math.max(...mapDataRaw.map((g) => (g.family_counts?.EXECUTIVE || 0) + (g.family_counts?.LEGISLATIVE || 0)))
      : 0;
    // Only take UNFCCC, Reports and MCF counts for countries that are not XAA or XAB (international, no geography)
    const maxMcf = mapDataRaw.length
      ? Math.max(...mapDataRaw.map((g) => (EXCLUDED_ISO_CODES.includes(g.iso_code) ? 0 : g.family_counts?.MCF || 0)))
      : 0;
    const maxReports = mapDataRaw.length
      ? Math.max(...mapDataRaw.map((g) => (EXCLUDED_ISO_CODES.includes(g.iso_code) ? 0 : g.family_counts?.REPORTS || 0)))
      : 0;
    const maxUnfccc = mapDataRaw.length
      ? Math.max(...mapDataRaw.map((g) => (EXCLUDED_ISO_CODES.includes(g.iso_code) ? 0 : g.family_counts?.UNFCCC || 0)))
      : 0;
    const maxLitigation = mapDataRaw.length
      ? Math.max(...mapDataRaw.map((g) => (EXCLUDED_ISO_CODES.includes(g.iso_code) ? 0 : g.family_counts?.LITIGATION || 0)))
      : 0;

    const mapDataConstructor: TMapData = {
      maxLawsPolicies,
      maxUnfccc,
      maxMcf,
      maxReports,
      maxLitigation,
      geographies: {},
    };

    mapDataConstructor.geographies = configCountries.reduce<TGeographiesWithCoords>((acc, country) => {
      const geoStats = mapDataRaw.find((geo) => geo.slug === country.slug);
      const lawsPoliciesCount = (geoStats?.family_counts?.EXECUTIVE || 0) + (geoStats?.family_counts?.LEGISLATIVE || 0);

      // As the map has no where to display XAA or XAB data we don't need to fiddle with the count.
      const unfcccCount = geoStats?.family_counts?.UNFCCC || 0;
      const mcfCount = geoStats?.family_counts?.MCF || 0;
      const reportsCount = geoStats?.family_counts?.REPORTS || 0;

      acc[country.display_value] = {
        ...country,
        coords: GEO_CENTER_POINTS[country.value],
        familyCounts: geoStats?.family_counts,
        markers: {
          lawsPolicies: maxLawsPolicies > 0 ? Math.max(MIN_MARKER_SIZE, (lawsPoliciesCount / maxLawsPolicies) * MAX_MARKER_SIZE) : 0,
          unfccc: maxUnfccc > 0 ? Math.max(MIN_MARKER_SIZE, (unfcccCount / maxUnfccc) * MAX_MARKER_SIZE) : 0,
          mcf: maxMcf > 0 ? Math.max(MIN_MARKER_SIZE, (mcfCount / maxMcf) * MAX_MARKER_SIZE) : 0,
          reports: maxReports > 0 ? Math.max(MIN_MARKER_SIZE, (reportsCount / maxReports) * MAX_MARKER_SIZE) : 0,
          litigation: MIN_MARKER_SIZE,
        },
      };
      return acc;
    }, {});
    return mapDataConstructor;
  }, [configCountries, mapDataRaw]);

  const handleGeoClick = (e: React.MouseEvent<SVGPathElement>, name: string) => {
    setActiveGeography(name);
    const geography = Object.values(mapData.geographies).find((g) => g.display_value === name);
    openToolTip([e.clientX, e.clientY], geography?.display_value ?? name);
  };

  const handleMarkerClick = (e: React.MouseEvent<SVGGElement>, countryCode: string) => {
    const geography = mapData.geographies[countryCode];
    openToolTip([e.clientX, e.clientY], geography?.display_value ?? "");
  };

  const handleGeoHover = (e: React.MouseEvent<SVGGElement>, hoveredGeo: string) => {
    setActiveGeography("");
    openToolTip([e.clientX, e.clientY], hoveredGeo);
  };

  const handleGeographySelected = (selectedCountry: TGeographyWithCoords) => {
    if (!selectedCountry || !selectedCountry.coords) return;
    setMapCenter(selectedCountry.coords);
    setMapZoom(5);
    const mapElement = mapRef.current;
    if (mapElement) {
      const mapRect = mapElement.getBoundingClientRect();
      const x = mapRect.left + mapRect.width / 2;
      const y = mapRect.top + mapRect.height / 2;
      openToolTip([x, y], selectedCountry.display_value);
    }
  };

  const handleResetMapClick = () => {
    setMapCenter([0, 0]);
    setMapZoom(1);
    setActiveGeography("");
    setGeoPopover(null);
  };

  const openToolTip = (coords: [number, number], selectedGeography: string) => {
    setActiveGeography(selectedGeography);
    setGeoPopover({ coords, geography: selectedGeography });
  };

  if (mapDataStatus === "pending") {
    return <p>Loading data for the map...</p>;
  }

  if (mapDataStatus === "error") {
    return <p>There was an error loading the data for the map.</p>;
  }

  return (
    <ErrorBoundary fallback={<p>There was an error loading the map.</p>}>
      <FiveColumns className={className}>
        <div className="col-start-1 -col-end-1 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl text-text-primary font-medium">Search the globe</h2>
            {!hasSingleCategory && (
              <div>
                <select
                  className="border border-[#d1d5db] small rounded-full pl-4!"
                  onChange={(e) => {
                    setSelectedFamCategory(e.currentTarget.value as "lawsPolicies" | "unfccc" | "mcf" | "reports" | "litigation");
                  }}
                  value={selectedFamCategory}
                  aria-label="Select a document type to display on the map"
                  name="Document type selector"
                >
                  <option value="lawsPolicies">Laws and policies</option>
                  <option value="unfccc">UNFCCC</option>
                  {showMcf && <option value="mcf">MCF projects</option>}
                  <option value="reports">Reports</option>
                  {/* {showLitigation && <option value="litigation">Litigation</option>} */}
                </select>
              </div>
            )}

            <div>
              <div className="flex items-center gap-4">
                <div className="relative w-[300px]" data-cy="geographies">
                  <GeographySelect
                    title="Search for a country or territory"
                    list={mapData.geographies}
                    keyField="display_value"
                    keyFieldDisplay="display_value"
                    filterType="geography"
                    handleFilterChange={(_, value) => {
                      handleGeographySelected(mapData.geographies[value]); //TODO: fix this because we are using the name as key
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
          <div ref={mapRef} className="map-container relative" data-cy="world-map">
            <ComposableMap projection="geoEqualEarth" projectionConfig={{ scale: 125 }} height={340}>
              <ZoomableGroup
                maxZoom={MAX_ZOOM}
                minZoom={MIN_ZOOM}
                center={mapCenter}
                zoom={mapZoom}
                translateExtent={[
                  [-400, -200],
                  [1000, 600],
                ]}
                onMoveStart={() => {
                  setGeoPopover(null);
                  setActiveGeography("");
                }}
                onMoveEnd={(e) => {
                  setMapZoom(e.zoom);
                  setMapCenter(e.coordinates);
                }}
              >
                <Sphere id="1" stroke="#E4E5E6" strokeWidth={0.2} fill="none" />
                <Graticule stroke="#E4E5E6" strokeWidth={0.2} />
                <Geographies geography={geoUrl}>
                  {({ geographies }) =>
                    geographies.map((geo) => {
                      const geoData = mapData.geographies[geo.properties.name];
                      return (
                        <Geography
                          key={geo.rsmKey}
                          geography={geo}
                          className="fill-(--fill) stroke-white stroke-[0.25] outline-none cursor-pointer hover:fill-bg-brand"
                          style={
                            {
                              "--fill": getMapGeoFill(
                                geoData?.familyCounts.LITIGATION || 0,
                                mapData.maxLitigation,
                                activeGeography === geo.properties.name
                              ),
                            } as React.CSSProperties
                          }
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleGeoClick(e, geo.properties.name);
                          }}
                          onMouseOver={(e) => {
                            handleGeoHover(e, geo.properties.name);
                          }}
                        />
                      );
                    })
                  }
                </Geographies>
                {mapDataStatus === "success" && (
                  <>
                    {Object.keys(mapData.geographies).map((i) => {
                      const geo = mapData.geographies[i];
                      if (!geo.coords) return null;
                      if (geo.value === "EUR") return null;
                      if (geo.value === "ESH") return null; // Western Sahara (disputed territory)
                      if (!geo.markers[selectedFamCategory]) return null;
                      const isActive = activeGeography === geo.display_value;

                      return (
                        <Marker
                          key={geo.slug}
                          coordinates={geo.coords}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleMarkerClick(e, geo.value);
                          }}
                          onMouseOver={(e) => {
                            handleGeoHover(e, geo.display_value);
                          }}
                          className="outline-none cursor-pointer"
                        >
                          <circle
                            r={geo.markers[selectedFamCategory]}
                            fill={getMapMarkerFill(geo.markers[selectedFamCategory], MIN_MARKER_SIZE, MAX_MARKER_SIZE, isActive)}
                            stroke={getMapMarkerStroke(isActive)}
                            strokeWidth={0.25}
                          />
                        </Marker>
                      );
                    })}
                  </>
                )}
              </ZoomableGroup>
            </ComposableMap>
            <Popover.Root
              open={geoPopover !== null}
              onOpenChange={(open) => {
                if (!open) {
                  setGeoPopover(null);
                  setActiveGeography("");
                }
              }}
            >
              <Popover.Portal>
                <Popover.Positioner
                  anchor={geoPopover ? pointAnchor(geoPopover.coords) : null}
                  positionMethod="fixed"
                  side="bottom"
                  sideOffset={8}
                  className="z-50"
                >
                  <Popover.Popup
                    initialFocus={false}
                    className={joinTailwindClasses(getCardClasses({ color: "mono", variant: "outlined" }), "drop-shadow")}
                  >
                    {geoPopover && <GeographyCard countryData={worldMapData.countries["country::USA"]} />}
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>
            <ZoomControls
              mapZoom={mapZoom}
              maxZoom={MAX_ZOOM}
              minZoom={MIN_ZOOM}
              handleZoomIn={() => setMapZoom(mapZoom + 1)}
              handleZoomOut={() => setMapZoom(mapZoom - 1)}
              handleReset={handleResetMapClick}
            />
          </div>
          <div className="flex flex-col gap-2 text-sm text-text-secondary text-center font-normal leading-4">
            <p>Darker color indicates the number of principal documents in our databases.</p>
            <p>
              This map uses the{" "}
              <PageLink external href="https://www.iso.org/iso-3166-country-codes.html" className="text-text-brand hover:underline">
                ISO 3166
              </PageLink>{" "}
              country code standard and is without prejudice to the status of or sovereignty over any territory.
            </p>
          </div>
        </div>
      </FiveColumns>
    </ErrorBoundary>
  );
};
