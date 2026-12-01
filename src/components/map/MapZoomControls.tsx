import { MAP_MAX_ZOOM, MAP_MIN_ZOOM } from "@/constants/map";

interface IProps {
  mapZoom: number;
  handleZoomIn: () => void;
  handleZoomOut: () => void;
  handleReset: () => void;
}

export const MapZoomControls = ({ mapZoom, handleZoomIn, handleZoomOut, handleReset }: IProps) => {
  return (
    <div className="absolute bottom-0 right-0 p-4 flex gap-2">
      <button
        type="button"
        className="flex items-center px-3 py-2 bg-bg-primary text-sm text-text-primary font-medium leading-5 border border-border-normal rounded-full"
        onClick={handleReset}
      >
        Reset
      </button>
      <button
        type="button"
        className="flex items-center justify-center size-9.5 bg-bg-primary text-sm text-text-primary font-medium leading-5 border border-border-normal rounded-full disabled:opacity-50"
        disabled={mapZoom === MAP_MAX_ZOOM}
        onClick={handleZoomIn}
      >
        +
      </button>
      <button
        type="button"
        className="flex items-center justify-center size-9.5 bg-bg-primary text-sm text-text-primary font-medium leading-5 border border-border-normal rounded-full disabled:opacity-50"
        disabled={mapZoom === MAP_MIN_ZOOM}
        onClick={handleZoomOut}
      >
        -
      </button>
    </div>
  );
};
