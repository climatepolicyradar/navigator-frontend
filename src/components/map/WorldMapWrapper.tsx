import dynamic from "next/dynamic";

import { Loading } from "@/components/atoms/loading/Loading";

export const WorldMapWrapper = dynamic(() => import("@/components/map/WorldMap").then((mod) => mod.WorldMap), {
  loading: () => <Loading />,
  ssr: false,
});
