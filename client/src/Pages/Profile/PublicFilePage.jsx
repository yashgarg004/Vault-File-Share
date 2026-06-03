import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { User, CreditCard, Smartphone, Building2, QrCode } from "lucide-react";
import { API_ENDPOINTS, SOCKET_URL } from "@/config/api";
import { io } from "socket.io-client";
import { QRCodeCanvas } from "qrcode.react";

const PublicFilePage = () => {
    const { transactionId } = useParams();
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const isLoggedIn = !!token;

    const [file, setFile] = useState(null);
    const [userClaim, setUserClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [claiming, setClaiming] = useState(false);
    const [error, setError] = useState("");
    const [selectedPaymentType, setSelectedPaymentType] = useState("upi");
    const [showQRCode, setShowQRCode] = useState(false);

    const loadFile = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const res = await axios.get(
                API_ENDPOINTS.FILES.PUBLIC_FILE(transactionId),
                token ? { headers: { Authorization: `Bearer ${token}` } } : {}
            );
            setFile(res.data.data);
            setUserClaim(res.data.userClaim || null);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load file");
        } finally {
            setLoading(false);
        }
    }, [transactionId, token]);

    useEffect(() => {
        if (transactionId) loadFile();
    }, [transactionId, loadFile]);

    // Socket for real-time updates
    const loadFileRef = useRef(loadFile);
    useEffect(() => { loadFileRef.current = loadFile; }, [loadFile]);

    useEffect(() => {
        const socket = io(SOCKET_URL, { transports: ["websocket"], withCredentials: true });
        const handleUpdate = () => loadFileRef.current();

        socket.on("connect", () => socket.emit("join_transaction", transactionId));
        socket.on("transaction:updated", handleUpdate);
        socket.on("download:confirmed", handleUpdate);

        return () => {
            socket.off("transaction:updated", handleUpdate);
            socket.off("download:confirmed", handleUpdate);
            socket.disconnect();
        };
    }, [transactionId]);

    const handleClaimClick = () => {
        if (!isLoggedIn) {
            navigate(`/login?redirect=/public/${transactionId}`);
            return;
        }
        handleClaim();
    };

    const handleClaim = async () => {
        try {
            setClaiming(true);
            setError("");
            const res = await axios.post(
                API_ENDPOINTS.FILES.CLAIM_PUBLIC(transactionId),
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (res.data.success) {
                setUserClaim(res.data.data);
            }
        } catch (err) {
            if (err.response?.data?.requiresLogin && !isLoggedIn) {
                navigate(`/login?redirect=/public/${transactionId}`);
                return;
            }
            setError(err.response?.data?.message || "Failed to submit payment claim");
        } finally {
            setClaiming(false);
        }
    };

    const parsePaymentDetails = (str) =>
        str ? str.split("|").map(d => d.trim()) : [];

    const extractUpiId = (str) => {
        const match = str?.match(/UPI ID:\s*([^\s|]+)/i);
        return match ? match[1] : null;
    };

    const generateUpiString = (upiId, amount) =>
        upiId ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=VaultSend&am=${amount}&cu=INR&tn=Payment for file access` : "";

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-100 via-white to-orange-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4" />
                    <p className="text-gray-600">Loading file...</p>
                </div>
            </div>
        );
    }

    if (error || !file) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-100 via-white to-orange-100 p-4">
                <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-4xl">❌</span>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">File Not Found</h2>
                    <p className="text-gray-600 mb-6">{error || "This file may have been removed."}</p>
                    <Button onClick={() => navigate("/")}>Go Home</Button>
                </div>
            </div>
        );
    }

    const paymentMethods = file.paymentMethods || {};
    const isPaid = userClaim && ["claimed", "paid"].includes(userClaim.paymentStatus);
    const isApproved = userClaim?.downloadAllowed;
    const isOwnFile = String(file.sendBy?._id) === localStorage.getItem("userId");

    const paymentOptions = [
        { type: "upi",  label: "UPI Payment",   icon: <Smartphone className="text-purple-600" size={24} />, available: !!paymentMethods.upi,  description: "Pay via UPI" },
        { type: "qr",   label: "Scan QR Code",   icon: <QrCode className="text-indigo-600" size={24} />,    available: !!paymentMethods.upi,  description: "Scan and pay instantly" },
        { type: "bank", label: "Bank Transfer",  icon: <Building2 className="text-green-600" size={24} />,  available: !!paymentMethods.bank, description: "Transfer to bank account" },
        { type: "card", label: "Card Payment",   icon: <CreditCard className="text-blue-600" size={24} />,  available: !!paymentMethods.card, description: "Pay using card details" },
    ];

    const currentDetails = selectedPaymentType === "qr" ? paymentMethods.upi : paymentMethods[selectedPaymentType];

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-100 via-white to-orange-100 p-4 py-12">
            <div className="max-w-3xl mx-auto space-y-6">

                {/* Header */}
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="text-center mb-6">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-4xl">📦</span>
                        </div>
                        <h1 className="text-3xl font-bold text-gray-800 mb-2">Public File</h1>
                        <p className="text-gray-600">
                            Listed by @{file.sendBy?.userName || file.sendBy?.username || "user"}
                        </p>
                    </div>
                </div>

                {/* Seller + amount */}
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <h2 className="text-xl font-bold mb-6 text-gray-800">Seller Details</h2>
                    <div className="space-y-4">
                        <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                            <User className="text-blue-600 mt-1" size={20} />
                            <div>
                                <p className="text-sm text-gray-500">Seller Name</p>
                                <p className="font-semibold text-gray-800">{file.sendBy?.name || "A User"}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-300">
                            <CreditCard className="text-green-600 mt-1" size={20} />
                            <div>
                                <p className="text-sm text-green-700 font-semibold">Amount to Pay</p>
                                <p className="font-bold text-green-600 text-3xl">₹{file.amount}</p>
                            </div>
                        </div>

                        {file.demofile && (
                            <a href={file.demofile} target="_blank" rel="noopener noreferrer"
                                className="inline-block text-sm font-medium text-orange-600 hover:text-orange-700">
                                Preview Demo File →
                            </a>
                        )}
                    </div>
                </div>

                {/* Payment methods — hide if already paid or own file */}
                {!isPaid && !isOwnFile && (
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <h2 className="text-2xl font-bold mb-2 text-gray-800">Choose Payment Method</h2>
                        <p className="text-sm text-gray-600 mb-6">Select how you want to pay ₹{file.amount}</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            {paymentOptions.map(option => (
                                <label key={option.type}
                                    className={`relative cursor-pointer border-2 rounded-xl p-5 transition-all duration-200
                                        ${!option.available ? "opacity-50 cursor-not-allowed bg-gray-50" : ""}
                                        ${selectedPaymentType === option.type && option.available
                                            ? "border-blue-500 bg-blue-50 shadow-lg ring-2 ring-blue-200"
                                            : "border-gray-200 hover:border-blue-300 hover:shadow-md"}`}
                                >
                                    <input type="radio" name="paymentType" value={option.type}
                                        checked={selectedPaymentType === option.type}
                                        onChange={e => { setSelectedPaymentType(e.target.value); setShowQRCode(e.target.value === "qr"); }}
                                        disabled={!option.available} className="sr-only" />
                                    <div className="flex items-start gap-4">
                                        <div className="flex-shrink-0">{option.icon}</div>
                                        <div className="flex-1">
                                            <p className="font-bold text-gray-800 mb-1">{option.label}</p>
                                            <p className="text-xs text-gray-500">{option.available ? option.description : "Not available"}</p>
                                        </div>
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0
                                            ${selectedPaymentType === option.type && option.available ? "border-blue-500 bg-blue-500" : "border-gray-300"}`}>
                                            {selectedPaymentType === option.type && option.available && <div className="w-3 h-3 bg-white rounded-full" />}
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>

                        {currentDetails && (
                            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-300 rounded-xl p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-bold text-gray-800">
                                        {paymentOptions.find(o => o.type === selectedPaymentType)?.label}
                                    </h3>
                                    {selectedPaymentType === "upi" && (
                                        <Button onClick={() => setShowQRCode(!showQRCode)} variant="outline" size="sm" className="flex items-center gap-2">
                                            <QrCode size={16} />{showQRCode ? "Hide QR" : "Show QR"}
                                        </Button>
                                    )}
                                </div>

                                <div className="bg-white rounded-lg p-4 mb-4">
                                    <p className="text-sm text-gray-600 mb-1">Amount to Pay</p>
                                    <p className="text-3xl font-bold text-green-600">₹{file.amount}</p>
                                </div>

                                {selectedPaymentType !== "qr" && (
                                    <div className="bg-white rounded-lg p-4 mb-4">
                                        <p className="text-sm text-gray-600 mb-3 font-semibold">Payment Details:</p>
                                        <div className="space-y-2">
                                            {parsePaymentDetails(currentDetails).map((detail, idx) => (
                                                <div key={idx} className="bg-gradient-to-r from-gray-50 to-blue-50 rounded px-4 py-3 border border-blue-100">
                                                    <p className="text-sm font-semibold text-gray-800">{detail}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {(selectedPaymentType === "qr" || (selectedPaymentType === "upi" && showQRCode)) && (
                                    <div className="bg-white rounded-lg p-6 text-center border-2 border-purple-300 mb-4">
                                        <p className="font-bold text-gray-800 mb-4 text-lg">📱 Scan QR Code to Pay</p>
                                        <div className="inline-block p-4 bg-white rounded-lg shadow-lg border-4 border-purple-200">
                                            <QRCodeCanvas
                                                value={generateUpiString(extractUpiId(currentDetails), file.amount)}
                                                size={220} level="H" includeMargin />
                                        </div>
                                        <p className="text-xs text-gray-500 mt-4">Scan with any UPI app</p>
                                    </div>
                                )}

                                <div className="space-y-2 text-sm text-gray-700">
                                    {["Complete the payment using the details above.", `Click "I Have Paid" below.`, "After seller approval, download from your Files page."]
                                        .map((step, i) => (
                                            <div key={i} className="flex items-start gap-2">
                                                <span className="text-green-600 font-bold text-lg">✓</span>
                                                <p>{step}</p>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Action */}
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <h2 className="text-xl font-bold mb-6 text-gray-800">Access Action</h2>

                    {isOwnFile ? (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                            <p className="font-semibold text-blue-800">This is your own listing.</p>
                            <p className="text-sm text-blue-600 mt-1">
                                Manage it from your{" "}
                                <button onClick={() => navigate("/files")} className="underline font-medium">Files page</button>.
                            </p>
                        </div>
                    ) : !isLoggedIn ? (
                        <div className="space-y-4">
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
                                You must sign in before confirming payment.
                            </div>
                            <Button className="w-full bg-orange-500 hover:bg-orange-600" onClick={handleClaimClick}>
                                Sign In to Continue
                            </Button>
                        </div>
                    ) : isPaid ? (
                        <div className="space-y-4">
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                                <p className="font-semibold text-green-800">✅ Payment marked successfully.</p>
                                <p className="text-sm text-green-700 mt-1">
                                    {isApproved
                                        ? "Seller approved your access. Go to Files to download."
                                        : "Waiting for seller approval to enable download."}
                                </p>
                            </div>
                            <Button className="w-full bg-orange-500 hover:bg-orange-600" onClick={() => navigate("/files")}>
                                Go to My Files
                            </Button>
                        </div>
                    ) : (
                        <Button className="w-full bg-orange-500 hover:bg-orange-600" onClick={handleClaimClick} disabled={claiming}>
                            {claiming ? "Submitting..." : "I Have Paid"}
                        </Button>
                    )}

                    {error && (
                        <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">{error}</div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default PublicFilePage;