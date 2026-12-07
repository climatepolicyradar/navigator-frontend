import { TMapPoint } from "@/types";

export const getPointAnchor = ([x, y]: TMapPoint) => ({ getBoundingClientRect: () => DOMRect.fromRect({ x, y, width: 0, height: 0 }) });
