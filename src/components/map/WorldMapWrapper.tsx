import dynamic from "next/dynamic";

import { Loading } from "@/components/atoms/loading/Loading";

// Allows the homepage to load quickly while the map loads separately
export const WorldMapWrapper = dynamic(() => import("@/components/map/WorldMap").then((mod) => mod.WorldMap), {
  loading: () => <Loading />,
  ssr: false,
});
