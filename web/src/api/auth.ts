import { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Token } from "@/types/auth"
import type { ApiResponse } from "@/types/global"

export const requestOtp = async (email: string): Promise<null> => {
  const { data } = await authClient.post<ApiResponse<null>>(
    "/auth/otp/request",
    { email },
  )
  return extractData(data)
}

export const verifyOtp = async (
  email: string,
  code: string,
): Promise<Token> => {
  const { data } = await authClient.post<ApiResponse<Token>>(
    "/auth/otp/verify",
    {
      email,
      code,
    },
  )
  return extractData(data)
}
