"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Save,
  UserCircle,
  Mail,
  Lock,
  Bell,
  Shield,
  AlertTriangle,
  Tag,
  Calendar,
  Star,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import SubscriptionDialog from "@/components/ui/subcription/SubscriptionDialog";
import { useForm } from "react-hook-form";
import { useAppSelector, useAppDispatch } from "@/hooks/redux";
import { toast } from "@/utils/toast";
import {
  updateUserProfile,
  changeUserPassword,
} from "@/store/slices/userSlice";
import {
  fetchCurrentSubscription,
  cancelSubscription,
} from "@/store/slices/subscriptionSlice";

// Define the form data structure
interface ProfileFormData {
  personalInfo: {
    firstName: string;
    lastName: string;
    displayName: string;
  };
  contactInfo: {
    email: string;
    phone: string;
  };
  security: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  };
  preferences: {
    twoFactorEnabled: boolean;
    emailNotifications: boolean;
  };
}

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.user);
  const { currentSubscription, loading: subscriptionLoading } = useAppSelector(
    (state) => state.subscription
  );

  const [userType, setUserType] = useState<string | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showSubscriptionDialog, setShowSubscriptionDialog] = useState(false);
  const [subscriptionCancelling, setSubscriptionCancelling] = useState(false);
  const [activeSection, setActiveSection] = useState("personalInfo");
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [passwordVisibility, setPasswordVisibility] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  console.log("Subscription data:", currentSubscription);
  console.log("User data:", user);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    defaultValues: {
      personalInfo: {
        firstName: "",
        lastName: "",
        displayName: "",
      },
      contactInfo: {
        email: "",
        phone: "",
      },
      security: {
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      },
      preferences: {
        twoFactorEnabled: false,
        emailNotifications: true,
      },
    },
  });

  const watchAllFields = watch();

  useEffect(() => {
    if (userType === "vendor") {
      dispatch(fetchCurrentSubscription());
    }
  }, [dispatch, userType]);

  useEffect(() => {
    const type = localStorage.getItem("userType");
    setUserType(type);

    if (user) {
      setValue("personalInfo.firstName", user.firstName || "");
      setValue("personalInfo.lastName", user.lastName || "");
      setValue("personalInfo.displayName", user.username || "");
      setValue("contactInfo.email", user.email || "");
      setValue("contactInfo.phone", user.phone || "");

      if ((user as any).profileImage) {
        setProfileImage((user as any).profileImage);
      }
    }
  }, [user, setValue]);

  const handleCancelSubscription = () => {
    setShowCancelDialog(true);
  };

  const confirmCancelSubscription = async () => {
    setSubscriptionCancelling(true);
    try {
      await dispatch(cancelSubscription()).unwrap();
      setShowCancelDialog(false);
      toast.success("Your subscription has been cancelled successfully");
    } catch (error) {
      toast.error("Failed to cancel subscription");
    } finally {
      setSubscriptionCancelling(false);
    }
  };

  const handleChooseNewPlan = () => {
    setShowSubscriptionDialog(true);
  };

  const getPlanDetails = () => {
    if (!currentSubscription?.plan) return null;

    return {
      name: currentSubscription.plan.name,
      price: currentSubscription.plan.price,
      cycle: currentSubscription.plan.billingCycle,
    };
  };

  const planDetails = getPlanDetails();
  const hasActiveSubscription = currentSubscription?.status === "active";

  const handleImageClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUpdatingProfile(true);

      setProfileImageFile(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);

      const profileData = {
        profileImage: file,
      };

      await dispatch(updateUserProfile(profileData)).unwrap();
      toast.success("Profile image updated successfully");

      if (event.target) {
        event.target.value = "";
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile image");
      console.error("Profile image update error:", error);
    } finally {
      setUpdatingProfile(false);
    }
  };

  const togglePasswordVisibility = (field: "current" | "new" | "confirm") => {
    setPasswordVisibility((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handlePasswordChange = async (passwordData: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }) => {
    try {
      setChangingPassword(true);

      if (passwordData.newPassword !== passwordData.confirmNewPassword) {
        toast.error("New passwords don't match");
        return;
      }

      if (!passwordData.currentPassword) {
        toast.error("Current password is required");
        return;
      }

      if (passwordData.newPassword.length < 8) {
        toast.error("Password must be at least 8 characters");
        return;
      }

      await dispatch(
        changeUserPassword({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        })
      ).unwrap();

      toast.success("Password changed successfully");

      setValue("security.currentPassword", "");
      setValue("security.newPassword", "");
      setValue("security.confirmNewPassword", "");
    } catch (error: any) {
      // Show specific error message if provided by the API
      if (error.message === "Current password is incorrect") {
        toast.error("Current password is incorrect");
      } else {
        toast.error(error.message || "Failed to change password");
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const onSubmit = async (data: ProfileFormData) => {
    try {
      setUpdatingProfile(true);

      if (data.security.newPassword) {
        await handlePasswordChange({
          currentPassword: data.security.currentPassword,
          newPassword: data.security.newPassword,
          confirmNewPassword: data.security.confirmNewPassword,
        });

        delete (data as any).security;
      }

      const profileData: any = {
        firstName: data.personalInfo.firstName,
        lastName: data.personalInfo.lastName,
        username: data.personalInfo.displayName,
        email: data.contactInfo.email,
        phone: data.contactInfo.phone,
        profileImage: profileImageFile || undefined,
      };

      profileData.preferences = {
        twoFactorEnabled: data.preferences.twoFactorEnabled,
        emailNotifications: data.preferences.emailNotifications,
      };

      if (userType === "vendor") {
        profileData.organization = {
          name: `${data.personalInfo.firstName} ${data.personalInfo.lastName}`,
          businessName:
            user?.organization?.businessName ||
            `${data.personalInfo.firstName}'s Business`,
          email: data.contactInfo.email,
          phone: data.contactInfo.phone,
        };
      }

      if (Object.keys(profileData).length > 0) {
        await dispatch(updateUserProfile(profileData)).unwrap();
        toast.success("Profile updated successfully");
      }

      if (profileImageFile) {
        setProfileImageFile(null);
      }
    } catch (error: any) {
      if (!error.message.includes("password")) {
        toast.error(error.message || "Failed to update profile");
      }
    } finally {
      setUpdatingProfile(false);
    }
  };

  const navTabs = [
    {
      id: "personalInfo",
      label: "Personal Info",
      icon: <UserCircle size={20} />,
    },
    { id: "contactInfo", label: "Contact Info", icon: <Mail size={20} /> },
    { id: "security", label: "Security", icon: <Lock size={20} /> },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Profile Settings
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <div className="glass-card p-6 rounded-xl">
            <div className="flex flex-col items-center space-y-4 ">
              <div className="relative">
                <div
                  onClick={updatingProfile ? undefined : handleImageClick}
                  className={`relative w-32 h-32 rounded-full overflow-hidden border-2 ${
                    updatingProfile
                      ? "border-transparent"
                      : "border-gray-100 dark:border-gray-700"
                  } cursor-pointer hover:opacity-90`}
                >
                  {/* Loading spinner that appears during image upload */}
                  {updatingProfile && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black bg-opacity-40">
                      <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
                    </div>
                  )}

                  {/* Animated border that appears during upload */}
                  {updatingProfile && (
                    <div className="absolute inset-[-4px] rounded-full border-4 border-blue-500/30 z-0">
                      <div className="absolute inset-0 border-4 border-blue-500 rounded-full animate-pulse"></div>
                      <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full animate-spin"></div>
                    </div>
                  )}

                  <Image
                    src={
                      (user as any)?.image ||
                      (userType === "vendor" ? "/vendor.jpg" : "/admin.jpg")
                    }
                    alt="Profile"
                    fill
                    className={`object-cover ${
                      updatingProfile ? "opacity-70" : ""
                    }`}
                  />
                  <div
                    className={`absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 ${
                      updatingProfile
                        ? "opacity-0"
                        : "opacity-0 hover:opacity-100"
                    } transition-opacity`}
                  >
                    <Camera size={24} className="text-white" />
                  </div>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  className="hidden"
                  accept="image/*"
                  disabled={updatingProfile}
                />
                <button
                  onClick={updatingProfile ? undefined : handleImageClick}
                  disabled={updatingProfile}
                  className={`absolute bottom-0 right-0 p-2 rounded-full transition-colors ${
                    updatingProfile
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-500 hover:bg-blue-600"
                  }`}
                >
                  {updatingProfile ? (
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                  ) : (
                    <Camera size={16} className="text-white" />
                  )}
                </button>
              </div>
              <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {user
                    ? `${user.firstName} ${user.lastName}`
                    : userType === "vendor"
                    ? "Vendor User"
                    : "Admin User"}
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  {user?.email ||
                    (userType === "vendor"
                      ? "vendor@texttile.com"
                      : "admin@texttile.com")}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <nav className="space-y-1">
                {navTabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSection(tab.id)}
                    className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-colors ${
                      activeSection === tab.id
                        ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`}
                  >
                    <span className="mr-3">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>

            {userType === "vendor" && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  Subscription Status
                </h3>

                {subscriptionLoading ? (
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 flex justify-center">
                    <Loader2 className="animate-spin h-5 w-5 text-blue-500" />
                  </div>
                ) : hasActiveSubscription && planDetails ? (
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                    <div className="flex items-center">
                      <Star
                        size={18}
                        className="text-blue-600 dark:text-blue-400 mr-2"
                      />
                      <span className="font-medium text-gray-900 dark:text-white">
                        {planDetails.name} Plan
                      </span>
                    </div>
                    <div className="flex items-center mt-2 text-sm">
                      <Tag
                        size={14}
                        className="text-gray-500 dark:text-gray-400 mr-2"
                      />
                      <span className="font-medium text-gray-900 dark:text-white">
                        ₹{planDetails.price.toLocaleString("en-IN")}
                      </span>
                      <span className="ml-1 text-gray-500 dark:text-gray-400">
                        /{planDetails.cycle}
                      </span>
                    </div>
                    {currentSubscription?.endDate && (
                      <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        <Calendar size={14} className="inline mr-2" />
                        Expires:{" "}
                        {new Date(
                          currentSubscription.endDate
                        ).toLocaleDateString()}
                      </div>
                    )}
                    <div className="mt-3 flex flex-col gap-2">
                      <Link
                        href="/vendor-subscription-details"
                        className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 flex items-center justify-center"
                      >
                        View Subscription Details
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3">
                    <div className="flex items-start">
                      <AlertTriangle
                        size={18}
                        className="text-amber-600 dark:text-amber-400 mt-0.5 mr-2"
                      />
                      <div>
                        <p className="font-medium text-amber-800 dark:text-amber-300">
                          No active subscription
                        </p>
                        <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                          You don't have an active subscription plan.
                        </p>
                        <button
                          onClick={handleChooseNewPlan}
                          className="mt-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                        >
                          Choose a Plan
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="glass-card p-6 rounded-xl">
            <form onSubmit={handleSubmit(onSubmit)}>
              {activeSection === "personalInfo" && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <UserCircle size={20} />
                    <h2 className="text-lg font-semibold">
                      Personal Information
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm text-gray-600 dark:text-gray-400">
                        First Name
                      </label>
                      <input
                        type="text"
                        {...register("personalInfo.firstName", {
                          required: "First name is required",
                        })}
                        className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                          errors.personalInfo?.firstName
                            ? "border-red-500 dark:border-red-500"
                            : "border-gray-200 dark:border-gray-700"
                        } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500`}
                        placeholder="Enter your first name"
                      />
                      {errors.personalInfo?.firstName && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.personalInfo.firstName.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm text-gray-600 dark:text-gray-400">
                        Last Name
                      </label>
                      <input
                        type="text"
                        {...register("personalInfo.lastName", {
                          required: "Last name is required",
                        })}
                        className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                          errors.personalInfo?.lastName
                            ? "border-red-500 dark:border-red-500"
                            : "border-gray-200 dark:border-gray-700"
                        } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500`}
                        placeholder="Enter your last name"
                      />
                      {errors.personalInfo?.lastName && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.personalInfo.lastName.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="block text-sm text-gray-600 dark:text-gray-400">
                        Username
                      </label>
                      <input
                        type="text"
                        {...register("personalInfo.displayName")}
                        className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
                        placeholder="Enter display name"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeSection === "contactInfo" && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <Mail size={20} />
                    <h2 className="text-lg font-semibold">
                      Contact Information
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm text-gray-600 dark:text-gray-400">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        {...register("contactInfo.phone", {
                          required: "Phone number is required",
                          maxLength: {
                            value: 10,
                            message: "Phone number must be 10 digits",
                          },
                          pattern: {
                            value: /^\d{10}$/,
                            message: "Phone number must be 10 digits",
                          },
                          onChange: (e) => {
                            e.target.value = e.target.value.replace(
                              /[^0-9]/g,
                              ""
                            );
                          },
                        })}
                        className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                          errors.contactInfo?.phone
                            ? "border-red-500 dark:border-red-500"
                            : "border-gray-200 dark:border-gray-700"
                        } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500`}
                        placeholder="Enter phone number"
                      />
                      {errors.contactInfo?.phone && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.contactInfo.phone.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeSection === "security" && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <Lock size={20} />
                    <h2 className="text-lg font-semibold">Security Settings</h2>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm text-gray-600 dark:text-gray-400">
                        Current Password
                      </label>
                      <div className="relative">
                        <input
                          type={
                            passwordVisibility.current ? "text" : "password"
                          }
                          {...register("security.currentPassword", {
                            required: watchAllFields.security.newPassword
                              ? "Current password is required to set a new password"
                              : false,
                          })}
                          className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                            errors.security?.currentPassword
                              ? "border-red-500 dark:border-red-500"
                              : "border-gray-200 dark:border-gray-700"
                          } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500`}
                          placeholder="Enter current password"
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                          onClick={() => togglePasswordVisibility("current")}
                        >
                          {passwordVisibility.current ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                      {errors.security?.currentPassword && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.security.currentPassword.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm text-gray-600 dark:text-gray-400">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={passwordVisibility.new ? "text" : "password"}
                          {...register("security.newPassword", {
                            minLength: {
                              value: 8,
                              message: "Password must be at least 8 characters",
                            },
                          })}
                          className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
                          placeholder="Enter new password"
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                          onClick={() => togglePasswordVisibility("new")}
                        >
                          {passwordVisibility.new ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                      {errors.security?.newPassword && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.security.newPassword.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm text-gray-600 dark:text-gray-400">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <input
                          type={
                            passwordVisibility.confirm ? "text" : "password"
                          }
                          {...register("security.confirmNewPassword", {
                            validate: (value: any) =>
                              value === watchAllFields.security.newPassword ||
                              "Passwords do not match",
                          })}
                          className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                            errors.security?.confirmNewPassword
                              ? "border-red-500 dark:border-red-500"
                              : "border-gray-200 dark:border-gray-700"
                          } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500`}
                          placeholder="Confirm new password"
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                          onClick={() => togglePasswordVisibility("confirm")}
                        >
                          {passwordVisibility.confirm ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                      {errors.security?.confirmNewPassword && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.security.confirmNewPassword.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  disabled={!isDirty || updatingProfile || changingPassword}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {updatingProfile || changingPassword ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      {changingPassword ? "Changing Password..." : "Saving..."}
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {showCancelDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Cancel Subscription
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              Are you sure you want to cancel your subscription? You will lose
              access to premium features and will need to choose a new plan to
              access them again.
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setShowCancelDialog(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                No, Keep My Plan
              </button>
              <button
                onClick={confirmCancelSubscription}
                disabled={subscriptionCancelling}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {subscriptionCancelling ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  <>Yes, Cancel Subscription</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <SubscriptionDialog
        isOpen={showSubscriptionDialog}
        onClose={() => setShowSubscriptionDialog(false)}
        fullScreen={true}
      />
    </motion.div>
  );
}
