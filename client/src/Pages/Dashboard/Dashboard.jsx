import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_ENDPOINTS } from "@/config/api";
import { io } from "socket.io-client";
import { SOCKET_URL } from "@/config/api";
import { Button } from "@/components/ui/button";
import {
  Send,
  Inbox,
  IndianRupee,
  BarChart3,
  Clock3,
  ArrowUpRight,
  ArrowDownLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const DashboardPage = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analytics, setAnalytics] = useState(null);

// Fetch user details
  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_ENDPOINTS.DASHBOARD.GET, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        setAnalytics(response.data.data);
      }
    } catch (err) {
      console.error("❌ Dashboard fetch error:", err);
      setError(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);
// Update User details At Real time 
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      withCredentials: true,
    });

    socket.on("connect", () => {
      if (userId) socket.emit("join_user", userId);
    });

    socket.on("files:updated", () => {
      fetchFiles();
    });

    socket.on("transaction:updated", () => {
      fetchFiles();
    });

    return () => socket.disconnect();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-100 via-white to-orange-100">
        <p className="text-lg font-medium text-gray-700">Loading dashboard...</p>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-100 via-white to-orange-100 p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Dashboard Error</h2>
          <p className="text-gray-600 mb-6">{error || "No dashboard data found."}</p>
          <Button onClick={fetchAnalytics}>Retry</Button>
        </div>
      </div>
    );
  }
// Adding details like files send, receive , receive payment , do payment.. 
  const stats = [
    {
      label: "Files Sent",
      value: analytics.totalSent || 0,
      icon: <Send size={20} />,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      label: "Files Received",
      value: analytics.totalReceived || 0,
      icon: <Inbox size={20} />,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Amount Sent",
      value: `₹${analytics.totalAmountSent || 0}`,
      icon: <ArrowUpRight size={20} />,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Amount Received",
      value: `₹${analytics.totalAmountReceived || 0}`,
      icon: <ArrowDownLeft size={20} />,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-100 via-white to-orange-100 p-4 py-10">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8">
          <p className="text-sm uppercase tracking-wide text-orange-500 font-semibold">
            VaultSend Analytics
          </p>
          <h1 className="text-3xl font-bold text-gray-900 mt-2">Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Track activity, payments, and file performance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5">
              <div className={`w-11 h-11 ${stat.bg} rounded-2xl flex items-center justify-center ${stat.color} mb-4`}>
                {stat.icon}
              </div>
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 size={20} />
              Recent Sent Files
            </h2>

            {analytics.recentSent?.length ? (
              <div className="space-y-3">
                {analytics.recentSent.slice(0, 5).map((item) => (
                  <div
                    key={item._id || item.transactionId}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-gray-50 p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {item.fileName || item.transactionId || "File"}
                      </p>
                      <p className="text-sm text-gray-500">
                        To {item.receiver_email || "N/A"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-gray-900">₹{item.amount || 0}</p>
                      <p className="text-xs text-gray-500">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No sent files yet.</p>
            )}
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Clock3 size={20} />
              Recent Received Files
            </h2>

            {analytics.recentReceived?.length ? (
              <div className="space-y-3">
                {analytics.recentReceived.slice(0, 5).map((item) => (
                  <div
                    key={item._id || item.transactionId}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-gray-50 p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {item.fileName || item.transactionId || "File"}
                      </p>
                      <p className="text-sm text-gray-500">
                        From {item.sendBy?.name || "Unknown"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-gray-900">₹{item.amount || 0}</p>
                      <p className="text-xs text-gray-500">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No received files yet.</p>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <Button onClick={() => navigate("/files")} className="bg-orange-500 hover:bg-orange-600">
            Go to Files
          </Button>
          <Button variant="outline" onClick={fetchAnalytics}>
            Refresh
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;