"use client";

import { Popover } from "@base-ui/react/popover";
import React, { useRef, useState, useMemo, useContext } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { ComposableMap, Geographies, Geography, Graticule, Marker, Sphere, ZoomableGroup } from "react-simple-maps";

import { getCardClasses } from "@/components/atoms/card/Card";
import { FiveColumns } from "@/components/atoms/columns/FiveColumns";
import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { MAP_MAX_ZOOM, MAP_MARKER_SIZE, MAP_MIN_ZOOM, MAP_EXCLUDE_COUNTRIES } from "@/constants/map";
import { ThemeContext } from "@/context/ThemeContext";
import { useWorldMapData } from "@/hooks/useWorldMapData";
import { TLabelCategoryValue, TMapPoint, TMapPopover } from "@/types";
import { getCountryCount } from "@/utils/map/getCountryCount";
import { getMapGeoFill, getMapMarkerFill, getMapMarkerStroke } from "@/utils/map/getMapColors";
import { getPointAnchor } from "@/utils/map/getPointAnchor";
import { joinTailwindClasses } from "@/utils/tailwind";

import { GeographyCard } from "./GeographyCard";
import { ZoomControls } from "./ZoomControls";

const geoUrl = "/data/map/world-countries-50m.json";

interface IProps {
  className?: string;
}

export const WorldMap = ({ className }: IProps) => {
  const { countries, loaded, error } = useWorldMapData();
  const { themeConfig } = useContext(ThemeContext);

  const mapRef = useRef(null);
  const [geoPopover, setGeoPopover] = useState<TMapPopover | null>(null);
  const [mapCenter, setMapCenter] = useState<TMapPoint>([0, 0]);
  const [mapZoom, setMapZoom] = useState(1);

  const hasSingleCategory = themeConfig.searchCategories.length === 1;
  const [selectedCategory, setSelectedCategory] = useState<TLabelCategoryValue | null>(hasSingleCategory ? themeConfig.searchCategories[0] : null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  const maxCount = useMemo(
    () =>
      Math.max(
        ...Object.values(countries)
          .filter((country) => !MAP_EXCLUDE_COUNTRIES.includes(country.label.id))
          .map((country) => getCountryCount(country, selectedCategory))
      ),
    [selectedCategory, countries]
  );

  if (!loaded) return <p>Loading data for the map...</p>;
  if (error) return <p>There was an error loading the data for the map.</p>;

  const handleGeoClick = (e: React.MouseEvent<SVGPathElement>, countryId: string, countryName?: string) => {
    setSelectedCountry(countryId);
    openToolTip([e.clientX, e.clientY], countryId, countryName);
  };

  const handleMarkerClick = (event: React.MouseEvent<SVGGElement>, countryId: string) => {
    event.preventDefault();
    event.stopPropagation();
    openToolTip([event.clientX, event.clientY], countryId);
  };

  const handleGeoHover = (e: React.MouseEvent<SVGGElement>, countryId: string, countryName?: string) => {
    setSelectedCountry(null);
    openToolTip([e.clientX, e.clientY], countryId, countryName);
  };

  const handleResetMapClick = () => {
    setMapCenter([0, 0]);
    setMapZoom(1);
    setSelectedCountry(null);
    setGeoPopover(null);
  };

  const openToolTip = (coords: [number, number], countryId: string, countryName?: string) => {
    setSelectedCountry(countryId);
    setGeoPopover({ coords, countryId, countryName });
  };

  return (
    <ErrorBoundary fallback={<p>There was an error loading the map.</p>}>
      <FiveColumns className={className}>
        <div className="col-start-1 -col-end-1 flex flex-col gap-4">
          {/* HEADER */}
          <div className="flex justify-between items-center">
            <h2 className="text-2xl text-text-primary font-medium">Search the globe</h2>
            {!hasSingleCategory && (
              <div>
                <select
                  className="border border-[#d1d5db] small rounded-full pl-4!"
                  onChange={(event) => setSelectedCategory(event.currentTarget.value as TLabelCategoryValue)}
                  value={selectedCategory}
                  aria-label="Select a document type to display on the map"
                  name="Document type selector"
                >
                  {themeConfig.searchCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* <div>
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
            </div> */}
          </div>

          {/* MAP AREA */}
          <div ref={mapRef} className="map-container relative" data-cy="world-map">
            <ComposableMap projection="geoEqualEarth" projectionConfig={{ scale: 125 }} height={340}>
              <ZoomableGroup
                maxZoom={MAP_MAX_ZOOM}
                minZoom={MAP_MIN_ZOOM}
                center={mapCenter}
                zoom={mapZoom}
                translateExtent={[
                  [-400, -200],
                  [1000, 600],
                ]}
                onMoveStart={() => {
                  setGeoPopover(null);
                  setSelectedCountry(null);
                }}
                onMoveEnd={(e) => {
                  setMapZoom(e.zoom);
                  setMapCenter(e.coordinates);
                }}
              >
                <Sphere id="1" stroke="#E4E5E6" strokeWidth={0.2} fill="none" />
                <Graticule stroke="#E4E5E6" strokeWidth={0.2} />

                {/* GEO AREAS */}
                <Geographies geography={geoUrl}>
                  {({ geographies }) =>
                    geographies.map((geo) => {
                      const country = countries[geo.id];
                      const geoId = String(geo.id);

                      return (
                        <Geography
                          key={geo.rsmKey}
                          geography={geo}
                          className="fill-(--fill) stroke-white stroke-[0.25] outline-none cursor-pointer hover:fill-bg-brand"
                          style={
                            {
                              "--fill": getMapGeoFill(country ? getCountryCount(country, selectedCategory) : 0, maxCount, selectedCountry === geoId),
                            } as React.CSSProperties
                          }
                          onClick={(event) => handleGeoClick(event, geoId, geo.properties.name)}
                          onMouseOver={(event) => handleGeoHover(event, geoId, geo.properties.name)}
                        />
                      );
                    })
                  }
                </Geographies>

                {/* GEO MARKERS */}
                {Object.values(countries).map((country) => {
                  if (!country.coords) return null;
                  if (MAP_EXCLUDE_COUNTRIES.includes(country.label.id)) return null;
                  const isActive = selectedCountry === country.label.id;

                  return (
                    <Marker
                      key={country.label.id}
                      coordinates={country.coords}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        handleMarkerClick(event, country.label.id);
                      }}
                      onMouseOver={(event) => {
                        handleGeoHover(event, country.label.id);
                      }}
                      className="outline-none cursor-pointer"
                    >
                      <circle r={MAP_MARKER_SIZE} fill={getMapMarkerFill(isActive)} stroke={getMapMarkerStroke(isActive)} strokeWidth={0.25} />
                    </Marker>
                  );
                })}
              </ZoomableGroup>
            </ComposableMap>

            {/* TOOLTIP */}
            <Popover.Root
              open={geoPopover !== null}
              onOpenChange={(open) => {
                if (!open) {
                  setGeoPopover(null);
                  setSelectedCountry(null);
                }
              }}
            >
              <Popover.Portal>
                <Popover.Positioner
                  anchor={geoPopover ? getPointAnchor(geoPopover.coords) : null}
                  positionMethod="fixed"
                  side="bottom"
                  sideOffset={8}
                  className="z-50"
                >
                  <Popover.Popup
                    initialFocus={false}
                    className={joinTailwindClasses(getCardClasses({ color: "mono", variant: "outlined" }), "drop-shadow")}
                  >
                    {geoPopover && <GeographyCard countryData={countries[geoPopover.countryId]} fallbackName={geoPopover.countryName} />}
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>

            {/* CONTROLS: ZOOM */}
            <ZoomControls
              mapZoom={mapZoom}
              maxZoom={MAP_MAX_ZOOM}
              minZoom={MAP_MIN_ZOOM}
              handleZoomIn={() => setMapZoom((current) => current + 1)}
              handleZoomOut={() => setMapZoom((current) => current - 1)}
              handleReset={handleResetMapClick}
            />
          </div>

          {/* FOOTER */}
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
