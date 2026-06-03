import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { API_ENDPOINTS } from "@/config/api";

const UserProfile = () => {
    const { userName } = useParams();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const [isOwnProfile, setIsOwnProfile] = useState(false);
    const [loading, setLoading] = useState(true);
    const [publicFiles, setPublicFiles] = useState([]);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                setLoading(true);

                const publicRes = await axios.get(API_ENDPOINTS.PROFILE.GET_USERNAME(userName));
                const publicUser = publicRes.data.user;
                setProfile(publicUser);
                setPublicFiles(publicRes.data.publicFiles || []);

                const token = localStorage.getItem("token");

                if (token) {
                    try {
                        const myRes = await axios.get(API_ENDPOINTS.PROFILE.GET, {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        });

                        const me = myRes.data.user;
                        setCurrentUser(me);
                        setIsOwnProfile(me.userName === publicUser.userName);
                    } catch (err) {
                        setCurrentUser(null);
                        setIsOwnProfile(false);
                    }
                } else {
                    setCurrentUser(null);
                    setIsOwnProfile(false);
                }
            } catch (error) {
                console.error("Profile load error:", error);
                setProfile(null);
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, [userName]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Loading profile...</p>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>User not found</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#fffaf5] px-4 py-8">
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-black/10 p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-start gap-6">
                    <div className="w-28 h-28 rounded-full overflow-hidden bg-orange-100 shrink-0">
                        {profile.profilePicture?.url ? (
                            <img
                                src={profile.profilePicture.url}
                                alt={profile.name || profile.userName}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-orange-600">
                                {(profile.name || profile.userName || "U").charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>

                    <div className="flex-1">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-neutral-900">{profile.name}</h1>
                                <p className="text-neutral-600">@{profile.userName}</p>
                            </div>

                            {isOwnProfile && (
                                <button
                                    onClick={() => navigate(`/edit-profile/${profile.userName}`)}
                                    className="px-4 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700"
                                >
                                    Edit Profile
                                </button>
                            )}
                        </div>

                        <p className="mt-4 text-neutral-700">{profile.bio || "No bio added yet."}</p>

                        {/* // render Public Files outside */}
                        <div className="mt-6 grid sm:grid-cols-2 gap-4">
                            <div className="rounded-xl bg-orange-50 p-4">
                                <p className="text-sm text-neutral-500">Gender</p>
                                <p className="font-medium">{profile.gender || "Not added"}</p>
                            </div>
                            <div className="rounded-xl bg-orange-50 p-4">
                                <p className="text-sm text-neutral-500">Age</p>
                                <p className="font-medium">{profile.age || "Not added"}</p>
                            </div>
                            <div className="rounded-xl bg-orange-50 p-4 sm:col-span-2">
                                <p className="text-sm text-neutral-500">Location</p>
                                <p className="font-medium">
                                    {[profile.address?.city, profile.address?.state, profile.address?.country]
                                        .filter(Boolean).join(", ") || "Not added"}
                                </p>
                            </div>
                            <div className="rounded-xl bg-orange-50 p-4 sm:col-span-2">
                                <p className="text-sm text-neutral-500 mb-2">Skills</p>
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills?.length ? (
                                        profile.skills.map((skill, index) => (
                                            <span key={index} className="px-3 py-1 rounded-full text-sm bg-white border border-orange-200 text-orange-700">
                                                {skill}
                                            </span>
                                        ))
                                    ) : (
                                        <p className="font-medium">No skills added</p>
                                    )}
                                </div>
                            </div>
                        </div> 

                        {/* Public Files is now OUTSIDE the grid */}
                        <div className="mt-8">
                            <h2 className="text-2xl font-bold text-neutral-900 mb-4">Public Files</h2>
                            {publicFiles.length === 0 ? (
                                <div className="rounded-2xl bg-orange-50 p-4 text-neutral-600">
                                    No public files listed yet.
                                </div>
                            ) : (
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {publicFiles.map((file) => (
                                        <button
                                            key={file._id || file.transactionId}
                                            onClick={() => navigate(`/public/${file.transactionId}`)}
                                            className="text-left rounded-2xl border border-orange-100 bg-orange-50 p-4 hover:bg-orange-100 transition"
                                        >
                                            <p className="font-semibold text-neutral-900">{file.transactionId}</p>
                                            <p className="text-sm text-neutral-600 mt-1">Amount: ₹{file.amount || 0}</p>
                                            <p className="text-sm text-neutral-600">Status: {file.status || "listed"}</p>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;