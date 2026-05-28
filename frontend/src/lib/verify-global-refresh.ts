// Verification script to check if all services are using global refresh token logic
import { userApi } from '@/services/userService'
import { adminApi } from '@/services/adminService'
import { hospitalApi } from '@/services/hospitalService'
import { doctorApi } from '@/services/doctorService'
import { specialtyApi } from '@/services/specialtyService'
import { serviceApi } from '@/services/serviceService'
import { patientApi } from '@/services/patientService'
import { patientProfileApi } from '@/services/patientProfileService'
import { scheduleApi } from '@/services/doctorScheduleService'
import { certificationApi } from '@/services/doctorCertificationService'
import { appointmentApi } from '@/services/appointmentService'
import { baseQueryWithReauth } from '@/services/baseQuery'

export const verifyGlobalRefreshToken = () => {
  console.log('🔍 Verifying Global Refresh Token Implementation...')
  
  const services = [
    { name: 'userApi', api: userApi },
    { name: 'adminApi', api: adminApi },
    { name: 'hospitalApi', api: hospitalApi },
    { name: 'doctorApi', api: doctorApi },
    { name: 'specialtyApi', api: specialtyApi },
    { name: 'serviceApi', api: serviceApi },
    { name: 'patientApi', api: patientApi },
    { name: 'patientProfileApi', api: patientProfileApi },
    { name: 'scheduleApi', api: scheduleApi },
    { name: 'certificationApi', api: certificationApi },
    { name: 'appointmentApi', api: appointmentApi },
  ]

  const results = services.map(({ name, api }) => {
    const usesGlobalRefresh = (api as any).baseQuery === baseQueryWithReauth
    return {
      service: name,
      usesGlobalRefresh,
      status: usesGlobalRefresh ? '✅' : '❌'
    }
  })

  console.table(results)

  const allUsingGlobal = results.every(r => r.usesGlobalRefresh)
  
  if (allUsingGlobal) {
    console.log('🎉 SUCCESS: All services are using global refresh token logic!')
  } else {
    console.warn('⚠️ WARNING: Some services are NOT using global refresh token logic')
    const failing = results.filter(r => !r.usesGlobalRefresh)
    console.log('Failing services:', failing.map(f => f.service))
  }

  return {
    allUsingGlobal,
    results,
    summary: {
      total: services.length,
      usingGlobal: results.filter(r => r.usesGlobalRefresh).length,
      notUsingGlobal: results.filter(r => !r.usesGlobalRefresh).length
    }
  }
}

// Test function to simulate 401 response
export const testRefreshToken = () => {
  console.log('🧪 Testing refresh token functionality...')
  console.log('This will be triggered automatically when any API call returns 401')
  console.log('Monitor console logs for refresh token flow when authentication expires')
}

// Instructions for testing
export const refreshTokenTestInstructions = () => {
  console.log(`
🔧 How to Test Global Refresh Token:

1. Login to the application normally
2. Open browser DevTools Console  
3. Run: localStorage.setItem('accessToken', 'invalid_token')
4. Make any API call (navigate to admin page, etc.)
5. Watch console logs for refresh token flow:
   - Should see "🔄 401 error detected, attempting token refresh..."
   - Should see refresh token request/response
   - Should see original request retry with new token

6. If refresh token is also invalid/expired:
   - Should see logout and redirect to login page
   - Tokens should be cleared from localStorage

All ${11} services now use the same global refresh logic!
  `)
}

// Export for debugging
if (typeof window !== 'undefined') {
  (window as any).verifyGlobalRefresh = verifyGlobalRefreshToken;
  (window as any).testRefreshToken = testRefreshToken;
  (window as any).refreshInstructions = refreshTokenTestInstructions;
} 