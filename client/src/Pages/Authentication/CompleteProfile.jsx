import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import PhoneInput, { isValidPhoneNumber, parsePhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import axios from 'axios';
import { API_ENDPOINTS } from '@/config/api';

const CompleteProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [phone, setPhone] = useState('');
  const [phoneCountry, setPhoneCountry] = useState('IN');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    if (phone) {
      try {
        const parsedPhone = parsePhoneNumber(phone);
        if (parsedPhone && parsedPhone.country) {
          setPhoneCountry(parsedPhone.country);
        }
      } catch (err) {
        console.error("Error parsing phone:", err);
      }
    }
  }, [phone]);

  const handleSkip = () => {
    // Navigate to your main page (choose one):
    navigate('/setup-username');  
    OR
    navigate('/send');  // ✅ Send file page
  };

  const handleComplete = async () => {
    // Phone is optional now
    if (phone && !isValidPhoneNumber(phone)) {
      setError('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      
      // Prepare update data (only if phone is provided)
      const updateData = {};
      if (phone) {
        updateData.phone = phone;
        updateData.phoneCountry = phoneCountry;
      }

      const res = await axios.put(
        API_ENDPOINTS.PROFILE.UPDATE,
        updateData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (res.data.success) {
        // Navigate to main page after successful update
        navigate('/setup-username', {  
          state: { 
            message: phone 
              ? 'Welcome! Profile updated successfully!' 
              : 'Welcome! You can complete your profile later.' 
          }
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Welcome! 🎉
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {location.state?.message || 'Your account is ready! Add your phone number (optional)'}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              Phone Number <span className="text-gray-400">(Optional)</span>
            </label>
            <PhoneInput
              international
              defaultCountry="IN"
              value={phone}
              onChange={setPhone}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              You can add this later in your profile settings
            </p>
          </div>

          {error && (
            <div className="p-2 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <Button
              variant="outline"
              onClick={handleSkip}
              className="flex-1"
              disabled={loading}
            >
              Skip for Now
            </Button>
            <Button
              onClick={handleComplete}
              disabled={loading}
              className="flex-1 bg-orange-600 hover:bg-orange-700"
            >
              {loading ? 'Saving...' : phone ? 'Save & Continue' : 'Continue'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfile;
