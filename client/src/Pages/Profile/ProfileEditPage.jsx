import { InputGroup, InputGroupInput, InputGroupTextarea, InputGroupAddon, InputGroupText } from "@/components/ui/input-group";
import { useState, useEffect, useMemo } from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown, X, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Country, State, City } from 'country-state-city';
import PhoneInput, { parsePhoneNumber, isValidPhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import axios from 'axios';
import { API_ENDPOINTS } from "@/config/api";
import { useNavigate, useParams } from "react-router-dom";
import PaymentMethodsInput from "@/components/othercomp/PaymentMethod";
import SkillsBadges from "@/components/othercomp/SkillsBadges";
import ProfilePic from "@/components/othercomp/ProfilePic";

const UserEditProfile = () => {
    const navigate = useNavigate();
    const { userName } = useParams();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isOwnProfile, setIsOwnProfile] = useState(false);

    // Form state
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [phoneCountry, setPhoneCountry] = useState("IN");
    const [gender, setGender] = useState("");
    const [age, setAge] = useState("");
    const [about, setAbout] = useState("");
    const [open, setOpen] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [errors, setErrors] = useState({});
    const [skills, setSkills] = useState([]);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [profilePicture, setProfilePicture] = useState(null);
    const [profilePictureBase64, setProfilePictureBase64] = useState(null);
    const [removeProfilePicture, setRemoveProfilePicture] = useState(false);
    useEffect(() => {
        let isMounted = true;

        const fetchUserProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/login');
                    return;
                }

                const currentUserResponse = await axios.get(
                    API_ENDPOINTS.PROFILE.GET,
                    { headers: { 'Authorization': `Bearer ${token}` } }
                );

                if (!isMounted) return;

                if (currentUserResponse.data.user.userName !== userName) {
                    navigate(`/profile/${userName}`);
                    return;
                }

                setIsOwnProfile(true);

                const response = await axios.get(
                    API_ENDPOINTS.PROFILE.GET,
                    { headers: { 'Authorization': `Bearer ${token}` } }
                );
                const user=currentUserResponse.data.user;

                if (isMounted && response.data.success) {
                    const user = response.data.user;

                    setName(user.name || "");
                    setPhone(user.phone || "");
                    setPhoneCountry(user.phoneCountry || "IN");
                    setGender(user.gender || "");
                    setAge(user.age?.toString() || "");
                    setAbout(user.bio || "");
                    setSkills(user.skills || []);
                    setPaymentMethods(user.paymentMethods || []);
                    setProfilePicture(user.profilePicture?.url || null);

                    if (user.address?.city && user.address?.state) {
                        const locationString = user.address.country
                            ? `${user.address.city}, ${user.address.state}, ${user.address.country}`
                            : `${user.address.city}, ${user.address.state}`;
                        setSelectedLocation(locationString);
                    }
                }
            } catch (error) {
                console.error("Error fetching profile:", error);
                if (!isMounted) return;

                if (error.response?.status === 401) {
                    navigate('/login');
                } else if (error.response?.status === 404) {
                    navigate('/');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchUserProfile();

        return () => {
            isMounted = false;
        };
    }, [userName, navigate]);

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

    const allLocationOptions = useMemo(() => {
        if (!phoneCountry) return [];

        console.log(`🚀 JIT Loading: Cities for ${phoneCountry}`);
        const options = [];
        const countryObj = Country.getCountryByCode(phoneCountry);

        if (!countryObj) return [];

        const states = State.getStatesOfCountry(phoneCountry);

        if (states.length > 0) {
            states.forEach(state => {
                const cities = City.getCitiesOfState(phoneCountry, state.isoCode);
                cities.forEach(city => {
                    options.push({
                        value: `${city.name}, ${state.name}, ${countryObj.name}`,
                        label: `${city.name}, ${state.name}, ${countryObj.name}`,
                        city: city.name,
                        state: state.name,
                        country: countryObj.name,
                        countryCode: phoneCountry
                    });
                });
            });
        } else {
            const cities = City.getCitiesOfCountry(phoneCountry);
            cities.forEach(city => {
                options.push({
                    value: `${city.name}, ${countryObj.name}`,
                    label: `${city.name}, ${countryObj.name}`,
                    city: city.name,
                    state: '',
                    country: countryObj.name,
                    countryCode: phoneCountry
                });
            });
        }

        console.log(`✅ Loaded ${options.length} cities for ${countryObj.name}`);
        return options;
    }, [phoneCountry]);

    // Filter with priority for home country
    const filteredOptions = useMemo(() => {
        if (!searchQuery || searchQuery.length < 2) {
            return allLocationOptions.slice(0, 50);
        }

        const lowerQuery = searchQuery.toLowerCase();
        const filtered = allLocationOptions.filter(option =>
            option.label.toLowerCase().includes(lowerQuery)
        );

        return filtered.slice(0, 200);
    }, [searchQuery, allLocationOptions]);

    const getCountryName = () => {
        if (phoneCountry) {
            const country = Country.getCountryByCode(phoneCountry);
            return country ? country.name : '';
        }
        return '';
    };

    const validateForm = () => {
        const newErrors = {};

        if (!name || name.trim().length < 2) {
            newErrors.name = "Name must be at least 2 characters";
        }

        if (!phone) {
            newErrors.phone = "Phone number is required";
        } else if (!isValidPhoneNumber(phone)) {
            newErrors.phone = "Please enter a valid phone number";
        }

        if (age && (parseInt(age) < 9 || parseInt(age) > 120)) {
            newErrors.age = "Age must be between 9 and 120";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);

    try {
        const token = localStorage.getItem('token');

        if (!token) {
            navigate('/login');
            return;
        }

        const locationParts = selectedLocation.split(', ');
        let city = '', state = '', country = '';

        if (locationParts.length === 3) {
            [city, state, country] = locationParts;
        } else if (locationParts.length === 2) {
            [city, country] = locationParts;
        }

        const payload = {
            name: name.trim(),
            phone,
            phoneCountry,
            gender: gender || "",
            age: age ? parseInt(age) : null,
            bio: about.trim(),
            address: city ? { city, state, country, zipcode: '' } : null,
            skills,
            paymentMethods,
            removeProfilePicture
        };

        if (profilePictureBase64) {
            payload.profilePicture = profilePictureBase64;
        }

        console.log('=== Submit Debug ===');
        console.log('Token:', token ? '✅ exists' : '❌ missing');
        console.log('Payload size (approx):', 
            JSON.stringify(payload).length / 1024, 'KB');
        console.log('Has image:', !!profilePictureBase64);
        console.log('===================');

        const response = await axios.put(
            API_ENDPOINTS.PROFILE.UPDATE,
            payload,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            }
        );

        if (response.data.success) {
            console.log('✅ Profile updated successfully');
            navigate(`/profile/${userName}`);
        }

    } catch (error) {
        console.error('=== Update Error ===');
        console.error('Status:', error.response?.status);
        console.error('Message:', error.response?.data?.message);
        console.error('Full error:', error.response?.data);
        console.error('===================');

        if (error.response?.status === 401) {
            alert('Session expired. Please login again.');
            navigate('/login');
        } else if (error.response?.status === 413) {
            alert('Image too large. Please use a smaller image (max 5MB).');
        } else if (error.response?.status === 400) {
            alert(error.response?.data?.message || 'Invalid data. Please check your inputs.');
        } else if (error.code === 'ECONNABORTED') {
            alert('Request timed out. Please try again.');
        } else {
            alert(error.response?.data?.message || 'Failed to update profile. Please try again.');
        }
    } finally {
        setSubmitting(false);
    }
};


    const handleCancel = () => {
        navigate(`/profile/${userName}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-300">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (!isOwnProfile) {
        return null;
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 p-4 py-12">
            <div className="w-full max-w-md mx-auto p-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl shadow-gray-900/10 dark:shadow-gray-900/50 space-y-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(-1)}
                            className="p-1"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Profile</h2>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={handleCancel}
                        className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                    >
                        <X className="h-4 w-4 mr-1" />
                        Cancel
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Profile Picture Section */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-300 pl-2 mb-2">
                            Profile Picture
                        </h4>
                        <ProfilePic
                            currentImage={profilePicture}
                            onImageChange={(base64String) => {
                                setProfilePictureBase64(base64String); // ✅ Already base64
                                setRemoveProfilePicture(false);
                            }}
                            onImageRemove={() => {
                                setProfilePictureBase64(null);
                                setProfilePicture(null);
                                setRemoveProfilePicture(true);
                            }}
                        />
                    </div>

                    {/* Name */}
                    <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-300 pl-2 mb-2">
                            Name <span className="text-red-500">*</span>
                        </p>
                        <InputGroup>
                            <InputGroupInput
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    if (errors.name) setErrors({ ...errors, name: undefined });
                                }}
                                className={errors.name ? "border-red-500" : ""}
                            />
                        </InputGroup>
                        {errors.name && (
                            <p className="text-red-500 text-xs mt-1 pl-2">{errors.name}</p>
                        )}
                    </div>

                    {/* Phone Number */}
                    <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-300 pl-2 mb-2">
                            Mobile Number <span className="text-red-500">*</span>
                        </p>
                        <PhoneInput
                            international
                            defaultCountry="IN"
                            value={phone}
                            onChange={(value) => {
                                setPhone(value);
                                if (errors.phone) setErrors({ ...errors, phone: undefined });
                            }}
                            className={`flex h-10 w-full rounded-md border ${errors.phone ? 'border-red-500' : 'border-input'} bg-background px-3 py-2 text-sm`}
                        />
                        {errors.phone && (
                            <p className="text-red-500 text-xs mt-1 pl-2">{errors.phone}</p>
                        )}
                        {phoneCountry && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 pl-2">
                                Detected Country: {getCountryName()}
                            </p>
                        )}
                    </div>

                    {/* Gender */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-3">Gender</h4>
                        <RadioGroup value={gender} onValueChange={setGender}>
                            <div className="flex items-center gap-3">
                                <RadioGroupItem value="male" id="r1" />
                                <Label htmlFor="r1" className="cursor-pointer">Male</Label>
                            </div>
                            <div className="flex items-center gap-3">
                                <RadioGroupItem value="female" id="r2" />
                                <Label htmlFor="r2" className="cursor-pointer">Female</Label>
                            </div>
                            <div className="flex items-center gap-3">
                                <RadioGroupItem value="other" id="r3" />
                                <Label htmlFor="r3" className="cursor-pointer">Others</Label>
                            </div>
                        </RadioGroup>
                    </div>

                    {/* Age */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-300 pl-2 mb-2">Age</h4>
                        <InputGroup>
                            <InputGroupInput
                                placeholder="Enter your Age"
                                type="number"
                                value={age}
                                onChange={(e) => {
                                    setAge(e.target.value);
                                    if (errors.age) setErrors({ ...errors, age: undefined });
                                }}
                                min="9"
                                max="120"
                                className={errors.age ? "border-red-500" : ""}
                            />
                        </InputGroup>
                        {errors.age && (
                            <p className="text-red-500 text-xs mt-1 pl-2">{errors.age}</p>
                        )}
                    </div>

                    {/* Bio */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-300 pl-2 mb-2">About</h4>
                        <InputGroup>
                            <InputGroupTextarea
                                placeholder="Tell us about yourself"
                                value={about}
                                onChange={(e) => setAbout(e.target.value)}
                                maxLength={120}
                                rows={3}
                            />
                            <InputGroupAddon align="block-end">
                                <InputGroupText className="text-muted-foreground text-xs">
                                    {120 - about.length} characters left
                                </InputGroupText>
                            </InputGroupAddon>
                        </InputGroup>
                    </div>

                    {/* Location */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-300 pl-2 mb-2">
                            Location
                            {phoneCountry && (
                                <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                                    (Showing {getCountryName()})
                                </span>
                            )}
                        </h4>
                        <Popover open={open} onOpenChange={setOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    type="button"
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={open}
                                    className="w-full justify-between text-left font-normal"
                                >
                                    <span className="truncate">
                                        {selectedLocation || "Search your city..."}
                                    </span>
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[400px] p-0" align="start">
                                <Command shouldFilter={false}>
                                    <CommandInput
                                        placeholder="Type city, state name..."
                                        value={searchQuery}
                                        onValueChange={setSearchQuery}
                                    />
                                    <CommandList>
                                        <CommandEmpty>
                                            {searchQuery.length < 2
                                                ? "Type at least 2 characters to search..."
                                                : "No location found. Try different keywords."}
                                        </CommandEmpty>
                                        <CommandGroup>
                                            {filteredOptions.length > 0 && (
                                                <div className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400">
                                                    Showing {filteredOptions.length} results
                                                </div>
                                            )}
                                            {filteredOptions.map((location, index) => (
                                                <CommandItem
                                                    key={`${location.value}-${index}`}
                                                    value={location.value}
                                                    onSelect={(currentValue) => {
                                                        setSelectedLocation(currentValue);
                                                        setSearchQuery("");
                                                        setOpen(false);
                                                    }}
                                                >
                                                    <Check
                                                        className={cn(
                                                            "mr-2 h-4 w-4",
                                                            selectedLocation === location.value ? "opacity-100" : "opacity-0"
                                                        )}
                                                    />
                                                    <span className="truncate">{location.label}</span>
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 pl-2">
                            Search by typing your city name (e.g., "Agra", "Mumbai")
                        </p>
                    </div>

                    {/* Skills Section */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-300 pl-2 mb-2">
                            Skills
                        </h4>
                        <SkillsBadges skills={skills} onChange={setSkills} />
                    </div>

                    {/* Payment Methods Section */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-300 pl-2 mb-2">
                            Payment Methods
                        </h4>
                        <PaymentMethodsInput
                            paymentMethods={paymentMethods}
                            onChange={setPaymentMethods}
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                            className="flex-1"
                            disabled={submitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1 bg-orange-600 hover:bg-orange-700"
                            disabled={submitting}
                        >
                            {submitting ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UserEditProfile;

