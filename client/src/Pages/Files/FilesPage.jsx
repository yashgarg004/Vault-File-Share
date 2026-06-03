import React, { useCallback, useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { API_ENDPOINTS } from "@/config/api";
import { io } from "socket.io-client";
import { SOCKET_URL } from "@/config/api";
import {
    Download, FileText, Globe, Send, Inbox,
    ShieldCheck, Pencil, Trash2, CheckCircle, XCircle, Lock, Unlock
} from "lucide-react";

const FilesPage = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("received");
    const [downloadingId, setDownloadingId] = useState(null);
    const [filesData, setFilesData] = useState({
        sentFiles: [],
        receivedFiles: [],
        publicFiles: [],
    });
    const [privateEdits, setPrivateEdits] = useState({});
    const [publicEdits, setPublicEdits] = useState({});
    const [actionLoading, setActionLoading] = useState({});
// fetch user details
    const fetchFiles = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const response = await axios.get(API_ENDPOINTS.FILES.GET_ALL, {
                headers: {
                    Authorization: `Bearer ${token}`, 'Cache-Control': 'no-cache',   
                },
                params: { _t: Date.now() },         
            });

            if (response.data.success) {
                setFilesData({
                    sentFiles: response.data.data.sentFiles || [],
                    receivedFiles: response.data.data.receivedFiles || [],
                    publicFiles: response.data.data.publicFiles || [],
                });
            }
        } catch (err) {
            console.error("❌ Files fetch error:", err);
            setError(err.response?.data?.message || "Failed to load files");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchFiles();
    }, [fetchFiles]);

    const fetchFilesRef = useRef(fetchFiles);
    useEffect(() => {
        fetchFilesRef.current = fetchFiles;
    }, [fetchFiles]);


    useEffect(() => {
        const userId = localStorage.getItem("userId");
        const socket = io(SOCKET_URL, {
            transports: ["websocket"],
            withCredentials: true,
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });
        const handleUpdate = () => fetchFilesRef.current();
        socket.on("connect", () => {
            if (userId) socket.emit("join_user", userId);
        });
        socket.on("connect_error", (err) => {
            console.error("❌ Socket error:", err.message);
        });
        socket.on("files:updated", handleUpdate);
        socket.on("transaction:updated", handleUpdate);
        return () => {
            socket.off("files:updated", handleUpdate);
            socket.off("transaction:updated", handleUpdate); socket.disconnect()
        };
    }, []);

    // ── Download (Received tab)
    const handleDownload = async (fileId) => {
        try {
            setDownloadingId(fileId);
            setError("");

            const sessionResponse = await axios.post(
                API_ENDPOINTS.FILES.REQUEST_DOWNLOAD(fileId), {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (!sessionResponse.data.success) return;

            const downloadUrl  = sessionResponse.data.data;

            const fileRes = await fetch(downloadUrl);
            if (!fileRes.ok) {
                const text = await fileRes.text();
                const match = text.match(/<Code>(.*?)<\/Code>/);
                throw new Error(match ? `S3 error: ${match[1]}` : "Failed to fetch file from storage");
            }
            const blob = await fileRes.blob();
            const blobUrl = URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = blobUrl;
            a.download = "VaultSend-file"; 
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(blobUrl); 

            await axios.post(
                API_ENDPOINTS.FILES.CONFIRM_DOWNLOAD(fileId), {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            await fetchFiles();

        } catch (err) {
            console.error("❌ Download error:", err);
            setError(err.message || err.response?.data?.message || "Failed to download file");
        } finally {
            setDownloadingId(null);
        }

    };

    // Private file: save amount/timer edit 
    const handlePrivateSave = async (transactionId) => {
        const edit = privateEdits[transactionId] || {};
        try {
            setActionLoading((p) => ({ ...p, [transactionId]: true }));
            await axios.patch(
                API_ENDPOINTS.UPLOAD.UPDATE_TRANSACTION(transactionId),
                { amount: edit.amount, timer: edit.timer },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            await fetchFiles();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update transaction");
        } finally {
            setActionLoading((p) => ({ ...p, [transactionId]: false }));
        }
    };

    // Private file: toggle download permission
    const handleTogglePermission = async (transactionId, currentAllowed) => {
        try {
            setActionLoading((p) => ({ ...p, [`perm_${transactionId}`]: true }));
            await axios.patch(
                API_ENDPOINTS.UPLOAD.TOGGLE_PERMISSION(transactionId),
                { allowed: !currentAllowed },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            await fetchFiles();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to toggle permission");
        } finally {
            setActionLoading((p) => ({ ...p, [`perm_${transactionId}`]: false }));
        }
    };

    const handleSetPermission = async (fieldId, allowed) => {
        try {
            setActionLoading((p) => ({ ...p, [`perm_${fieldId}`]: true }));

            await axios.patch(
                API_ENDPOINTS.FILES.SET_PERMISSION(fieldId),
                { allowed },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            await fetchFiles();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update permission");
        } finally {
            setActionLoading((p) => ({ ...p, [`perm_${fieldId}`]: false }));
        }
    };

    //  Public file: save edits 
    const handlePublicSave = async (transactionId) => {
        const edit = publicEdits[transactionId] || {};
        try {
            setActionLoading((p) => ({ ...p, [transactionId]: true }));
            await axios.patch(
                API_ENDPOINTS.UPLOAD.UPDATE_PUBLIC(transactionId),
                { mainfile: edit.mainfile, demofile: edit.demofile, amount: edit.amount },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            await fetchFiles();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update public file");
        } finally {
            setActionLoading((p) => ({ ...p, [transactionId]: false }));
        }
    };
    const handleSetPublicPermission = async (transactionId, allowed) => {
        try {
            setActionLoading((p) => ({ ...p, [`perm_${transactionId}`]: true }));
            await axios.patch(
                API_ENDPOINTS.UPLOAD.TOGGLE_PERMISSION(transactionId),
                { allowed },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            await fetchFiles();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update permission");
        } finally {
            setActionLoading((p) => ({ ...p, [`perm_${transactionId}`]: false }));
        }
    };

    // Public file: delete listing 
    const handlePublicDelete = async (transactionId) => {
        if (!window.confirm("Remove this public listing? This cannot be undone.")) return;
        try {
            setActionLoading((p) => ({ ...p, [`del_${transactionId}`]: true }));
            await axios.delete(
                API_ENDPOINTS.UPLOAD.DELETE_PUBLIC(transactionId),
                { headers: { Authorization: `Bearer ${token}` } }
            );
            await fetchFiles();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete public file");
        } finally {
            setActionLoading((p) => ({ ...p, [`del_${transactionId}`]: false }));
        }
    };

    const tabs = [
        { key: "received", label: "Received", icon: <Inbox size={16} />, count: filesData.receivedFiles.length },
        { key: "private", label: "Private", icon: <Send size={16} />, count: filesData.sentFiles.length },
        { key: "public", label: "Public", icon: <Globe size={16} />, count: filesData.publicFiles.length },
    ];

    const currentFiles =
        activeTab === "received"
            ? filesData.receivedFiles
            : activeTab === "private"
                ? filesData.sentFiles
                : filesData.publicFiles;

    const renderReceivedCard = (file) => (
        <div key={file._id} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <ShieldCheck className="text-green-600" size={18} />
                        <h3 className="text-lg font-bold text-gray-900 truncate">
                            {file.fileName || file.originalName || file.transactionId || "VaultSend File"}
                        </h3>
                    </div>
                    <p className="text-sm text-gray-500">
                        Sender: {file.sendBy?.name || "Unknown"}
                    </p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-orange-50 text-orange-700 font-semibold whitespace-nowrap">
                    {file.paymentStatus || file.status || "active"}
                </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 rounded-2xl p-3">
                    <p className="text-gray-500">Amount</p>
                    <p className="font-semibold text-green-600">₹{file.amount || 0}</p>
                </div>
                <div className="bg-gray-50 rounded-2xl p-3">
                    <p className="text-gray-500">Download Used</p>
                    <p className="font-semibold">{file.downloadUsed ? "Yes" : "No"}</p>
                </div>
                <div className={`col-span-2 rounded-2xl p-3 ${file.downloadAllowed ? "bg-green-50" : "bg-yellow-50"}`}>
                    <p className="text-gray-500 text-xs">Sender Approval</p>
                    <p className={`font-semibold text-sm ${file.downloadAllowed ? "text-green-600" : "text-yellow-600"}`}>
                        {file.downloadAllowed ? "✅ Approved — ready to download" : "⏳ Waiting for sender to allow"}
                    </p>
                </div>
            </div>

            <Button
                onClick={() => handleDownload(file._id)}
                disabled={
                    downloadingId === file._id ||
                    file.downloadUsed ||
                    !["claimed", "paid"].includes(file.paymentStatus) || !file.downloadAllowed
                }
                className="w-full bg-orange-500 hover:bg-orange-600 text-white"
            >
                <Download size={16} className="mr-2" />
                {downloadingId === file._id
                    ? "Preparing..."
                    : file.downloadUsed
                        ? "Download Used"
                        : "Download File"}
            </Button>
        </div>
    );
// Handle Private file in Real time 
    const renderPrivateCard = (file) => {
        const tid = file.transactionId;
        const edit = privateEdits[tid] || {};
        const permLoading = actionLoading[`perm_${tid}`];
        const saveLoading = actionLoading[tid];

        return (
            <div key={file._id} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <Send className="text-orange-500" size={18} />
                            <h3 className="text-lg font-bold text-gray-900 truncate">
                                {file.transactionId || "VaultSend File"}
                            </h3>
                        </div>
                        <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                            <p className="text-sm font-semibold text-gray-700">Recipients</p>

                            {file.recipients?.length ? (
                                file.recipients.map((recipient) => (
                                    <div
                                        key={recipient._id}
                                        className="bg-white border border-gray-200 rounded-2xl p-3 space-y-3"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-900 truncate">
                                                    {recipient.email}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    Status: {recipient.paymentStatus || recipient.status || "pending"}
                                                </p>
                                            </div>

                                            <span
                                                className={`text-xs px-3 py-1 rounded-full font-semibold ${recipient.downloadAllowed
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {recipient.downloadAllowed ? "Allowed" : "Blocked"}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                            <div className="bg-gray-50 rounded-xl p-2">
                                                <p className="text-gray-500">Payment</p>
                                                <p className="font-semibold">{recipient.paymentStatus}</p>
                                            </div>
                                            <div className="bg-gray-50 rounded-xl p-2">
                                                <p className="text-gray-500">Downloaded</p>
                                                <p className="font-semibold">{recipient.downloadUsed ? "Yes" : "No"}</p>
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleSetPermission(recipient._id, true)}
                                                disabled={actionLoading[`perm_${recipient._id}`]}
                                                className={`flex-1 text-xs px-3 py-2 rounded-xl font-semibold transition ${recipient.downloadAllowed
                                                    ? "bg-green-100 text-green-700 border border-green-200"
                                                    : "bg-white text-gray-700 border border-gray-200 hover:border-green-300"
                                                    }`}
                                            >
                                                Allow
                                            </button>

                                            <button
                                                onClick={() => handleSetPermission(recipient._id, false)}
                                                disabled={actionLoading[`perm_${recipient._id}`]}
                                                className={`flex-1 text-xs px-3 py-2 rounded-xl font-semibold transition ${recipient.downloadAllowed === false
                                                    ? "bg-red-100 text-red-700 border border-red-200"
                                                    : "bg-white text-gray-700 border border-gray-200 hover:border-red-300"
                                                    }`}
                                            >
                                                Block
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500">No recipients found.</p>
                            )}
                        </div>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-orange-50 text-orange-700 font-semibold whitespace-nowrap">
                        {file.paymentStatus || file.status || "pending"}
                    </span>
                </div>

                {/* Editable amount & timer */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                        <label className="text-xs text-gray-500 font-medium">Amount (₹)</label>
                        <input
                            type="number"
                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                            defaultValue={file.amount}
                            onChange={(e) =>
                                setPrivateEdits((p) => ({
                                    ...p,
                                    [tid]: { ...p[tid], amount: e.target.value },
                                }))
                            }
                            disabled={file.downloaded || ["claimed", "paid"].includes(file.paymentStatus)}
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs text-gray-500 font-medium">Timer (hrs)</label>
                        <input
                            type="number"
                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                            defaultValue={file.timer}
                            onChange={(e) =>
                                setPrivateEdits((p) => ({
                                    ...p,
                                    [tid]: { ...p[tid], timer: e.target.value },
                                }))
                            }
                            disabled={file.downloaded || ["claimed", "paid"].includes(file.paymentStatus)}
                        />
                    </div>
                </div>

                {/* Save edits button */}
                {!file.downloaded && !["claimed", "paid"].includes(file.paymentStatus) && (
                    <Button
                        onClick={() => handlePrivateSave(tid)}
                        disabled={saveLoading || !privateEdits[tid]}
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white"
                    >
                        <Pencil size={14} className="mr-2" />
                        {saveLoading ? "Saving..." : "Save Changes"}
                    </Button>
                )}

                {file.demofile && (
                    <a
                        href={file.demofile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex text-sm font-medium text-orange-500 hover:text-orange-600"
                    >
                        Open Demo File
                    </a>
                )}
            </div>
        );
    };
// Handle Public file in Real time communication
    const renderPublicCard = (file) => {
        const tid = file.transactionId;
        const edit = publicEdits[tid] || {};
        const saveLoading = actionLoading[tid];
        const delLoading = actionLoading[`del_${tid}`];

        return (
            <div key={file._id} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 space-y-4">

                {/* ── Card header ──────────────────────────────── */}
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <Globe className="text-blue-500" size={18} />
                            <h3 className="text-lg font-bold text-gray-900 truncate">
                                {file.transactionId || "Public File"}
                            </h3>
                        </div>
                        <p className="text-sm text-gray-500">Public listing</p>
                    </div>
                    <button
                        onClick={() => handlePublicDelete(tid)}
                        disabled={delLoading}
                        className="text-red-400 hover:text-red-600 transition"
                        title="Remove listing"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>

                {/* ── Per-buyer controls (mirrors renderPrivateCard) ── */}
                <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                    <p className="text-sm font-semibold text-gray-700">
                        Buyers ({file.buyers?.length || 0})
                    </p>

                    {file.buyers?.length > 0 ? (
                        file.buyers.map((buyer) => (
                            <div
                                key={buyer._id}
                                className="bg-white border border-gray-200 rounded-2xl p-3 space-y-3"
                            >
                                {/* Buyer info + badge */}
                                <div className="flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                            {buyer.email || "Anonymous"}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Status: {buyer.paymentStatus || "claimed"}
                                        </p>
                                    </div>
                                    <span
                                        className={`text-xs px-3 py-1 rounded-full font-semibold whitespace-nowrap ${buyer.downloadAllowed
                                            ? "bg-green-100 text-green-700"
                                            : "bg-red-100 text-red-700"
                                            }`}
                                    >
                                        {buyer.downloadAllowed ? "Allowed" : "Blocked"}
                                    </span>
                                </div>

                                {/* Stats grid */}
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div className="bg-gray-50 rounded-xl p-2">
                                        <p className="text-gray-500">Payment</p>
                                        <p className="font-semibold">{buyer.paymentStatus}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-2">
                                        <p className="text-gray-500">Downloaded</p>
                                        <p className="font-semibold">{buyer.downloadUsed ? "Yes" : "No"}</p>
                                    </div>
                                </div>

                                {/* Allow / Block toggles — reuses existing handleSetPermission */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleSetPermission(buyer._id, true)}
                                        disabled={actionLoading[`perm_${buyer._id}`]}
                                        className={`flex-1 text-xs px-3 py-2 rounded-xl font-semibold transition ${buyer.downloadAllowed
                                            ? "bg-green-100 text-green-700 border border-green-200"
                                            : "bg-white text-gray-700 border border-gray-200 hover:border-green-300"
                                            }`}
                                    >
                                        Allow
                                    </button>
                                    <button
                                        onClick={() => handleSetPermission(buyer._id, false)}
                                        disabled={actionLoading[`perm_${buyer._id}`]}
                                        className={`flex-1 text-xs px-3 py-2 rounded-xl font-semibold transition ${buyer.downloadAllowed === false
                                            ? "bg-red-100 text-red-700 border border-red-200"
                                            : "bg-white text-gray-700 border border-gray-200 hover:border-red-300"
                                            }`}
                                    >
                                        Block
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-gray-500">No buyers yet.</p>
                    )}
                </div>
                {/* Buyers section — add this ABOVE the editable amount/demofile/mainfile inputs */}
                <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                    <p className="text-sm font-semibold text-gray-700">
                        Buyers ({file.buyers?.length || 0})
                    </p>

                    {file.buyers?.length ? (
                        file.buyers.map(buyer => (
                            <div key={buyer._id} className="bg-white border border-gray-200 rounded-2xl p-3 space-y-3">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                            {buyer.email || "Anonymous buyer"}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Status: {buyer.paymentStatus || "pending"}
                                        </p>
                                    </div>
                                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${buyer.downloadAllowed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                        {buyer.downloadAllowed ? "Allowed" : "Blocked"}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div className="bg-gray-50 rounded-xl p-2">
                                        <p className="text-gray-500">Payment</p>
                                        <p className="font-semibold">{buyer.paymentStatus}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-2">
                                        <p className="text-gray-500">Downloaded</p>
                                        <p className="font-semibold">{buyer.downloadUsed ? "Yes" : "No"}</p>
                                    </div>
                                </div>

                                {/* Allow/Block — uses handleSetPermission  */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleSetPermission(buyer._id, true)}
                                        disabled={actionLoading[`perm_${buyer._id}`]}
                                        className={`flex-1 text-xs px-3 py-2 rounded-xl font-semibold transition
                            ${buyer.downloadAllowed
                                                ? "bg-green-100 text-green-700 border border-green-200"
                                                : "bg-white text-gray-700 border border-gray-200 hover:border-green-300"}`}
                                    >Allow</button>
                                    <button
                                        onClick={() => handleSetPermission(buyer._id, false)}
                                        disabled={actionLoading[`perm_${buyer._id}`]}
                                        className={`flex-1 text-xs px-3 py-2 rounded-xl font-semibold transition
                            ${buyer.downloadAllowed === false
                                                ? "bg-red-100 text-red-700 border border-red-200"
                                                : "bg-white text-gray-700 border border-gray-200 hover:border-red-300"}`}
                                    >Block</button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-gray-500">No buyers yet. Share your profile link to get buyers.</p>
                    )}
                </div>

                {/* Editable amount  */}
                <div className="space-y-1">
                    <label className="text-xs text-gray-500 font-medium">Amount (₹)</label>
                    <input
                        type="number"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                        defaultValue={file.amount}
                        onChange={(e) =>
                            setPublicEdits((p) => ({
                                ...p,
                                [tid]: { ...p[tid], amount: e.target.value },
                            }))
                        }
                    />
                </div>

                {/* Editable demo URL */}
                <div className="space-y-1">
                    <label className="text-xs text-gray-500 font-medium">Demo File URL</label>
                    <input
                        type="text"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                        defaultValue={file.demofile}
                        onChange={(e) =>
                            setPublicEdits((p) => ({
                                ...p,
                                [tid]: { ...p[tid], demofile: e.target.value },
                            }))
                        }
                    />
                </div>

                {/* Editable main file URL */}
                <div className="space-y-1">
                    <label className="text-xs text-gray-500 font-medium">Main File URL</label>
                    <input
                        type="text"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                        defaultValue={file.mainfile}
                        onChange={(e) =>
                            setPublicEdits((p) => ({
                                ...p,
                                [tid]: { ...p[tid], mainfile: e.target.value },
                            }))
                        }
                    />
                </div>

                <Button
                    onClick={() => handlePublicSave(tid)}
                    disabled={saveLoading || !publicEdits[tid]}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white"
                >
                    <Pencil size={14} className="mr-2" />
                    {saveLoading ? "Saving..." : "Save Changes"}
                </Button>

                {file.demofile && (
                    <a
                        href={file.demofile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex text-sm font-medium text-blue-500 hover:text-blue-600"
                    >
                        Open Demo File
                    </a>
                )}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-100 via-white to-orange-100">
                <p className="text-lg font-medium text-gray-700">Loading files...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-100 via-white to-orange-100 p-4 py-10">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8">
                    <p className="text-sm uppercase tracking-wide text-orange-500 font-semibold">
                        VaultSend Library
                    </p>
                    <h1 className="text-3xl font-bold text-gray-900 mt-2">My Files</h1>
                    <p className="text-gray-600 mt-2">
                        Manage received files, private sends, and public listings.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold transition ${activeTab === tab.key
                                ? "bg-orange-500 text-white"
                                : "bg-white text-gray-700 border border-gray-200 hover:border-orange-300"
                                }`}
                        >
                            {tab.icon}
                            {tab.label} ({tab.count})
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="bg-red-50 text-red-700 border border-red-100 rounded-2xl p-4">
                        {error}
                    </div>
                )}

                {currentFiles.length === 0 ? (
                    <div className="bg-white rounded-3xl shadow-sm p-10 text-center">
                        <FileText className="mx-auto text-gray-400 mb-3" size={36} />
                        <h2 className="text-xl font-bold text-gray-900">No files here yet</h2>
                        <p className="text-gray-500 mt-2">
                            {activeTab === "received"
                                ? "Files you received after payment will appear here."
                                : activeTab === "private"
                                    ? "Files you privately sent will appear here."
                                    : "Files you listed publicly will appear here."}
                        </p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {activeTab === "received" && currentFiles.map(renderReceivedCard)}
                        {activeTab === "private" && currentFiles.map(renderPrivateCard)}
                        {activeTab === "public" && currentFiles.map(renderPublicCard)}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FilesPage;