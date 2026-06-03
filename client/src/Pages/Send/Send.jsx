import DemoDrop from "@/components/othercomp/DemoDrop";
import DropDown from "@/components/othercomp/Dropdown";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import React, { useState, useEffect } from "react";
import { MailIcon } from "lucide-react";
import axios from "axios";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { API_ENDPOINTS } from "@/config/api";

const SendMainPage = () => {

    const [dropdownUploaded, setDropdownUploaded] = useState(false);
    const [demoDropUploaded, setDemoDropUploaded] = useState(false);
    const [mainfileUrl, setMainfileUrl] = useState("");
    const [demofileUrl, setDemofileUrl] = useState("");
    const [mainfilePublicId, setMainfilePublicId] = useState("");
    const [mainfileSize, setMainfileSize] = useState(0);
    const [paymentId, setPaymentId] = useState("");
    const [amount, setAmount] = useState("");
    const [timer, setTimer] = useState("");
    const [receiverEmails, setReceiverEmails] = useState([""]);
    const [paymentDetails, setPaymentDetails] = useState(false);
    const [currentStep, setCurrentStep] = useState("upload"); // upload , payment , send
    const [loading, setLoading] = useState(false);
    const [userProfile, setUserProfile] = useState(null);
    const [fetchingProfile, setFetchingProfile] = useState(false);
    const [availablePaymentMethods, setAvailablePaymentMethods] = useState([]);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
    const bothUploaded = dropdownUploaded && demoDropUploaded;
    const [sendMode, setSendMode] = useState('private');


    const addEmailField = () => {
        if (receiverEmails.length < 10) {
            setReceiverEmails([...receiverEmails, ""]);
        }
    };

    const removeEmailField = (index) => {
        setReceiverEmails(receiverEmails.filter((_, i) => i !== index));
    };

    const updateEmail = (index, value) => {
        const updated = [...receiverEmails];
        updated[index] = value;
        setReceiverEmails(updated);
    };

    // Restore both files from localStorage 
    useEffect(() => {
        // Restore files 
        const restoreFile = (key, setUrl, setPublicId, setSize, setUploaded) => {
            const saved = localStorage.getItem(key);
            if (!saved) return;
            try {
                const parsed = JSON.parse(saved);
                const ageMs = Date.now() - new Date(parsed.uploadedAt).getTime();
                if (ageMs < 24 * 60 * 60 * 1000) {
                    setUrl(parsed.url);
                    if (setPublicId) setPublicId(parsed.publicId);
                    if (setSize) setSize(parsed.fileSize);
                    setUploaded(true);
                } else {
                    localStorage.removeItem(key);
                }
            } catch {
                localStorage.removeItem(key);
            }
        };

        restoreFile("vaultsend_mainfile", setMainfileUrl, setMainfilePublicId, setMainfileSize, setDropdownUploaded);
        restoreFile("vaultsend_demofile", setDemofileUrl, null, null, setDemoDropUploaded);

        // Restore form fields 
        const savedForm = localStorage.getItem("vaultsend_formstate");
        if (savedForm) {
            try {
                const f = JSON.parse(savedForm);
                if (f.amount) setAmount(f.amount);
                if (f.timer) setTimer(f.timer);
                if (f.receiverEmails) setReceiverEmails(f.receiverEmails);
                if (f.paymentId) setPaymentId(f.paymentId);
                if (f.currentStep) setCurrentStep(f.currentStep);
                if (f.sendMode) setSendMode(f.sendMode);
            } catch {
                localStorage.removeItem("vaultsend_formstate");
            }
        }
    }, []); 


    // Persist form fields on every change 
    useEffect(() => {
        const formState = { amount, timer, receiverEmails, paymentId, currentStep, sendMode };
        localStorage.setItem("vaultsend_formstate", JSON.stringify(formState));
    }, [amount, timer, receiverEmails, paymentId, currentStep, sendMode]);

    const handleMainSubmit = () => {
        if (bothUploaded) {
            // console.log('Both files uploaded successfully!');
            // console.log('MainFile URL:', mainfileUrl);
            // console.log('DemoFile URL:', demofileUrl);
            setCurrentStep("payment");
        }
    };

    const formatPaymentMethodDisplay = (method) => {
        const typeLabel = method.type.toUpperCase();
        let details = '';

        if (method.type === 'upi') {
            details = method.details.upiId;
        } else if (method.type === 'card') {
            details = `${method.details.cardHolderName || 'Card'} - ${method.details.cardNumber}`;
        } else if (method.type === 'bank') {
            details = `${method.details.bankName || 'Bank'} - ${method.details.accountNumber}`;
        }

        return `${typeLabel}: ${details}${method.isPrimary ? ' ⭐ Primary' : ''}`;
    };

    const formatPaymentIdWithAllDetails = (method) => {
        if (!method || !method.details) return '';

        let detailsString = '';

        if (method.type === 'upi') {
            detailsString = `UPI ID: ${method.details.upiId}`;
            if (method.details.upiName) {
                detailsString += ` | Name: ${method.details.upiName}`;
            }
        } else if (method.type === 'card') {
            const details = [];
            if (method.details.cardHolderName) details.push(`Holder: ${method.details.cardHolderName}`);
            if (method.details.cardNumber) details.push(`Card: ${method.details.cardNumber}`);
            if (method.details.expiryDate) details.push(`Expiry: ${method.details.expiryDate}`);
            if (method.details.cvv) details.push(`CVV: ${method.details.cvv}`);
            detailsString = details.join(' | ');
        } else if (method.type === 'bank') {
            const details = [];
            if (method.details.bankName) details.push(`Bank: ${method.details.bankName}`);
            if (method.details.accountHolderName) details.push(`Holder: ${method.details.accountHolderName}`);
            if (method.details.accountNumber) details.push(`A/C: ${method.details.accountNumber}`);
            if (method.details.ifscCode) details.push(`IFSC: ${method.details.ifscCode}`);
            detailsString = details.join(' | ');
        }

        return detailsString;
    };


    const handlePaymentMethodChange = (e) => {
        const methodIndex = parseInt(e.target.value);
        const method = availablePaymentMethods[methodIndex];
        setSelectedPaymentMethod(method);

        const paymentValue = formatPaymentIdWithAllDetails(method);

        setPaymentId(paymentValue);
        // console.log("Payment method changed to:", method.type, paymentValue);
    };



    useEffect(() => {
        const fetchUserProfile = async () => {
            if (paymentDetails) {
                try {
                    setFetchingProfile(true);
                    const token = localStorage.getItem("token");

                    if (!token) {
                        // console.log("❌ No token found");
                        alert("Please login first");
                        setPaymentDetails(false);
                        setFetchingProfile(false);
                        return;
                    }


                    const response = await axios.get(
                        API_ENDPOINTS.PROFILE.GET,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    );


                    if (!response.data.success) {
                        alert("Failed to fetch profile data");
                        setPaymentDetails(false);
                        setFetchingProfile(false);
                        return;
                    }

                    setUserProfile(response.data.user);
                    const paymentMethodsArray = response.data.user.paymentMethods;

                    if (!paymentMethodsArray || !Array.isArray(paymentMethodsArray)) {
                        // console.log("❌ Invalid payment methods data");
                        alert("Invalid payment methods data. Please update your profile.");
                        setPaymentDetails(false);
                        setFetchingProfile(false);
                        return;
                    }

                    if (paymentMethodsArray.length === 0) {
                        // console.log("❌ No payment methods");
                        alert("No payment methods found. Please add payment method in profile first.");
                        setPaymentDetails(false);
                        setFetchingProfile(false);
                        return;
                    }

                    // console.log("✅ Setting available payment methods:", paymentMethodsArray);
                    setAvailablePaymentMethods(paymentMethodsArray);

                    const primaryMethod = paymentMethodsArray.find(method => method.isPrimary) || paymentMethodsArray[0];

                    // console.log("✅ Primary Method:", primaryMethod);
                    setSelectedPaymentMethod(primaryMethod);

                    if (!primaryMethod.type || !primaryMethod.details) {
                        // console.log("❌ Invalid payment method structure:", primaryMethod);
                        alert("Invalid payment method structure. Please re-add your payment method in profile.");
                        setPaymentDetails(false);
                        setFetchingProfile(false);
                        return;
                    }

                    let paymentValue = formatPaymentIdWithAllDetails(primaryMethod);


                    if (!paymentValue || paymentValue.trim() === '') {
                        // console.log("❌ Payment value is empty");
                        alert("Payment method found but no details available. Please update your profile.");
                        setPaymentDetails(false);
                        setFetchingProfile(false);
                        return;
                    }

                    setPaymentId(paymentValue);

                } catch (error) {

                    let errorMessage = "Failed to fetch payment details";

                    if (error.response) {
                        if (error.response.status === 401) {
                            errorMessage = "Session expired. Please login again.";
                        } else if (error.response.status === 404) {
                            errorMessage = "Profile not found. Please complete your profile first.";
                        } else if (error.response.data?.message) {
                            errorMessage = error.response.data.message;
                        }
                    } else if (error.request) {
                        errorMessage = "Cannot connect to server. Please check your internet connection.";
                    } else {
                        errorMessage = error.message || "Unknown error occurred";
                    }

                    alert(errorMessage);
                    setPaymentDetails(false);
                } finally {
                    setFetchingProfile(false);
                }
            } else {
            }
        };

        fetchUserProfile();
    }, [paymentDetails]);

    useEffect(() => {
        if (!paymentDetails) {
            setUserProfile(null);
            setAvailablePaymentMethods([]);
            setSelectedPaymentMethod(null);
        }
    }, [paymentDetails]);


    useEffect(() => {
        if (!paymentDetails) {
            setUserProfile(null);
            setAvailablePaymentMethods([]);
            setSelectedPaymentMethod(null);
        }
    }, [paymentDetails]);
    const handlePaymentSubmit = () => {
        if (!amount || amount <= 0) {
            alert("Please enter a valid amount");
            return;
        }

        if (!paymentId || paymentId.trim() === "") {
            alert("Please enter a payment ID or use saved from profile");
            return;
        }

        setCurrentStep("send");
    };

    useEffect(() => {
        if (sendMode === "public") {
            setTimer("");
            setReceiverEmails([""]);
        }
    }, [sendMode]);


    const handleFinalSubmit = async () => {
        try {
            if (sendMode === "private" && !timer) {
                alert("Please enter timer");
                return;
            }

            if (sendMode === "private") {
                const validEmails = receiverEmails.filter((e) => e.trim() !== "");
                if (validEmails.length === 0) {
                    alert("Please enter at least one receiver email");
                    return;
                }
            }

            if (!paymentId || paymentId.trim() === "") {
                alert("Please provide a payment ID");
                return;
            }

            setLoading(true);

            const token = localStorage.getItem("token");
            let paymentMethodsToSend = {};

            if (userProfile && availablePaymentMethods && availablePaymentMethods.length > 0) {
                availablePaymentMethods.forEach((method) => {
                    if (method.type === "upi") {
                        paymentMethodsToSend.upi = formatPaymentIdWithAllDetails(method);
                    } else if (method.type === "card") {
                        paymentMethodsToSend.card = formatPaymentIdWithAllDetails(method);
                    } else if (method.type === "bank") {
                        paymentMethodsToSend.bank = formatPaymentIdWithAllDetails(method);
                    }
                });
            } else if (paymentId && paymentId.trim() !== "") {
                paymentMethodsToSend.upi = paymentId;
            } else {
                alert("No payment details available");
                setLoading(false);
                return;
            }

            if (Object.keys(paymentMethodsToSend).length === 0) {
                alert("No payment details available");
                setLoading(false);
                return;
            }

            const payload = {
                mainfileUrl,
                demofileUrl,
                paymentMethods: paymentMethodsToSend,
                amount: Number(amount),
                mainfilePublicId,
                mainfileSize,
                sendMode,
                receiver_emails:
                    sendMode === "private"
                        ? receiverEmails.filter((e) => e.trim() !== "")
                        : [],
            };

            if (sendMode === "private") {
                payload.timer = Number(timer);
            }

            const response = await axios.post(
                API_ENDPOINTS.UPLOAD.CREATE_SEND,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                alert(
                    sendMode === "public"
                        ? "File listed publicly successfully!"
                        : `Files sent successfully! Receiver will get an email with your payment ID: ${paymentId}. They need to pay ₹${amount} to access the files.`
                );
                handleReset();
            }
        } catch (error) {
            console.error("Error submitting:", error.message);
            alert(error.response?.data?.message || "Failed to submit. Please try again.");
        } finally {
            setLoading(false);
        }
    };
    const handleReset = () => {
        localStorage.removeItem('vaultsend_mainfile');
        localStorage.removeItem('vaultsend_demofile');
        localStorage.removeItem('vaultsend_formstate');
        setDropdownUploaded(false);
        setDemoDropUploaded(false);
        setMainfileUrl("");
        setDemofileUrl("");
        setMainfilePublicId(""),
            setMainfileSize(0);
        setPaymentId("");
        setAmount("");
        setTimer("");
        setReceiverEmails([""]);
        setSendMode('private');
        setPaymentDetails(false);
        setCurrentStep("upload");
        setAvailablePaymentMethods([]); 
        setSelectedPaymentMethod(null); 
        setUserProfile(null);
        setFetchingProfile(false);
    };

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-100 via-white to-orange-100 justify-center items-center p-4">
            <div className="flex flex-col w-full max-w-2xl">
                <p className="font-bold text-blue-950 text-3xl text-center mb-8">
                    Send File Anywhere And Give Access Instantly After Payment
                </p>

                {/* Step 1: File Upload */}
                {currentStep === "upload" && (
                    <div>
                        <p className="font-bold text-2xl mb-4">File Share</p>

                        <div className="w-full max-w-md mx-auto mb-4 bg-white dark:bg-gray-800 border border-gray-200 rounded-xl shadow-2xl shadow-gray-900/10 dark:shadow-gray-900/50 p-4">
                            <p className="font-semibold mb-2">Main File (ZIP or Normal)</p>
                            <DropDown
                                onUploadSuccess={(data) => {
                                    setDropdownUploaded(true);
                                    setMainfileUrl(data.url);
                                    setMainfilePublicId(data.publicId);
                                    setMainfileSize(data.fileSize);
                                    localStorage.setItem("vaultsend_mainfile", JSON.stringify(data));
                                }}
                                onReset={() => {
                                    setDropdownUploaded(false);
                                    setMainfileUrl("");
                                    setMainfilePublicId("");
                                    setMainfileSize(0);
                                    localStorage.removeItem('vaultsend_mainfile');
                                }}
                            />
                            {dropdownUploaded && (
                                <div className="flex items-center gap-2 text-green-600 mt-2">
                                    <span className="text-2xl">✅</span>
                                    <span className="font-medium">Upload Complete</span>
                                </div>
                            )}
                        </div>

                        <div className="w-full max-w-md mx-auto mb-4 bg-white dark:bg-gray-800 border border-gray-200 rounded-2xl shadow-2xl shadow-gray-900/10 dark:shadow-gray-900/50 p-4">
                            <p className="font-semibold mb-2">Demo File (Image or Video)</p>
                            <DemoDrop
                                onUploadSuccess={(data) => {
                                    setDemoDropUploaded(true);
                                    setDemofileUrl(data.url);
                                    localStorage.setItem("vaultsend_demofile", JSON.stringify(data));
                                }}
                                onReset={() => {
                                    setDemoDropUploaded(false);
                                    setDemofileUrl("");
                                    localStorage.removeItem('vaultsend_demofile');
                                }}
                            />
                            {demoDropUploaded && (
                                <div className="flex items-center gap-2 text-green-600 mt-2">
                                    <span className="text-2xl">✅</span>
                                    <span className="font-medium">Upload Complete</span>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-4 justify-center">
                            <Button
                                className="bg-orange-500 hover:bg-orange-600 text-gray-100"
                                onClick={handleMainSubmit}
                                disabled={!bothUploaded}
                                size="lg"
                            >
                                {bothUploaded ? 'Next: Payment Details' : 'Upload Both Files First'}
                            </Button>

                            {bothUploaded && (
                                <Button
                                    onClick={handleReset}
                                    variant="outline"
                                    size="lg"
                                >
                                    Reset All
                                </Button>
                            )}
                        </div>

                        <div className="text-center text-sm text-muted-foreground mt-4">
                            Status: {dropdownUploaded ? '✅' : '⏳'} Main File | {demoDropUploaded ? '✅' : '⏳'} Demo File
                        </div>
                    </div>
                )}

                {/* Step 2: Payment Details */}
                {currentStep === "payment" && (
                    <div className="flex flex-col justify-center w-full max-w-md mx-auto">
                        <p className="font-bold text-2xl mb-4">Payment Details</p>

                        <div className="space-y-4">
                            {/* Payment ID Input */}
                            <div>
                                <Label className="text-sm font-medium mb-2">
                                    Your Payment ID (for receiving payment)
                                </Label>
                                <InputGroup>
                                    <InputGroupInput
                                        placeholder="Enter your payment ID"
                                        type="text"
                                        value={paymentId}
                                        onChange={(e) => setPaymentId(e.target.value)}
                                        disabled={paymentDetails || fetchingProfile}
                                    />
                                </InputGroup>
                            </div>

                            {/* Checkbox */}
                            <div>
                                <Label className="max-w-md mx-auto hover:bg-accent/50 flex items-center gap-3 rounded-lg border p-3 has-[[aria-checked=true]]:border-blue-600 has-[[aria-checked=true]]:bg-blue-50 dark:has-[[aria-checked=true]]:border-blue-900 dark:has-[[aria-checked=true]]:bg-blue-950">
                                    <Checkbox
                                        id="toggle-payment"
                                        checked={paymentDetails}
                                        onCheckedChange={(checked) => setPaymentDetails(checked)}
                                        disabled={fetchingProfile}
                                        className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700"
                                    />
                                    <div className="grid gap-1.5 font-normal">
                                        <p className="text-sm leading-none font-medium">
                                            {fetchingProfile
                                                ? "Loading payment details..."
                                                : "Use saved Payment Method from profile"}
                                        </p>
                                        {userProfile && availablePaymentMethods.length > 0 && (
                                            <p className="text-xs text-green-600 font-semibold">
                                                ✓ Found {availablePaymentMethods.length} payment method(s)
                                            </p>
                                        )}
                                    </div>
                                </Label>
                            </div>

                            {/* Payment Method Selector  */}
                            {paymentDetails && availablePaymentMethods.length > 1 && (
                                <div>
                                    <Label className="text-sm font-medium mb-2">
                                        Select Payment Method
                                    </Label>
                                    <select
                                        className="w-full p-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        onChange={handlePaymentMethodChange}
                                        value={availablePaymentMethods.indexOf(selectedPaymentMethod)}
                                    >
                                        {availablePaymentMethods.map((method, index) => (
                                            <option key={index} value={index}>
                                                {formatPaymentMethodDisplay(method)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Amount */}
                            <div>
                                <Label className="text-sm font-medium mb-2">
                                    Amount to Receive
                                </Label>
                                <InputGroup>
                                    <InputGroupInput
                                        placeholder="Enter amount"
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        required
                                    />
                                    <InputGroupAddon>₹</InputGroupAddon>
                                </InputGroup>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-4">
                                <Button
                                    variant="outline"
                                    onClick={() => setCurrentStep("upload")}
                                    disabled={fetchingProfile}
                                >
                                    Back
                                </Button>
                                <Button
                                    className="bg-orange-500 hover:bg-orange-600 text-gray-100 flex-1"
                                    onClick={handlePaymentSubmit}
                                    disabled={!paymentId || !amount || fetchingProfile}
                                >
                                    {fetchingProfile ? "Loading..." : "Next: Send Details"}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 3: Send Details */}
                {currentStep === "send" && (
                    <div className="w-full max-w-md mx-auto flex flex-col justify-center items-center space-y-4">
                        <p className="font-bold text-2xl">Send File</p>

                        {sendMode === "private" && (
                            <div className="w-full">
                                <p className="text-sm font-medium mb-2">Timer (in hours)</p>
                                <InputGroup>
                                    <InputGroupInput
                                        type="number"
                                        placeholder="Enter hours (e.g., 24)"
                                        value={timer}
                                        onChange={(e) => setTimer(e.target.value)}
                                        required={sendMode === "private"}
                                    />
                                    <InputGroupAddon>hrs</InputGroupAddon>
                                </InputGroup>
                            </div>
                        )}
                        {/* Mode Selector */}
                        <div className="flex gap-4 mb-4">
                            <button
                                onClick={() => setSendMode("private")}
                                className={`flex-1 p-3 rounded-xl border-2 font-semibold ${sendMode === "private" ? "border-orange-500 bg-orange-50" : "border-gray-200"
                                    }`}
                            >
                                🔒 Private (specific emails)
                            </button>
                            <button
                                onClick={() => setSendMode("public")}
                                className={`flex-1 p-3 rounded-xl border-2 font-semibold ${sendMode === "public" ? "border-orange-500 bg-orange-50" : "border-gray-200"
                                    }`}
                            >
                                🌐 Public (anyone on profile)
                            </button>
                        </div>

                        {/* Multiple email inputs - private mode only */}
                        {sendMode === "private" && (
                            <div className="space-y-2 w-full">
                                <p className="text-sm font-medium">Receiver Emails (max 10)</p>
                                {receiverEmails.map((email, index) => (
                                    <div key={index} className="flex gap-2">
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => updateEmail(index, e.target.value)}
                                            placeholder={`Receiver ${index + 1} email`}
                                            className="flex-1 border rounded-lg px-3 py-2"
                                        />
                                        {receiverEmails.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeEmailField(index)}
                                                className="text-red-500 px-2"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>
                                ))}
                                {receiverEmails.length < 10 && (
                                    <button
                                        type="button"
                                        onClick={addEmailField}
                                        className="text-orange-600 text-sm font-semibold"
                                    >
                                        + Add another receiver
                                    </button>
                                )}
                            </div>
                        )}

                        <div className="flex gap-4 w-full">
                            <Button
                                variant="outline"
                                onClick={() => setCurrentStep("payment")}
                                disabled={loading}
                            >
                                Back
                            </Button>

                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button
                                        className="bg-orange-500 hover:bg-orange-600 flex-1"
                                        disabled={
                                            loading ||
                                            (sendMode === "private" && !timer) ||
                                            (sendMode === "private" &&
                                                receiverEmails.filter((e) => e.trim() !== "").length === 0)
                                        }
                                    >
                                        {loading ? "Sending..." : "Send File"}
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Confirm Send</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            {sendMode === "private"
                                                ? `Your file will be automatically deleted after ${timer} hours from the platform. The receiver will get an email with access link.`
                                                : "Your file will be listed publicly on your profile. People can view the listing and payment details from there."}
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={handleFinalSubmit}
                                            disabled={loading}
                                        >
                                            {loading ? "Sending..." : "Confirm & Send"}
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SendMainPage;
