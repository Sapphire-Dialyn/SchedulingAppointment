// Google OAuth helper functions
export const initiateGoogleLogin = () => {
  const googleAuthUrl = `${process.env.NEXT_PUBLIC_URL_SERVER}/auth/google`;
  
  // Redirect to backend Google OAuth endpoint
  window.location.href = googleAuthUrl;
};

// Helper function to handle Google OAuth callback
export const handleGoogleCallback = async (code: string) => {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_URL_SERVER}/auth/google/callback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code }),
    });

    if (!response.ok) {
      throw new Error('Google login failed');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Google callback error:', error);
    throw error;
  }
};

// Function to parse JWT token (if needed for Google login response)
export const decodeJWT = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}; 