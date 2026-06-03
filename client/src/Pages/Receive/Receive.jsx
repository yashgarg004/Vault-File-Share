import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
  Clock,
  User,
  Mail,
  CreditCard,
  Smartphone,
  Building2,
  QrCode,
} from "lucide-react";
import { API_ENDPOINTS, SOCKET_URL } from "@/config/api";
import { io } from "socket.io-client";
import { QRCodeCanvas } from "qrcode.react";

const ReceivePage = () => {
  const { accessToken } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState("");
  const [selectedPaymentType, setSelectedPaymentType] = useState("upi");
  const [showQRCode, setShowQRCode] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");

  const isLoggedIn = !!token;

  const handleClaimClick = () => {
    if (!isLoggedIn) {
      navigate(`/login?redirect=/receive/${accessToken}`);
      return;
    }

    handlePaymentClaimed();
  };

  const fetchReceivePage = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        API_ENDPOINTS.RECEIVE.GET_PAGE(accessToken),
        token
          ? {
            headers: { Authorization: `Bearer ${token}` },
          }
          : {}
      );

      if (response.data.success) {
        setTransaction(response.data.data);
      }
    } catch (err) {
      console.error("❌ Error fetching receive page:", err);
      setError(err.response?.data?.message || "Failed to load file access page");
    } finally {
      setLoading(false);
    }
  }, [accessToken, token]);

  useEffect(() => {
    if (accessToken) fetchReceivePage();
  }, [accessToken, fetchReceivePage]);
// Handle Realtime connection and data...
  useEffect(() => {
    if (!accessToken) return;

    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      withCredentials: true,
    });

    const handleRefresh = () => {
      fetchReceivePage();
    };

    socket.on("connect", () => {
      socket.emit("join_access", accessToken);
    });

    socket.on("payment:claimed", handleRefresh);
    socket.on("download:confirmed", handleRefresh);
    socket.on("transaction:updated", handleRefresh);

    return () => {
      socket.off("payment:claimed", handleRefresh);
      socket.off("download:confirmed", handleRefresh);
      socket.off("transaction:updated", handleRefresh);
      socket.disconnect();
    };
  }, [accessToken, fetchReceivePage]);

  useEffect(() => {
    if (!transaction?.expiryAt) {
      setTimeLeft("");
      return;
    }

    const updateCountdown = () => {
      const now = new Date().getTime();
      const expiry = new Date(transaction.expiryAt).getTime();
      const diff = expiry - now;

      if (diff <= 0) {
        setTimeLeft("00:00:00");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(
        `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
          2,
          "0"
        )}:${String(seconds).padStart(2, "0")}`
      );
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [transaction?.expiryAt]);

  const handlePaymentClaimed = async () => {
    try {
      setClaiming(true);
      setError("");

      const response = await axios.post(
        API_ENDPOINTS.RECEIVE.PAYMENT_CLAIMED(accessToken),
        {},
        token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {}
      );

      if (response.data.success) {
        await fetchReceivePage();
      }
    } catch (err) {
      console.error("❌ Payment claim error:", err);

      if (err.response?.data?.requiresLogin && !isLoggedIn) {
        navigate(`/login?redirect=/receive/${accessToken}`);
        return;
      }

      setError(err.response?.data?.message || "Failed to mark payment as claimed");
    } finally {
      setClaiming(false);
    }
  };

  const parsePaymentDetails = (detailString) => {
    if (!detailString) return [];
    return detailString.split("|").map((item) => item.trim());
  };

  const extractUpiId = (detailString) => {
    if (!detailString) return null;
    const match = detailString.match(/UPI ID:\s*([^\s|]+)/i);
    return match ? match[1] : null;
  };

  const generateUpiPaymentString = (upiId, amount) => {
    if (!upiId) return "";
    return `upi://pay?pa=${encodeURIComponent(
      upiId
    )}&pn=VaultSend&am=${amount}&cu=INR&tn=Payment for file access`;
  };

  const isExpired = useMemo(() => {
    return (
      transaction?.isExpired ||
      (transaction?.expiryAt ? new Date() > new Date(transaction.expiryAt) : false)
    );
  }, [transaction]);

  const isPaid = useMemo(() => {
    return ["claimed", "paid"].includes(transaction?.paymentStatus);
  }, [transaction?.paymentStatus]);

  const isApproved = useMemo(() => {
    return !!transaction?.downloadAllowed;
  }, [transaction?.downloadAllowed]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-100 via-white to-orange-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading file access...</p>
        </div>
      </div>
    );
  }

  if (error || !transaction) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-100 via-white to-orange-100 p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">❌</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Not Found</h2>
          <p className="text-gray-600 mb-6">
            {error || "This access link may be invalid or expired."}
          </p>
          <Button onClick={() => navigate("/")}>Go to Home</Button>
        </div>
      </div>
    );
  }

  const paymentMethods = transaction.paymentMethods || {};
  const hasUpi = !!paymentMethods.upi;
  const hasBank = !!paymentMethods.bank;
  const hasCard = !!paymentMethods.card;

  const paymentOptions = [
    {
      type: "upi",
      label: "UPI Payment",
      icon: <Smartphone className="text-purple-600" size={24} />,
      available: hasUpi,
      description: "Pay via UPI details",
    },
    {
      type: "qr",
      label: "Scan QR Code",
      icon: <QrCode className="text-indigo-600" size={24} />,
      available: hasUpi,
      description: "Scan and pay instantly",
    },
    {
      type: "bank",
      label: "Bank Transfer",
      icon: <Building2 className="text-green-600" size={24} />,
      available: hasBank,
      description: "Transfer to bank account",
    },
    {
      type: "card",
      label: "Card Payment",
      icon: <CreditCard className="text-blue-600" size={24} />,
      available: hasCard,
      description: "Pay using card details",
    },
  ];

  const getCurrentPaymentDetails = () => {
    if (selectedPaymentType === "qr") return paymentMethods.upi;
    return paymentMethods[selectedPaymentType];
  };

  const currentPaymentDetails = getCurrentPaymentDetails();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-100 via-white to-orange-100 p-4 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">📦</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">File Access</h1>
            <p className="text-gray-600">
              You received a file from {transaction.sender?.name || "A User"}
            </p>
          </div>

          {!isExpired ? (
            <div className="bg-gradient-to-r from-gray-900 via-black to-gray-900 rounded-2xl p-6 border-4 border-orange-400 shadow-lg">
              <div className="flex items-center justify-between gap-4 flex-col md:flex-row">
                <div className="flex items-center gap-3">
                  <div className="bg-orange-500/20 rounded-full p-3">
                    <Clock className="text-orange-400" size={28} />
                  </div>
                  <div>
                    <p className="text-orange-300 uppercase tracking-[0.2em] text-xs font-semibold">
                      Access Timer
                    </p>
                    <p className="text-white/80 text-sm">
                      Expires on{" "}
                      {transaction.expiryAt
                        ? new Date(transaction.expiryAt).toLocaleString("en-IN")
                        : "No expiry set"}
                    </p>
                  </div>
                </div>

                <div className="bg-black rounded-xl px-6 py-4 border border-orange-400 min-w-[220px] text-center shadow-inner">
                  <p className="text-[11px] tracking-[0.3em] text-orange-300 mb-2 uppercase">
                    Time Left
                  </p>
                  <div className="font-mono text-3xl md:text-4xl font-bold text-orange-400 tracking-[0.15em]">
                    {timeLeft || "00:00:00"}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
              <p className="font-semibold text-red-800">⏰ This link has expired</p>
              <p className="text-red-600 text-sm">
                File access is no longer available from this page
              </p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <h2 className="text-xl font-bold mb-6 text-gray-800">Transaction Details</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <User className="text-blue-600 mt-1" size={20} />
              <div className="flex-1">
                <p className="text-sm text-gray-500">Sender Name</p>
                <p className="font-semibold text-gray-800">
                  {transaction.sender?.name || "A User"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <Mail className="text-blue-600 mt-1" size={20} />
              <div className="flex-1">
                <p className="text-sm text-gray-500">Sender Email</p>
                <p className="font-semibold text-gray-800">
                  {transaction.sender?.email || "Not available"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-300">
              <CreditCard className="text-green-600 mt-1" size={20} />
              <div className="flex-1">
                <p className="text-sm text-green-700 font-semibold">Amount to Pay</p>
                <p className="font-bold text-green-600 text-3xl">₹{transaction.amount}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <Clock className="text-orange-600 mt-1" size={20} />
              <div className="flex-1">
                <p className="text-sm text-gray-500">Access Duration</p>
                <p className="font-semibold text-gray-800">
                  {transaction.timer ? `${transaction.timer} hours` : "No limit"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">Access Status</h2>

          <div className="bg-gray-50 border rounded-lg p-4 space-y-2">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Payment:</span>{" "}
              {transaction.paymentStatus || "pending"}
            </p>
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Download Approval:</span>{" "}
              {isApproved ? "Approved by sender" : "Not approved yet"}
            </p>
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Access Link:</span>{" "}
              {isExpired ? "Expired" : "Active"}
            </p>
          </div>
        </div>

        {!isExpired && !isPaid && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <h2 className="text-2xl font-bold mb-2 text-gray-800">Choose Payment Method</h2>
            <p className="text-sm text-gray-600 mb-6">
              Select how you want to pay ₹{transaction.amount}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {paymentOptions.map((option) => (
                <label
                  key={option.type}
                  className={`relative cursor-pointer border-2 rounded-xl p-5 transition-all duration-200 ${!option.available ? "opacity-50 cursor-not-allowed bg-gray-50" : ""
                    } ${selectedPaymentType === option.type && option.available
                      ? "border-blue-500 bg-blue-50 shadow-lg ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-blue-300 hover:shadow-md"
                    }`}
                >
                  <input
                    type="radio"
                    name="paymentType"
                    value={option.type}
                    checked={selectedPaymentType === option.type}
                    onChange={(e) => {
                      setSelectedPaymentType(e.target.value);
                      setShowQRCode(e.target.value === "qr");
                    }}
                    disabled={!option.available}
                    className="sr-only"
                  />

                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">{option.icon}</div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 mb-1">{option.label}</p>
                      <p className="text-xs text-gray-500">
                        {option.available ? option.description : "Not available"}
                      </p>
                    </div>

                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedPaymentType === option.type && option.available
                        ? "border-blue-500 bg-blue-500"
                        : "border-gray-300"
                        }`}
                    >
                      {selectedPaymentType === option.type && option.available && (
                        <div className="w-3 h-3 bg-white rounded-full"></div>
                      )}
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {currentPaymentDetails && (
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-300 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-800">
                    {paymentOptions.find((o) => o.type === selectedPaymentType)?.label}
                  </h3>

                  {selectedPaymentType === "upi" && (
                    <Button
                      onClick={() => setShowQRCode(!showQRCode)}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <QrCode size={16} />
                      {showQRCode ? "Hide QR" : "Show QR Code"}
                    </Button>
                  )}
                </div>

                <div className="bg-white rounded-lg p-4 mb-4">
                  <p className="text-sm text-gray-600 mb-1">Amount to Pay</p>
                  <p className="text-3xl font-bold text-green-600">₹{transaction.amount}</p>
                </div>

                {selectedPaymentType !== "qr" && (
                  <div className="bg-white rounded-lg p-4 mb-4">
                    <p className="text-sm text-gray-600 mb-3 font-semibold">
                      Payment Details:
                    </p>
                    <div className="space-y-2">
                      {parsePaymentDetails(currentPaymentDetails).map((detail, idx) => (
                        <div
                          key={idx}
                          className="bg-gradient-to-r from-gray-50 to-blue-50 rounded px-4 py-3 border border-blue-100"
                        >
                          <p className="text-sm font-semibold text-gray-800">{detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(selectedPaymentType === "qr" ||
                  (selectedPaymentType === "upi" && showQRCode)) && (
                    <div className="bg-white rounded-lg p-6 text-center border-2 border-purple-300 mb-4">
                      <p className="font-bold text-gray-800 mb-4 text-lg">
                        📱 Scan QR Code to Pay
                      </p>
                      <div className="inline-block p-4 bg-white rounded-lg shadow-lg border-4 border-purple-200">
                        <QRCodeCanvas
                          value={generateUpiPaymentString(
                            extractUpiId(currentPaymentDetails),
                            transaction.amount
                          )}
                          size={220}
                          level="H"
                          includeMargin={true}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-4">
                        Scan with any UPI app
                      </p>
                    </div>
                  )}

                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-start gap-2">
                    <span className="text-green-600 font-bold text-lg">✓</span>
                    <p>Complete the payment using the details above.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-600 font-bold text-lg">✓</span>
                    <p>Then click “I Have Paid”.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-600 font-bold text-lg">✓</span>
                    <p>
                      After sender approval, access the main file from your Files page.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-xl font-bold mb-6 text-gray-800">Access Action</h2>

          {transaction.demofile && (
            <div className="mb-6">
              <Button
                variant="outline"
                onClick={() => window.open(transaction.demofile, "_blank")}
              >
                Preview Demo File
              </Button>
            </div>
          )}
          {!isLoggedIn && !isExpired && !isPaid && (
            <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
              You can preview file details without logging in, but you must sign in before confirming payment.
            </div>
          )}

          {isExpired ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
              <p className="font-semibold text-red-800">This link is expired.</p>
            </div>
          ) : isPaid ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <p className="font-semibold text-green-800">
                  Payment already marked successfully.
                </p>
                <p className="text-sm text-green-700 mt-1">
                  {isApproved
                    ? "Sender has approved your access. Open your Files page to download the main file."
                    : "Payment marked successfully. Waiting for sender approval to enable main file download."}
                </p>
              </div>

              <Button
                className="w-full bg-orange-500 hover:bg-orange-600"
                onClick={() => navigate("/files")}
              >
                Go to My Files
              </Button>
            </div>
          ) : (
            <Button
              className="w-full bg-orange-500 hover:bg-orange-600"
              onClick={handleClaimClick}
              disabled={claiming || isExpired}
            >
              {claiming ? "Submitting..." : "I Have Paid"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReceivePage;