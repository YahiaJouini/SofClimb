import type { ApiResponse } from "@/types/global";

export const extractData = <T>(res: ApiResponse<T>): T => res.data