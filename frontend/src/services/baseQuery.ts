import { fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react'
import { logout, refreshTokenSuccess } from '../lib/slices/userSlice'

// Define the refresh token response interface
interface RefreshTokenResponse {
  accessToken: string
  refreshToken: string
  user?: any
}

// Define the API response wrapper interface
interface ApiResponse<T> {
  data: T
  message?: string
  statusCode?: number
}

// Base query with authentication headers
export const baseQueryWithAuth = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_URL_SERVER,
  prepareHeaders: (headers, { endpoint }) => {
    const accessToken = localStorage.getItem("accessToken")
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`)
    }

    // Don't set Content-Type for FormData uploads (browser will set multipart/form-data)
    const formDataEndpoints = ['createHospitalWithMedia', 'updateHospitalWithMedia', 'createCertification']
    if (!formDataEndpoints.includes(endpoint)) {
      headers.set("Content-Type", "application/json")
    }

    return headers
  },
})

// Enhanced base query with refresh token handling - GLOBAL VERSION
export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  let result = await baseQueryWithAuth(args, api, extraOptions)

  // If we get a 401 unauthorized error, try to refresh the token
  if (result?.error?.status === 401) {

    // Store debug info in localStorage to persist across redirects
    const debugInfo: any = {
      timestamp: new Date().toISOString(),
      step: 'detected_401',
      originalRequest: typeof args === 'string' ? args : JSON.stringify(args),
      service: 'global_base_query'
    }
    localStorage.setItem('refresh_debug', JSON.stringify(debugInfo))

    const refreshToken = localStorage.getItem("refreshToken")

    // Update debug info
    debugInfo.step = 'checking_refresh_token'
    debugInfo.hasRefreshToken = !!refreshToken
    localStorage.setItem('refresh_debug', JSON.stringify(debugInfo))

    if (refreshToken) {
      try {
        // Update debug info
        debugInfo.step = 'calling_refresh_endpoint'
        localStorage.setItem('refresh_debug', JSON.stringify(debugInfo))

        // Get userId from localStorage or parse from token if needed
        const userDataString = localStorage.getItem("user")
        let userId = null
        if (userDataString) {
          try {
            const userData = JSON.parse(userDataString)
            userId = userData.id
            debugInfo.userId = userId
          } catch (e) {
            debugInfo.userParseError = (e as Error).message
          }
        }

        debugInfo.step = 'about_to_call_refresh'
        localStorage.setItem('refresh_debug', JSON.stringify(debugInfo))

        // Create a base query WITH auth for refresh token call (backend expects Authorization header)
        const baseQueryWithOldToken = fetchBaseQuery({
          baseUrl: process.env.NEXT_PUBLIC_URL_SERVER,
          prepareHeaders: (headers) => {
            const accessToken = localStorage.getItem("accessToken")
            if (accessToken) {
              headers.set("Authorization", `Bearer ${accessToken}`)
            }
            headers.set("Content-Type", "application/json")
            return headers
          },
        })

        // Try to refresh the token - backend expects both userId and refreshToken
        const requestBody = {
          userId: userId || 1, // Default to 1 if userId not found
          refreshToken
        }

        debugInfo.step = 'sending_refresh_request'
        debugInfo.requestBody = requestBody
        localStorage.setItem('refresh_debug', JSON.stringify(debugInfo))

        const refreshResult = await baseQueryWithOldToken(
          {
            url: "/auth/refresh-token",
            method: "POST",
            body: requestBody,
          },
          api,
          extraOptions
        )

        // Update debug info with response
        debugInfo.step = 'received_refresh_response'
        debugInfo.refreshResponse = {
          hasData: !!refreshResult.data,
          hasError: !!refreshResult.error,
          errorStatus: refreshResult.error?.status,
          responseKeys: refreshResult.data ? Object.keys(refreshResult.data) : null
        }
        localStorage.setItem('refresh_debug', JSON.stringify(debugInfo))

        if (refreshResult.data) {
          // Try different response structures
          let newTokens = null

          // Check if response is directly the tokens
          if ((refreshResult.data as any).accessToken) {
            newTokens = refreshResult.data as RefreshTokenResponse
          }
          // Check if response is wrapped in ApiResponse
          else if ((refreshResult.data as any).data?.accessToken) {
            const apiResponse = refreshResult.data as ApiResponse<RefreshTokenResponse>
            newTokens = apiResponse.data
          }
          // Check other possible structures
          else {
            throw new Error('Unknown response structure')
          }

          if (newTokens?.accessToken && newTokens?.refreshToken) {
            // Update tokens in localStorage
            localStorage.setItem("accessToken", newTokens.accessToken)
            localStorage.setItem("refreshToken", newTokens.refreshToken)

            // Update user data if available
            if (newTokens.user) {
              localStorage.setItem("user", JSON.stringify(newTokens.user))
            }

            // Dispatch refresh success action
            api.dispatch(refreshTokenSuccess({
              accessToken: newTokens.accessToken,
              refreshToken: newTokens.refreshToken,
            }))

            // Retry the original request with new token
            result = await baseQueryWithAuth(args, api, extraOptions)
          } else {
            throw new Error('Invalid token structure')
          }
        } else if (refreshResult.error) {
          // Handle specific refresh token errors
          const errorStatus = refreshResult.error.status
          const errorData = refreshResult.error.data as any

          // Clear all tokens and logout
          debugInfo.step = 'refresh_failed_with_error'
          debugInfo.errorDetails = {
            errorStatus,
            errorData,
            fullError: refreshResult.error
          }
          localStorage.setItem('refresh_debug', JSON.stringify(debugInfo))
          localStorage.removeItem("accessToken")
          localStorage.removeItem("refreshToken")  
          localStorage.removeItem("user")
          api.dispatch(logout())
          if (typeof window !== 'undefined') {
            window.location.href = "/auth/login"
          }
        } else {
          // Refresh failed, logout user
          debugInfo.step = 'refresh_failed_no_data'
          localStorage.setItem('refresh_debug', JSON.stringify(debugInfo))
          localStorage.removeItem("accessToken")
          localStorage.removeItem("refreshToken")
          localStorage.removeItem("user")
          api.dispatch(logout())
          if (typeof window !== 'undefined') {
            window.location.href = "/auth/login"
          }
        }
      } catch (error) {
        // Network error or parsing error, logout user
        debugInfo.step = 'refresh_network_error'
        debugInfo.networkError = error
        localStorage.setItem('refresh_debug', JSON.stringify(debugInfo))
          localStorage.removeItem("accessToken")
          localStorage.removeItem("refreshToken")
          localStorage.removeItem("user")
          api.dispatch(logout())
          if (typeof window !== 'undefined') {
            window.location.href = "/auth/login"
          }
      }
    } else {
      // No refresh token available, logout user
      debugInfo.step = 'no_refresh_token'
      localStorage.setItem('refresh_debug', JSON.stringify(debugInfo))
          localStorage.removeItem("accessToken")
          localStorage.removeItem("refreshToken")
          localStorage.removeItem("user")
          api.dispatch(logout())
          if (typeof window !== 'undefined') {
            window.location.href = "/auth/login"
          }
    }
  }

  return result
}

// Utility function to create API slice with global refresh token handling
export const createApiSlice = (reducerPath: string, tagTypes: string[] = []) => {
  return {
    reducerPath,
    baseQuery: baseQueryWithReauth,
    tagTypes,
    endpoints: () => ({}),
  }
} 