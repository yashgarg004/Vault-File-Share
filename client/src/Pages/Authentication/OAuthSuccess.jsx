import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const AuthSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    const isNewUser = searchParams.get('new') === 'true';
    const userName = searchParams.get('userName');
    
    if (token) {
      // Store authentication token
      localStorage.setItem('token', token);
      
      if (userName) {
        localStorage.setItem('userName', userName);
      }
      
      // Redirect based on user status
      if (isNewUser) {
        navigate('/complete-profile', { 
          state: { message: 'Welcome! Please complete your profile.' }
        });
      } else {
        // Existing user - send to main page
        navigate('/', {  
          state: { message: 'Welcome back!' }
        });
      }
    } else {
      // No token means OAuth failed
      navigate('/login', {
        state: { error: 'Authentication failed. Please try again.' }
      });
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center">
        {/* Loading Spinner */}
        <div className="mb-4">
          <div className="animate-spin h-12 w-12 border-4 border-orange-500 border-t-transparent rounded-full mx-auto"></div>
        </div>
        <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
          Completing authentication...
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          Please wait while we log you in
        </p>
      </div>
    </div>
  );
};

export default AuthSuccess;
