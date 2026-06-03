import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group';
import { User, Check, InfoIcon } from 'lucide-react';
import { FaGoogle, FaGithub } from 'react-icons/fa';
import axios from 'axios';
import { API_ENDPOINTS } from '@/config/api';

const SetupUsername = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const tokenFromUrl = searchParams.get('token');
  const provider = searchParams.get('provider');
  const suggestedUsername = searchParams.get('username');
  
  const [userName, setUserName] = useState(suggestedUsername || '');
  const [userProfile, setUserProfile] = useState(null); // Store existing profile data
  const [usernameStatus, setUsernameStatus] = useState({
    checking: false,
    available: null,
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
// Set username for OAUTH Registration...
  useEffect(() => {
    // Store token from URL
    if (tokenFromUrl) {
      localStorage.setItem('token', tokenFromUrl);
      console.log('✅ OAuth token stored');
      
      fetchUserProfile();
      
      const newUrl = window.location.pathname + 
        `?provider=${provider}&username=${suggestedUsername || ''}`;
      window.history.replaceState({}, '', newUrl);
    } else {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
      } else {
        fetchUserProfile();
      }
    }
  }, [tokenFromUrl, navigate, provider, suggestedUsername]);

  // Fetch existing user profile
  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(API_ENDPOINTS.PROFILE.GET, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setUserProfile(res.data.user);
        console.log('✅ User profile loaded:', res.data.user.email);
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      setError('Failed to load profile. Please try logging in again.');
    }
  };

  // Check username availability with debounce
  useEffect(() => {
    if (!userName || userName.length < 3) {
      setUsernameStatus({ checking: false, available: null, message: '' });
      return;
    }

    // If it's the same as current username, mark as available
    if (userProfile && userName === userProfile.userName) {
      setUsernameStatus({
        checking: false,
        available: true,
        message: 'This is your current username'
      });
      return;
    }

    const timer = setTimeout(() => {
      checkUsernameAvailability(userName);
    }, 500);

    return () => clearTimeout(timer);
  }, [userName, userProfile]);

  const checkUsernameAvailability = async (usernameValue) => {
    setUsernameStatus({ checking: true, available: null, message: '' });

    try {
      const res = await axios.post(
        API_ENDPOINTS.AUTH.REGISTER,
        { userName: usernameValue, action: 'check-username' },
        { withCredentials: true }
      );

      setUsernameStatus({
        checking: false,
        available: res.data.available,
        message: res.data.message
      });
    } catch (err) {
      console.error('Username check error:', err);
      setUsernameStatus({
        checking: false,
        available: null,
        message: 'Error checking username'
      });
    }
  };

  const handleContinue = async () => {
    if (!userName || userName.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    if (usernameStatus.available === false) {
      setError('Username is already taken. Please choose another one.');
      return;
    }

    if (!userProfile) {
      setError('Profile data not loaded. Please refresh the page.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      
      // Send username along with name (required by backend)
      const res = await axios.put(
        API_ENDPOINTS.PROFILE.UPDATE,
        { 
          userName,
          name: userProfile.name || userProfile.email.split('@')[0] 
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (res.data.success) {
        // Store username in localStorage
        localStorage.setItem('userName', userName);
        
        // Redirect to user profile page
        navigate(`/edit-profile/${userName}`, {
          state: { 
            message: 'Great! Now complete your profile or skip for later.',
            fromOAuth: true 
          }
        });
      }
    } catch (err) {
      console.error('Update error:', err);
      setError(err.response?.data?.message || 'Failed to set username');
    } finally {
      setLoading(false);
    }
  };

  const getProviderIcon = () => {
    if (provider === 'google') return <FaGoogle className="text-red-500 w-6 h-6" />;
    if (provider === 'github') return <FaGithub className="text-gray-800 dark:text-gray-200 w-6 h-6" />;
    return null;
  };

  // Show loading while fetching profile
  if (!userProfile && !error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            {getProviderIcon()}
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Choose Your Username
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            You've successfully signed in with {provider === 'google' ? 'Google' : 'GitHub'}!
            Pick a unique username to continue.
          </p>
        </div>

        {/* Username Input */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              Username <span className="text-red-500">*</span>
            </label>
            <InputGroup>
              <InputGroupInput
                type="text"
                placeholder="Enter username"
                value={userName}
                onChange={(e) => setUserName(e.target.value.toLowerCase().trim())}
                maxLength={20}
              />
              <InputGroupAddon>
                {usernameStatus.checking ? (
                  <div className="animate-spin h-4 w-4 border-2 border-orange-500 border-t-transparent rounded-full" />
                ) : usernameStatus.available === true ? (
                  <Check className="text-green-500" />
                ) : usernameStatus.available === false ? (
                  <InfoIcon className="text-red-500" />
                ) : (
                  <User className="text-gray-400" />
                )}
              </InputGroupAddon>
            </InputGroup>
            
            {/* Status Messages */}
            {userName.length > 0 && userName.length < 3 && (
              <p className="text-xs mt-1 ml-1 text-gray-500">
                Username must be at least 3 characters
              </p>
            )}
            {userName.length >= 3 && (
              <p className={`text-xs mt-1 ml-1 ${
                usernameStatus.checking ? 'text-gray-500' :
                usernameStatus.available === true ? 'text-green-600' :
                usernameStatus.available === false ? 'text-red-600' : ''
              }`}>
                {usernameStatus.checking ? 'Checking availability...' : usernameStatus.message}
              </p>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Continue Button */}
          <Button
            onClick={handleContinue}
            disabled={
              !userName || 
              userName.length < 3 || 
              usernameStatus.available !== true || 
              loading ||
              !userProfile
            }
            className="w-full bg-orange-600 hover:bg-orange-700"
          >
            {loading ? 'Setting up...' : 'Continue'}
          </Button>

          {/* Info Text */}
          <p className="text-xs text-center text-gray-500 dark:text-gray-400">
            You can complete your profile in the next step
          </p>
        </div>
      </div>
    </div>
  );
};

export default SetupUsername;
