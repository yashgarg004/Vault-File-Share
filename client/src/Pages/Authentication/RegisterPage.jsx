import React, { useState, useEffect } from "react";
import axios from "axios";
import {
    MailIcon, Check, Eye, EyeOff, InfoIcon, User,
    Upload, ShieldCheck, Phone, RefreshCw, CheckCircle2,
    Lock, UserCheck, ArrowLeft, ArrowRight
} from "lucide-react";
import { FaGoogle, FaGithub } from "react-icons/fa";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import {
    InputGroup, InputGroupAddon,
    InputGroupButton, InputGroupInput
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { API_ENDPOINTS } from "@/config/api";
import { useNavigate, Link } from "react-router-dom";
import PhoneInput, { parsePhoneNumber, isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { Country } from "country-state-city";

// ─── step indicator ──────────────────────────────────────────────────────────
const STEPS = [
    { id: 1, label: "Verify Email", icon: <MailIcon className="w-3.5 h-3.5" /> },
    { id: 2, label: "Create Password", icon: <Lock className="w-3.5 h-3.5" /> },
];

const StepIndicator = ({ current }) => (
    <div className="flex items-center gap-2 mb-6">
        {STEPS.map((step, i) => {
            const done = current > step.id;
            const active = current === step.id;
            return (
                <React.Fragment key={step.id}>
                    <div className="flex items-center gap-1.5">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center
                                         text-xs font-bold border transition-all duration-300
                                         ${done ? "bg-green-100 border-green-400 text-green-600 dark:bg-green-900/30 dark:border-green-500/50 dark:text-green-400"
                                : active ? "bg-orange-100 border-orange-400 text-orange-600 dark:bg-orange-900/30 dark:border-orange-500/50 dark:text-orange-400"
                                    : "bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500"}`}>
                            {done ? <Check className="w-3.5 h-3.5" /> : step.icon}
                        </div>
                        <span className={`text-xs font-medium hidden sm:block transition-colors
                                          ${done ? "text-green-600 dark:text-green-400"
                                : active ? "text-gray-900 dark:text-white"
                                    : "text-gray-400 dark:text-gray-500"}`}>
                            {step.label}
                        </span>
                    </div>
                    {i < STEPS.length - 1 && (
                        <div className={`flex-1 h-px rounded-full transition-all duration-500
                                         ${done ? "bg-green-400" : "bg-gray-200 dark:bg-gray-700"}`} />
                    )}
                </React.Fragment>
            );
        })}
    </div>
);

const RegisterPage = () => {
    const navigate = useNavigate();

    const [userName, setUsername] = useState("");
    const [usernameStatus, setUsernameStatus] = useState({ checking: false, available: null, message: "" });
    const [password, setPassword] = useState("");
    const [repassword, setRepassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showRePassword, setShowRePassword] = useState(false);
    const [email, setEmail] = useState("");
    const [verificationCode, setVerificationCode] = useState("");
    const [isVerifying, setIsVerifying] = useState(false);
    const [isCodeSent, setIsCodeSent] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [isCodeVerify, setIsCodeVerify] = useState("code");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [phone, setPhone] = useState("");
    const [phoneCountry, setPhoneCountry] = useState("IN");

    useEffect(() => {
        if (!userName || userName.length < 3 || isEmailVerified) {
            setUsernameStatus({ checking: false, available: null, message: "" });
            return;
        }
        const timer = setTimeout(() => checkUsernameAvailability(userName), 500);
        return () => clearTimeout(timer);
    }, [userName, isEmailVerified]);

    useEffect(() => {
        if (phone) {
            try {
                const parsed = parsePhoneNumber(phone);
                if (parsed?.country) setPhoneCountry(parsed.country);
            } catch (err) { console.error("Error parsing phone:", err); }
        }
    }, [phone]);

// Handle Existing User
    const checkUsernameAvailability = async (usernameValue) => {
        setUsernameStatus({ checking: true, available: null, message: "" });
        try {
            const res = await axios.post(
                API_ENDPOINTS.AUTH.REGISTER,
                { userName: usernameValue, action: "check-username" },
                { withCredentials: true }
            );
            setUsernameStatus({ checking: false, available: res.data.available, message: res.data.message });
        } catch (err) {
            setUsernameStatus({ checking: false, available: null, message: "Error checking userName" });
        }
    };

    const handleSendCode = async () => {
        if (!email.trim()) { setError("Please enter your email"); return; }
        if (!userName.trim() || userName.length < 3) { setError("Please enter a valid userName (3-20 characters)"); return; }
        if (usernameStatus.available === false) { setError("Username is already taken. Please choose another one."); return; }
        if (!phone) { setError("Please Enter your Phone Number"); return; }
        if (!isValidPhoneNumber(phone)) { setError("Please enter Valid Phone Number"); return; }
        setError(""); setSuccess(""); setLoading(true);
        try {
            const res = await axios.post(API_ENDPOINTS.AUTH.REGISTER, { email, userName, action: "send-otp" }, { withCredentials: true });
            if (res.data.success) { setIsCodeSent(true); setIsVerifying(true); setSuccess("Verification code sent! Check your email."); }
            else { setError(res.data.message || "Failed to send code"); }
        } catch (err) { setError(err.response?.data?.message || "Failed to send verification code"); }
        finally { setLoading(false); }
    };

    const getCountryName = () => {
        if (phoneCountry) {
            const country = Country.getAllCountries().find(c => c.isoCode === phoneCountry);
            return country ? country.name : "";
        }
        return "";
    };
// verify otp
    const handleVerifyCode = async () => {
        if (verificationCode.length !== 6) { setError("Please enter a valid 6-digit code"); return; }
        setError(""); setSuccess(""); setLoading(true);
        try {
            const res = await axios.post(API_ENDPOINTS.AUTH.REGISTER, { email, otp: verificationCode, action: "verify-otp" }, { withCredentials: true });
            if (res.data.success) { setIsEmailVerified(true); setIsCodeVerify("password"); setIsVerifying(false); setSuccess("Email verified! Now create your password."); }
            else { setError(res.data.message || "Invalid verification code"); }
        } catch (err) { setError(err.response?.data?.message || "Invalid or expired code"); }
        finally { setLoading(false); }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError(""); setSuccess("");
        if (!isEmailVerified) { setError("Please verify your email first"); return; }
        if (!email.trim()) { setError("Email is required"); return; }
        if (!phone || !isValidPhoneNumber(phone)) { setError("Phone Number is not Valid"); return; }
        if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
        if (password !== repassword) { setError("Passwords do not match"); return; }
        setLoading(true);
        try {
            const res = await axios.post(API_ENDPOINTS.AUTH.REGISTER, { email, password, phone, phoneCountry }, { withCredentials: true });
            if (res.data.success) {
                setSuccess("Account created successfully! Redirecting...");
                localStorage.setItem("token", res.data.token);
                localStorage.setItem("userName", res.data.user.userName);
                setTimeout(() => navigate(`/edit-profile/${res.data.user.userName}`), 1500);
            } else { setError(res.data.message || "Registration failed"); }
        } catch (err) { setError(err.response?.data?.message || "Registration failed. Please try again."); }
        finally { setLoading(false); }
    };

    // handle OAUTH login
    const handleSocialLogin = (provider) => {
        const oauthUrls = {
            google: API_ENDPOINTS.AUTH.GOOGLE,
            github: API_ENDPOINTS.AUTH.GITHUB,
        };
        const url = oauthUrls[provider];
        if (!url || url.includes("undefined")) { setError("Configuration error. Please check API settings."); return; }
        window.location.href = url;
    };

    const getStrength = (pw) => {
        if (!pw) return 0;
        let s = 0;
        if (pw.length >= 8) s++;
        if (/[A-Z]/.test(pw)) s++;
        if (/[0-9]/.test(pw)) s++;
        if (/[^A-Za-z0-9]/.test(pw)) s++;
        return s;
    };
    const strength = getStrength(password);
    const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
    const strengthColor = ['', 'bg-red-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'][strength];
    const strengthTextColor = ['', 'text-red-500', 'text-yellow-500', 'text-blue-500', 'text-green-500'][strength];

    const currentStep = isCodeVerify === "code" ? 1 : 2;

    return (
        <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-10 px-4">

            {/* Back to Home */}
            <Link to="/" className="absolute top-5 left-5">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Back</span>
                </Button>
            </Link>

            <div className="w-full max-w-md mx-auto p-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl shadow-gray-900/10 dark:shadow-gray-900/50">
                <div className="w-full">

                    {/* Header */}
                    <div className="mb-6">
                        <p className="text-gray-900 dark:text-white font-bold text-2xl mb-2">Create Account !</p>
                        <hr className="bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent h-px border-0" />
                    </div>

                    {/* Step Indicator */}
                    <StepIndicator current={currentStep} />

                    {/* Check Email , UserName */}
                    {isCodeVerify === "code" ? (
                        <div className="w-full">

                            {/* Username */}
                            <div>
                                <InputGroup>
                                    <InputGroupInput
                                        type="text"
                                        placeholder="Enter username"
                                        value={userName}
                                        onChange={(e) => setUsername(e.target.value)}
                                        disabled={isEmailVerified}
                                    />
                                    <InputGroupAddon>
                                        {usernameStatus.checking ? (
                                            <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                                        ) : usernameStatus.available === true ? (
                                            <Check className="text-green-500" />
                                        ) : usernameStatus.available === false ? (
                                            <InfoIcon className="text-red-500" />
                                        ) : (
                                            <User />
                                        )}
                                    </InputGroupAddon>
                                </InputGroup>
                                {userName.length >= 3 && usernameStatus.message && (
                                    <p className={`text-xs mt-1 pl-1 ${usernameStatus.checking ? "text-gray-500"
                                            : usernameStatus.available ? "text-green-600"
                                                : "text-red-500"}`}>
                                        {usernameStatus.checking ? "Checking availability..." : usernameStatus.message}
                                    </p>
                                )}
                                {userName.length > 0 && userName.length < 3 && (
                                    <p className="text-xs mt-1 pl-1 text-gray-500">Minimum 3 characters required</p>
                                )}
                            </div>
                            <br />

                            {/* Phone */}
                            <div>
                                <PhoneInput
                                    international
                                    defaultCountry="IN"
                                    value={phone}
                                    onChange={setPhone}
                                    disabled={isEmailVerified}
                                    className="phone-input-simple"
                                />
                                <style>{`
                                    .phone-input-simple .PhoneInputInput {
                                        flex: 1;
                                        height: 38px;
                                        padding: 0 12px;
                                        border: 1px solid rgb(209 213 219);
                                        border-radius: 6px;
                                        background: white;
                                        color: rgb(17 24 39);
                                        font-size: 14px;
                                        outline: none;
                                    }
                                    .dark .phone-input-simple .PhoneInputInput {
                                        background: rgb(31 41 55);
                                        border-color: rgb(75 85 99);
                                        color: white;
                                    }
                                    .phone-input-simple .PhoneInputCountry {
                                        margin-right: 8px;
                                    }
                                `}</style>
                                {phoneCountry && (
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 pl-1">
                                        🌍 {getCountryName()}
                                    </p>
                                )}
                            </div>
                            <br />

                            {/* Email */}
                            <div>
                                <InputGroup>
                                    <InputGroupInput
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        disabled={isEmailVerified}
                                    />
                                    <InputGroupAddon>
                                        {isEmailVerified
                                            ? <Check className="text-green-500" />
                                            : <MailIcon />}
                                    </InputGroupAddon>
                                </InputGroup>
                            </div>
                            <br />

                            {/* Send Code Button */}
                            {!isEmailVerified && (
                                <Button
                                    onClick={handleSendCode}
                                    disabled={
                                        !email.trim() || !userName.trim() || !phone ||
                                        userName.length < 3 || usernameStatus.available !== true ||
                                        loading || isEmailVerified
                                    }
                                    className="w-full bg-orange-600 hover:bg-orange-700"
                                >
                                    {loading ? "Sending..." : isCodeSent ? (
                                        <><RefreshCw className="w-4 h-4 mr-2" /> Resend Verification Code</>
                                    ) : (
                                        <><MailIcon className="w-4 h-4 mr-2" /> Send Verification Code</>
                                    )}
                                </Button>
                            )}

                            {/* OTP Entry  */}
                            {isVerifying && (
                                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg">
                                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                                        6-digit code sent to <span className="font-medium text-gray-900 dark:text-white">{email}</span>
                                    </p>
                                    <InputGroup>
                                        <InputGroupInput
                                            placeholder="Enter 6-digit OTP"
                                            value={verificationCode}
                                            onChange={(e) => setVerificationCode(e.target.value)}
                                            maxLength={6}
                                            type="text"
                                        />
                                        <InputGroupAddon align="inline-end">
                                            {verificationCode.length === 6
                                                ? <Check className="text-green-500" />
                                                : <InfoIcon />}
                                        </InputGroupAddon>
                                    </InputGroup>
                                    <br />
                                    <Button
                                        onClick={handleVerifyCode}
                                        disabled={verificationCode.length !== 6 || loading}
                                        className="w-full bg-orange-600 hover:bg-orange-700"
                                    >
                                        {loading ? "Verifying..." : (
                                            <><ShieldCheck className="w-4 h-4 mr-2" /> Verify Email</>
                                        )}
                                    </Button>
                                </div>
                            )}

                            {/* Success / Error */}
                            {success && (
                                <div className="mt-2 p-2 bg-green-100 border border-green-400 text-green-700 rounded text-sm">
                                    {success}
                                </div>
                            )}
                            {error && (
                                <div className="mt-2 p-2 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
                                    {error}
                                </div>
                            )}

                            {/* Divider */}
                            <div className="relative my-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                                        Or sign up with
                                    </span>
                                </div>
                            </div>

                            {/* OAuth Buttons */}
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

                            {/* Already have account */}
                            <div className="w-full flex flex-col gap-2 mt-6">
                                <h6><i>Already have an account?</i></h6>
                                <Button
                                    variant="outline"
                                    onClick={() => navigate('/login')}
                                >
                                    Sign In
                                </Button>
                            </div>
                        </div>
                    ) : (
                        // Create Password and check Strength
                        <div className="w-full">

                            {/* Password */}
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
                                                    <InputGroupButton variant="ghost" aria-label="Info" size="icon-xs" type="button">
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

                                {/* Strength bar */}
                                {password.length > 0 && (
                                    <div className="mt-2 space-y-1">
                                        <div className="flex gap-1">
                                            {[...Array(4)].map((_, i) => (
                                                <div key={i}
                                                    className={`h-1 flex-1 rounded-full transition-all duration-300
                                                        ${i < strength ? strengthColor : 'bg-gray-200 dark:bg-gray-700'}`}
                                                />
                                            ))}
                                        </div>
                                        <p className={`text-xs pl-1 ${strengthTextColor}`}>
                                            {strengthLabel} password
                                        </p>
                                    </div>
                                )}
                            </div>
                            <br />

                            {/* Confirm Password */}
                            <div>
                                <InputGroup>
                                    <InputGroupInput
                                        placeholder="Re-enter password"
                                        type={showRePassword ? "text" : "password"}
                                        value={repassword}
                                        onChange={(e) => setRepassword(e.target.value)}
                                    />
                                    <InputGroupAddon align="inline-end">
                                        {repassword.length > 0 && repassword.length < 8 && (
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <InputGroupButton variant="ghost" aria-label="Info" size="icon-xs" type="button">
                                                        <InfoIcon />
                                                    </InputGroupButton>
                                                </TooltipTrigger>
                                                <TooltipContent><p>Password must be at least 8 characters</p></TooltipContent>
                                            </Tooltip>
                                        )}
                                        {repassword.length > 0 && (
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <InputGroupButton
                                                        variant="ghost"
                                                        aria-label={showRePassword ? "Hide" : "Show"}
                                                        size="icon-xs"
                                                        onClick={() => setShowRePassword(!showRePassword)}
                                                        type="button"
                                                    >
                                                        {showRePassword ? <EyeOff /> : <Eye />}
                                                    </InputGroupButton>
                                                </TooltipTrigger>
                                                <TooltipContent><p>{showRePassword ? "Hide" : "Show"} password</p></TooltipContent>
                                            </Tooltip>
                                        )}
                                        {repassword.length > 0 && (
                                            repassword === password
                                                ? <Check className="text-green-500" />
                                                : <InfoIcon className="text-red-500" />
                                        )}
                                    </InputGroupAddon>
                                </InputGroup>
                                {repassword.length > 0 && (
                                    <p className={`text-xs mt-1 pl-1 ${repassword === password ? "text-green-600" : "text-red-500"}`}>
                                        {repassword === password ? "✓ Passwords match" : "✗ Passwords do not match"}
                                    </p>
                                )}
                            </div>
                            <br />

                            {/* Error / Success */}
                            {error && (
                                <div className="mb-2 p-2 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
                                    {error}
                                </div>
                            )}
                            {success && (
                                <div className="mb-2 p-2 bg-green-100 border border-green-400 text-green-700 rounded text-sm">
                                    {success}
                                </div>
                            )}

                            {/* Create Account Button */}
                            <Button
                                onClick={handleRegister}
                                disabled={
                                    password.length < 8 || repassword.length < 8 ||
                                    password !== repassword || loading
                                }
                                className="w-full bg-orange-600 hover:bg-orange-700"
                            >
                                {loading ? "Creating Account..." : (
                                    <>
                                        <ShieldCheck className="w-4 h-4 mr-2" />
                                        Create My Account
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </>
                                )}
                            </Button>

                            {/* Login link */}
                            <Button
                                variant="ghost"
                                onClick={() => navigate('/login')}
                                className="w-full mt-3"
                            >
                                Already have an account? <span className="text-orange-600 font-medium ml-1">Sign In</span>
                            </Button>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
