import dynamic from "next/dynamic";

export const WorldMapWrapper = dynamic(() => import("@/components/map/WorldMap").then((mod) => mod.WorldMap), {
  loading: () => <p>LOADING TODO</p>,
  ssr: false,
});
