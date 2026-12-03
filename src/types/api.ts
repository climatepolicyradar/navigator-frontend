export type TApiItemResponse<T = unknown> = {
  data: T;
};

export type TApiLoadingStatus = "idle" | "loading" | "success" | "error";
