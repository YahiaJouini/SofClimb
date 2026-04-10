import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { User, UpdateUser } from "@/types/user"
import type { ApiResponse } from "@/types/global"

export const updateUser = async (data: UpdateUser): Promise<User> => {
  const res = await apiClient.patch<ApiResponse<User>>("/users/me", data)
  return extractData(res.data)
}
