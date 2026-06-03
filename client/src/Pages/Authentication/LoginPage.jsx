import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { MailIcon, Eye, EyeOff, InfoIcon, Check } from "lucide-react";
import { FaGoogle, FaGithub } from 'react-icons/fa';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { API_ENDPOINTS } from "@/config/api";

const LoginPage = () => {
    const navigate = useNavigate();
    const [loginMethod, setLoginMethod] = useState("password");
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [otp, setOtp] = useState('');
    const [otpSend, setOtpSend] = useState(false);
    const [success, setSuccess] = useState('');
// Handle Existing User
    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!email || !password) {
            setError('Please fill in all fields');
            setLoading(false);
            return;
        }

        if (password.length < 8) {
            setError('Password must be at least 8 characters');
            setLoading(false);
            return;
        }

        try {
            const res = await axios.post(API_ENDPOINTS.AUTH.LOGIN, {
                email,
                password,
            }, {
                withCredentials: true,
            });

            if (res.data.success) {
                if (res.data.token) {
                    localStorage.setItem('token', res.data.token);
                }
                navigate('/');
            } else {
                setError(res.data.message || 'Login failed');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Handle OTP send 

    const handleOtp = async () => {
        setError('');
        setSuccess('');
        setLoading(true);

        if (!email) {
            setError('Please enter Email');
            setLoading(false);
            return;
        }

        try {
            const res = await axios.post(API_ENDPOINTS.AUTH.LOGIN, {
                email,
                action: 'send-otp'
            }, {
                withCredentials: true,
            });

            if (res.data.success) {
                setOtpSend(true);
                setSuccess('OTP sent to your email');
            } else {
                setError(res.data.message);
            }
        } catch (err) {
            console.error('Error : ', err);
            setError(err.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };
// Check OTP
    const handleVerifyOTP = async () => {
        setError('');
        setSuccess('');
        setLoading(true);

        if (!email || !otp) {
            setError('Fill the details');
            setLoading(false);
            return;
        }

        if (otp.length !== 6) {
            setError("Enter valid OTP");
            setLoading(false);
            return;
        }

        try {
            const res = await axios.post(API_ENDPOINTS.AUTH.LOGIN, {
                email,
                otp
            }, {
                withCredentials: true,
            });

            if (res.data.success) {
                if (res.data.token) {
                    localStorage.setItem('token', res.data.token);
                }
                navigate('/');
            } else {
                setError(res.data.message || 'Invalid OTP');
            }
        } catch (err) {
            console.error('verify otp :', err);
            setError(err.response?.data?.message || 'Invalid OTP');
        } finally {
            setLoading(false);
        }
    };

    // Handle OAUTH Login
    const handleSocialLogin = (provider) => {
        const oauthUrls = {
            'google': API_ENDPOINTS.AUTH.GOOGLE,
            'github': API_ENDPOINTS.AUTH.GITHUB,
        };

        const url = oauthUrls[provider];

        if (!url || url.includes('undefined')) {
            setError('Configuration error. Please try again.');
            console.error('Invalid OAuth URL:', url);
            return;
        }

        window.location.href = url;
    };

    return (
        <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <div className="w-full max-w-md mx-auto p-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl shadow-gray-900/10 dark:shadow-gray-900/50">
                <div className="w-full">

                    {/* Header */}
                    <div className="mb-6">
                        <p className="text-gray-900 dark:text-white font-bold text-2xl mb-2">Sign In !</p>
                        <hr className="bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent h-px border-0" />
                    </div>

                    {/* Email / password / otp */}
                    <div className="w-full">
                        <div>
                            <InputGroup>
                                <InputGroupInput
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                <InputGroupAddon>
                                    <MailIcon />
                                </InputGroupAddon>
                            </InputGroup>
                        </div>
                        <br />
                        {loginMethod === "password" ? (
                            <div>
                                <InputGroup>
                                    <InputGroupInput
                                        placeholder="Enter password"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                    <InputGroupAddon align="inline-end">
                                        {password.length > 0 && password.length < 8 && (
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <InputGroupButton
                                                        variant="ghost"
                                                        aria-label="Info"
                                                        size="icon-xs"
                                                        type="button"
                                                    >
                                                        <InfoIcon />
                                                    </InputGroupButton>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Password must be at least 8 characters</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        )}
                                        {password.length > 0 && (
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <InputGroupButton
                                                        variant="ghost"
                                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                                        size="icon-xs"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        type="button"
                                                    >
                                                        {showPassword ? <EyeOff /> : <Eye />}
                                                    </InputGroupButton>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>{showPassword ? "Hide password" : "Show password"}</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        )}
                                    </InputGroupAddon>
                                </InputGroup>
                                <br />
                                <div className="w-full flex flex-row justify-between items-center">
                                    <Button
                                        variant="outline"
                                        onClick={() => setLoginMethod("otp")}
                                    >
                                        Login with OTP
                                    </Button>
                                    <Button
                                        onClick={handleLogin}
                                        disabled={loading || !email || password.length < 8}
                                        className="bg-orange-600 hover:bg-orange-700"
                                    >
                                        {loading ? "Logging in..." : "Login"}
                                    </Button>
                                </div>
                                {error && (
                                    <div className="mt-2 p-2 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
                                        {error}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div>
                                {!otpSend ? (
                                    <Button
                                        onClick={handleOtp}
                                        disabled={loading || !email}
                                        className="w-full mb-4"
                                    >
                                        {loading ? "Sending..." : "Send OTP"}
                                    </Button>
                                ) : (
                                    <>
                                        <InputGroup>
                                            <InputGroupInput
                                                placeholder="Enter 6-digit OTP"
                                                value={otp}
                                                onChange={(e) => setOtp(e.target.value)}
                                                maxLength={6}
                                                type="text"
                                            />
                                            <InputGroupAddon align="inline-end">
                                                {otp.length === 6
                                                    ? <Check className="text-green-500" />
                                                    : <InfoIcon />
                                                }
                                            </InputGroupAddon>
                                        </InputGroup>
                                        <br />
                                        <div className="w-full flex flex-row justify-between items-center gap-2">
                                            <Button
                                                onClick={handleOtp}
                                                variant="outline"
                                                disabled={loading}
                                            >
                                                Resend OTP
                                            </Button>
                                            <Button
                                                onClick={handleVerifyOTP}
                                                disabled={loading || otp.length !== 6}
                                                className="bg-orange-600 hover:bg-orange-700"
                                            >
                                                {loading ? "Verifying..." : "Verify & Login"}
                                            </Button>
                                        </div>
                                    </>
                                )}
                                <br />
                                <Button
                                    onClick={() => {
                                        setLoginMethod("password");
                                        setOtpSend(false);
                                        setOtp('');
                                        setError('');
                                        setSuccess('');
                                    }}
                                    variant="ghost"
                                    className="w-full"
                                >
                                    Login with Password
                                </Button>
                            </div>
                        )}

                        {/* Success message */}
                        {success && (
                            <div className="mt-2 p-2 bg-green-100 border border-green-400 text-green-700 rounded text-sm">
                                {success}
                            </div>
                        )}

                        {/* Error message (OTP section) */}
                        {loginMethod === "otp" && error && (
                            <div className="mt-2 p-2 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
                                {error}
                            </div>
                        )}
                    </div>

                    {/*OAUTH Login Option*/}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                                Or continue with
                            </span>
                        </div>
                    </div>

                    {/* Auth Button */}
                    <div className="flex flex-col gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleSocialLogin('google')}
                            className="w-full flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            <FaGoogle className="text-red-500 w-5 h-5" />
                            <span>Continue with Google</span>
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleSocialLogin('github')}
                            className="w-full flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            <FaGithub className="text-gray-800 dark:text-gray-200 w-5 h-5" />
                            <span>Continue with GitHub</span>
                        </Button>
                    </div>

                    {/*  Create Account */}
                    <div className="w-full flex flex-col gap-2 mt-6">
                        <h6><i>If not registered Create Account!</i></h6>
                        <Button
                            className="bg-orange-600 hover:bg-orange-700"
                            onClick={() => navigate('/register')}
                        >
                            Create Account
                        </Button>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default LoginPage;

