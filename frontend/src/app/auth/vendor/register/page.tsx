"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "../../../../utils/toast";
import { authAPI } from "../../../../utils/api";
import { motion } from "framer-motion";
import {
  CheckCircle,
  XCircle,
  Upload,
  AlertCircle,
  Trash,
  ChevronDown,
  Sparkles,
  Check,
  ShieldCheck,
} from "lucide-react";
import LocationDropdown from "@/components/ui/LocationDropdown";

// Validation regex patterns
const VALIDATION_PATTERNS = {
  name: /^[a-zA-Z\s]{2,50}$/,
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  phone: /^[6-9]\d{9}$/,
  password:
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  username: /^[a-zA-Z0-9_]{3,20}$/,
  website: /^(https?:\/\/)?(www\.)?[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/\S*)?$/,
  gstNumber: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
  panNumber: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
  postalCode: /^[1-9][0-9]{5}$/,
  yearEstablished: /^(19|20)\d{2}$/,
};

export default function VendorRegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [stepLoading, setStepLoading] = useState(false); // Add this state for step transitions
  // Add state for submission confirmation screen
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add state variables for email verification
  const [verificationCode, setVerificationCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const sendingOtpRef = useRef(false);

  const [formData, setFormData] = useState({
    // Personal information
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    username: "",
    // Organization details
    organizationDetails: {
      name: "",
      website: "",
      gstNumber: "",
      panNumber: "",
      businessType: "",
      yearEstablished: "",
      email: "",
      phone: "",
    },
    // Address information
    address: {
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "India",
    },
    // Document uploads
    documents: {} as Record<string, File | null>,
  });

  // Required documents state
  const [requiredDocuments, setRequiredDocuments] = useState<string[]>([]);
  const [loadingDocuments, setLoadingDocuments] = useState(false);
  const [documentErrors, setDocumentErrors] = useState<Record<string, string>>(
    {}
  );

  // Connected live plans from Admin Settings
  const [availablePlans, setAvailablePlans] = useState<
    Array<{ id: string; name: string; price: number | string; billingCycle: string }>
  >([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [isPlanMenuOpen, setIsPlanMenuOpen] = useState(false);
  const planMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (planMenuRef.current && !planMenuRef.current.contains(event.target as Node)) {
        setIsPlanMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000/api";
    const params =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const requestedPlan = params?.get("plan") || "";
    const requestedPlanName = params?.get("planName") || "";

    fetch(`${apiBase}/subscription/plans`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { plans: [] }))
      .then((data) => {
        const list = Array.isArray(data?.plans) ? data.plans : [];
        setAvailablePlans(list);
        if (list.length > 0) {
          const matched =
            list.find((p: any) => p.id === requestedPlan) ||
            list.find(
              (p: any) =>
                requestedPlanName &&
                p.name?.toLowerCase() === requestedPlanName.toLowerCase()
            ) ||
            list.find(
              (p: any) =>
                requestedPlan &&
                p.name?.toLowerCase() === requestedPlan.toLowerCase()
            ) ||
            list[0];
          if (matched) {
            setSelectedPlanId(matched.id);
            localStorage.setItem("preferredSubscriptionPlanId", matched.id);
          }
        }
      })
      .catch(() => {});
  }, []);

  // Fetch required documents from the backend
  useEffect(() => {
    async function fetchRequiredDocuments() {
      setLoadingDocuments(true);
      try {
        const response = await authAPI.getRequiredDocuments();
        setRequiredDocuments(response.documents || []);
      } catch (error) {
        console.error("Failed to fetch required documents:", error);
        // Fallback to default required documents
        setRequiredDocuments([
          "GST Registration Certificate",
          "PAN Card",
          "Business Registration/Certificate of Incorporation",
        ]);
      } finally {
        setLoadingDocuments(false);
      }
    }
    fetchRequiredDocuments();
  }, []);

  // Username availability check state
  const [usernameStatus, setUsernameStatus] = useState<{
    isChecking: boolean;
    isAvailable?: boolean;
    message?: string;
  }>({ isChecking: false });

  // Ref for debouncing username check
  const usernameCheckTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [section, field] = name.split(".");
      setFormData({
        ...formData,
        [section]: {
          ...(formData[section as keyof typeof formData] as Record<
            string,
            any
          >),
          [field]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  // Handle username check with better error handling
  const checkUsernameAvailability = async (username: string) => {
    if (!username || username.length < 3) return;
    setUsernameStatus({ isChecking: true });
    try {
      const response = await authAPI.checkUsername(username);
      setUsernameStatus({
        isChecking: false,
        isAvailable: response.isAvailable,
        message: response.message,
      });
    } catch (error: any) {
      console.error("Username check error:", error);
      // Default to allowing the username when there's an error
      // This prevents blocking registration in case of backend issues
      setUsernameStatus({
        isChecking: false,
        isAvailable: true,
        message: "Username seems available",
      });
    }
  };

  // Debounce username check
  const debouncedUsernameCheck = (username: string) => {
    if (usernameCheckTimeout.current) {
      clearTimeout(usernameCheckTimeout.current);
    }
    usernameCheckTimeout.current = setTimeout(() => {
      checkUsernameAvailability(username);
    }, 500);
  };

  // Special handler for username field
  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Update form data
    setFormData({
      ...formData,
      [name]: value,
    });
    // Check username availability
    if (name === "username" && value.length >= 3) {
      setUsernameStatus({ isChecking: true });
      debouncedUsernameCheck(value);
    } else if (name === "username") {
      setUsernameStatus({ isChecking: false });
    }
  };

  // Handle document file change
  const handleDocumentChange = (documentName: string, file: File | null) => {
    setFormData({
      ...formData,
      documents: {
        ...formData.documents,
        [documentName]: file,
      },
    });
    // Clear error when valid file is provided
    if (file) {
      setDocumentErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[documentName];
        return newErrors;
      });
    }
  };

  // Handle location selection using LocationDropdown
  const handleStateSelect = (state: string) => {
    setFormData({
      ...formData,
      address: {
        ...formData.address,
        state: state,
      },
    });
  };

  const handleDistrictSelect = (district: string) => {
    setFormData({
      ...formData,
      address: {
        ...formData.address,
        city: district,
      },
    });
  };

  // Modify the validateDocuments function to be more strict
  const validateDocuments = () => {
    const errors: Record<string, string> = {};
    let isValid = true;
    requiredDocuments.forEach((doc) => {
      const file = formData.documents[doc];
      if (!file) {
        errors[doc] = `${doc} is required`;
        isValid = false;
      } else {
        // Validate file type
        const extension = file.name.split(".").pop()?.toLowerCase();
        const validExtensions = ["pdf", "doc", "docx", "jpg", "jpeg", "png"];
        if (extension && !validExtensions.includes(extension)) {
          errors[doc] =
            "Invalid file type. Please use PDF, DOC, or image files";
          isValid = false;
        }

        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
          errors[doc] = "File size exceeds the 10MB limit";
          isValid = false;
        }
      }
    });

    setDocumentErrors(errors);
    return isValid;
  };

  // Validation functions
  const validatePersonalInfo = () => {
    const errors: string[] = [];

    if (!VALIDATION_PATTERNS.name.test(formData.firstName)) {
      errors.push("First name should only contain letters (2-50 characters)");
    }

    if (!VALIDATION_PATTERNS.name.test(formData.lastName)) {
      errors.push("Last name should only contain letters (2-50 characters)");
    }

    if (!VALIDATION_PATTERNS.email.test(formData.email)) {
      errors.push("Please enter a valid email address");
    }

    if (!VALIDATION_PATTERNS.phone.test(formData.phone)) {
      errors.push("Phone number should be 10 digits starting with 6-9");
    }

    if (
      formData.username &&
      !VALIDATION_PATTERNS.username.test(formData.username)
    ) {
      errors.push(
        "Username should be 3-20 characters (letters, numbers, underscore)"
      );
    }

    return { isValid: errors.length === 0, errors };
  };

  const validateOrganizationDetails = () => {
    const errors: string[] = [];

    if (!VALIDATION_PATTERNS.name.test(formData.organizationDetails.name)) {
      errors.push(
        "Organization name should only contain letters (2-50 characters)"
      );
    }

    if (
      !VALIDATION_PATTERNS.gstNumber.test(
        formData.organizationDetails.gstNumber
      )
    ) {
      errors.push("Please enter a valid GST number (format: 22AAAAA0000A1Z5)");
    }

    if (
      formData.organizationDetails.panNumber &&
      !VALIDATION_PATTERNS.panNumber.test(
        formData.organizationDetails.panNumber
      )
    ) {
      errors.push("Please enter a valid PAN number (format: ABCDE1234F)");
    }

    if (
      formData.organizationDetails.website &&
      !VALIDATION_PATTERNS.website.test(formData.organizationDetails.website)
    ) {
      errors.push("Please enter a valid website URL");
    }

    if (
      formData.organizationDetails.yearEstablished &&
      !VALIDATION_PATTERNS.yearEstablished.test(
        formData.organizationDetails.yearEstablished
      )
    ) {
      errors.push("Year established should be a valid year (e.g., 2010)");
    }

    return { isValid: errors.length === 0, errors };
  };

  const validateAddress = () => {
    const errors: string[] = [];

    if (
      !formData.address.addressLine1 ||
      formData.address.addressLine1.trim().length < 5
    ) {
      errors.push("Address line 1 should be at least 5 characters");
    }

    if (!formData.address.city || formData.address.city.trim().length < 2) {
      errors.push("Please select a valid city/district");
    }

    if (!formData.address.state || formData.address.state.trim().length < 2) {
      errors.push("Please select a valid state");
    }

    if (!VALIDATION_PATTERNS.postalCode.test(formData.address.postalCode)) {
      errors.push("Please enter a valid 6-digit postal code");
    }

    return { isValid: errors.length === 0, errors };
  };

  // Replace function to send verification code
  const handleSendVerificationCode = async () => {
    if (sendingOtpRef.current || isVerifying || resendTimer > 0) return;

    // Validate email first
    if (!VALIDATION_PATTERNS.email.test(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    sendingOtpRef.current = true;
    setIsCodeSent(false);
    setIsVerifying(true);
    setVerificationError("");

    try {
      // Use the appropriate API endpoint for verification
      await authAPI.sendRegistrationVerificationEmail(
        formData.email,
        formData.firstName
      );

      setIsCodeSent(true);
      toast.success("Verification code sent to your email");

      // Start the resend timer (30 seconds)
      setResendTimer(30);
      const interval = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error: any) {
      console.error("Error sending verification code:", error);
      const errorMessage = error.message || "Failed to send verification code";
      toast.error(errorMessage);
    } finally {
      sendingOtpRef.current = false;
      setIsVerifying(false);
    }
  };

  useMemo(() => {
    // Start the resend timer if a code has been sent
    if (isCodeSent && resendTimer === 0) {
      const timer = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0; // Reset timer
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer); // Cleanup on unmount
    }
  }, [isCodeSent, resendTimer]);
  // Add function to verify code
  const handleVerifyCode = async () => {
    if (!verificationCode.trim()) {
      setVerificationError("Please enter the verification code");
      return;
    }

    setIsVerifying(true);
    setVerificationError("");

    try {
      // Use the API endpoint to verify the code
      const response = await authAPI.checkEmailCodeForRegistration(
        formData.email,
        verificationCode
      );

      if (response.success) {
        setIsEmailVerified(true);
        toast.success("Email verified successfully!");
      } else {
        setVerificationError(
          response.message || "Invalid verification code. Please try again."
        );
      }
    } catch (error: any) {
      console.error("Error verifying code:", error);
      setVerificationError(
        error.message || "Failed to verify code. Please try again."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  // Modify the nextStep function to include loading state
  const nextStep = async () => {
    setStepLoading(true); // Start loading when button is clicked

    try {
      if (step === 1) {
        // Validate personal information
        const { isValid, errors } = validatePersonalInfo();
        if (!isValid) {
          errors.forEach((error) => toast.error(error));
          setStepLoading(false);
          return;
        }

        // Check if email already exists before proceeding to verification step
        try {
          const response = await authAPI.checkEmailExists(formData.email);
          if (response.exists) {
            toast.error(
              "This email is already registered. Please use a different email or login to your existing account."
            );
            setStepLoading(false);
            return;
          }
          // Send a single 6-digit verification code when moving to step 2
          await handleSendVerificationCode();
        } catch (error) {
          console.error("Error checking email:", error);
          toast.error("Failed to verify email availability. Please try again.");
          setStepLoading(false);
          return;
        }
      } else if (step === 2) {
        // Verify email before proceeding
        if (!isEmailVerified) {
          toast.error("Please verify your email address before continuing");
          setStepLoading(false);
          return;
        }
      } else if (step === 3) {
        // Validate organization details
        const { isValid, errors } = validateOrganizationDetails();
        if (!isValid) {
          errors.forEach((error) => toast.error(error));
          setStepLoading(false);
          return;
        }
      } else if (step === 4) {
        // Validate address
        const { isValid, errors } = validateAddress();
        if (!isValid) {
          errors.forEach((error) => toast.error(error));
          setStepLoading(false);
          return;
        }
      } else if (step === 5) {
        // Validate documents
        if (!validateDocuments()) {
          toast.error(
            "Please upload all required documents in the correct format"
          );
          setStepLoading(false);
          return;
        }
      }

      // All validation passed, proceed to next step
      setStep(step + 1);
      window.scrollTo(0, 0);
    } catch (error) {
      console.error("Error moving to next step:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setStepLoading(false); // Always reset loading state
    }
  };

  const prevStep = () => {
    setStep(step - 1);
    window.scrollTo(0, 0);
  };

  // Enhance the handleSubmit function with better error handling
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all sections before submission
    const personalValidation = validatePersonalInfo();
    const organizationValidation = validateOrganizationDetails();
    const addressValidation = validateAddress();
    const documentsValidation = validateDocuments();

    if (!personalValidation.isValid) {
      personalValidation.errors.forEach((error) => toast.error(error));
      setStep(1); // Go back to personal info step
      return;
    }

    if (!organizationValidation.isValid) {
      organizationValidation.errors.forEach((error) => toast.error(error));
      setStep(2); // Go back to organization details step
      return;
    }

    if (!addressValidation.isValid) {
      addressValidation.errors.forEach((error) => toast.error(error));
      setStep(3); // Go back to address step
      return;
    }

    if (!documentsValidation) {
      toast.error("Please upload all required documents before submitting");
      return;
    }

    // Show the submission confirmation screen
    setIsSubmitting(true);
    setLoading(true);

    try {
      // Create a simple FormData object with a more straightforward structure
      const formDataToSend = new FormData();

      // Add personal details
      formDataToSend.append("firstName", formData.firstName);
      formDataToSend.append("lastName", formData.lastName);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("phone", formData.phone);
      formDataToSend.append("username", formData.username || "");

      // Add organization details and address as stringified JSON objects
      formDataToSend.append(
        "organizationDetails",
        JSON.stringify(formData.organizationDetails)
      );
      formDataToSend.append("address", JSON.stringify(formData.address));

      // Simplify document handling - use consistent naming convention
      let docCount = 0;
      for (const docName in formData.documents) {
        const file = formData.documents[docName];
        if (file) {
          // Use consistent field naming for better backend handling
          formDataToSend.append(`doc${docCount}`, file);
          formDataToSend.append(`docName${docCount}`, docName);
          docCount++;
        }
      }
      formDataToSend.append("documentCount", docCount.toString());

      console.log("Submitting vendor registration form...");
      // Submit the form with file data
      const response = await authAPI.registerWithFiles(formDataToSend);
      console.log("Registration successful:", response);
      toast.success("Registration successful! Please wait for admin approval.");

      // Short delay to ensure user sees success message before redirect
      setTimeout(() => {
        router.push("/auth/login");
      }, 2000);
    } catch (error: any) {
      console.error("Registration error:", error);

      // Extract detailed error information if available
      let errorMessage =
        "Registration failed. Please try again or contact support.";

      if (error.response) {
        // The server responded with an error status
        const serverError = error.response.data;
        errorMessage = serverError.message || serverError.error || errorMessage;

        // If we have more detailed error information
        if (serverError.details) {
          errorMessage += `: ${serverError.details}`;
        }

        console.error("Server error details:", serverError);
      } else if (error.message) {
        // Regular error with message property
        errorMessage = error.message;
      }

      toast.error(errorMessage);
      setIsSubmitting(false); // Return to form if there's an error

      // If it's a document upload error, go back to documents tab
      if (errorMessage.toLowerCase().includes("document")) {
        setStep(4);
      }
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => {
    return (
      <div className="mb-6">
        <div className="flex justify-between relative">
          {/* Progress Bar */}
          <div className="absolute top-1/3 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700 -z-10"></div>
          <div
            className="absolute top-1/3 left-0 h-1 bg-blue-600 -z-10 transition-all duration-300"
            style={{ width: `${((step - 1) / 4) * 100}%` }}
          ></div>

          {/* Step 1 */}
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-10 h-10 flex items-center justify-center rounded-full border-2 ${
                step >= 1
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              }`}
            >
              {step > 1 ? (
                <CheckCircle size={20} />
              ) : (
                <span className="text-sm font-medium">1</span>
              )}
            </div>
            <span
              className={`text-xs ${
                step >= 1
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              Personal
            </span>
          </div>

          {/* Step 2 - Email Verification (New) */}
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-10 h-10 flex items-center justify-center rounded-full border-2 ${
                step >= 2
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              }`}
            >
              {step > 2 ? (
                <CheckCircle size={20} />
              ) : (
                <span className="text-sm font-medium">2</span>
              )}
            </div>
            <span
              className={`text-xs ${
                step >= 2
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              Verify
            </span>
          </div>

          {/* Step 3 (Previously Step 2) */}
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-10 h-10 flex items-center justify-center rounded-full border-2 ${
                step >= 3
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              }`}
            >
              {step > 3 ? (
                <CheckCircle size={20} />
              ) : (
                <span className="text-sm font-medium">3</span>
              )}
            </div>
            <span
              className={`text-xs ${
                step >= 3
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              Organization
            </span>
          </div>

          {/* Step 4 (Previously Step 3) */}
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-10 h-10 flex items-center justify-center rounded-full border-2 ${
                step >= 4
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              }`}
            >
              {step > 4 ? (
                <CheckCircle size={20} />
              ) : (
                <span className="text-sm font-medium">4</span>
              )}
            </div>
            <span
              className={`text-xs ${
                step >= 4
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              Address
            </span>
          </div>

          {/* Step 5 - Documents (Previously Step 4) */}
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-10 h-10 flex items-center justify-center rounded-full border-2 ${
                step >= 5
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              }`}
            >
              <span className="text-sm font-medium">5</span>
            </div>
            <span
              className={`text-xs ${
                step >= 5
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              Documents
            </span>
          </div>
        </div>
      </div>
    );
  };

  const renderStep = () => {
    // If we're in submitting state, show confirmation screen
    if (isSubmitting) {
      return renderSubmissionConfirmation();
    }

    switch (step) {
      case 1:
        return (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium mb-1"
                >
                  First Name *{" "}
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                    required
                  />
                </label>
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium mb-1"
                >
                  Last Name *{" "}
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                    required
                  />
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">
                Email Address *{" "}
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                  required
                />
              </label>
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-1">
                Phone Number *{" "}
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                  required
                />
              </label>
            </div>

            <div className="relative">
              <label
                htmlFor="username"
                className="block text-sm font-medium mb-1"
              >
                Username (Optional){" "}
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleUsernameChange}
                  className={`w-full p-2 bg-gray-100 dark:bg-gray-700 border rounded ${
                    usernameStatus.isAvailable === true
                      ? "border-green-500 dark:border-green-500"
                      : usernameStatus.isAvailable === false
                      ? "border-red-500 dark:border-red-500"
                      : "border-gray-300 dark:border-gray-600"
                  }`}
                  placeholder="Choose a unique username"
                  autoComplete="off"
                />
              </label>

              {usernameStatus.isChecking ? (
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  {/* Username availability indicator */}
                  <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Checking availability...
                </span>
              ) : usernameStatus.isAvailable ? (
                <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                  <CheckCircle size={12} />
                  {usernameStatus.message}
                </span>
              ) : (
                <span className="text-red-600 dark:text-red-400 flex items-center gap-1">
                  {/* <XCircle size={12} /> */}
                  {usernameStatus.message}
                </span>
              )}

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                If not provided, we'll use your email as username
              </p>
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="button"
                onClick={nextStep}
                disabled={stepLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors max-sm:text-sm max-sm:px-2 max-sm:py-1 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {stepLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  "Continue"
                )}
              </button>
            </div>
          </motion.div>
        );
      case 2: // New Email Verification Step
        return (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="text-lg font-semibold mb-4">Email Verification</h3>

            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-4">
              <div className="flex gap-3">
                <div className="text-blue-500 dark:text-blue-400 flex-shrink-0">
                  <AlertCircle size={24} />
                </div>
                <div className="text-blue-800 dark:text-blue-300 text-sm">
                  <p className="font-medium mb-1">Verify your email address</p>
                  <p>
                    We've sent a verification code to{" "}
                    <strong>{formData.email}</strong>. Please check your inbox
                    and enter the code below to continue.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="verificationCode"
                  className="block text-sm font-medium mb-1"
                >
                  Verification Code *
                </label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    id="verificationCode"
                    placeholder="Enter 6-digit code"
                    className={`w-full p-2 bg-gray-100 dark:bg-gray-700 border rounded ${
                      verificationError
                        ? "border-red-500 dark:border-red-500"
                        : isEmailVerified
                        ? "border-green-500 dark:border-green-500"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                    value={verificationCode}
                    onChange={(e) => {
                      // Only allow numerical digits (0-9)
                      const numericValue = e.target.value.replace(/\D/g, "");
                      if (numericValue.length <= 6) {
                        setVerificationCode(numericValue);
                      }
                    }}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="one-time-code"
                    maxLength={6}
                    disabled={isEmailVerified || isVerifying}
                  />
                  {!isEmailVerified && (
                    <button
                      type="button"
                      onClick={handleVerifyCode}
                      disabled={isVerifying || verificationCode.length !== 6}
                      className={`px-4 py-2 ${
                        verificationCode.length !== 6
                          ? "bg-gray-400 text-gray-200"
                          : "bg-blue-600 hover:bg-blue-700 text-white"
                      } rounded transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed flex-shrink-0`}
                    >
                      {isVerifying ? (
                        <svg
                          className="animate-spin h-5 w-5"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          />
                        </svg>
                      ) : (
                        "Verify"
                      )}
                    </button>
                  )}
                </div>

                {verificationError && (
                  <p className="text-red-500 text-xs mt-1">
                    {verificationError}
                  </p>
                )}

                {isEmailVerified && (
                  <div className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm mt-1">
                    <CheckCircle size={16} />
                    <span>Email verified successfully!</span>
                  </div>
                )}
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleSendVerificationCode}
                  disabled={isVerifying || resendTimer > 0}
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {resendTimer > 0
                    ? `Resend code in ${resendTimer}s`
                    : "Send verification code"}
                </button>
              </div>

              {isEmailVerified && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-lg p-4 mt-4">
                  <p className="text-green-800 dark:text-green-300 text-sm flex items-center gap-2">
                    <CheckCircle size={18} />
                    <span>
                      Your email has been verified. Click "Continue" to proceed
                      with your registration.
                    </span>
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={prevStep}
                disabled={stepLoading}
                className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors max-sm:text-sm max-sm:px-2 max-sm:py-1 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Back
              </button>

              <button
                type="button"
                onClick={nextStep}
                disabled={!isEmailVerified || stepLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors max-sm:text-sm max-sm:px-2 max-sm:py-1 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {stepLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  "Continue"
                )}
              </button>
            </div>
          </motion.div>
        );
      case 3: // Previously case 2 (Organization Details)
        return (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="text-lg font-semibold mb-4">Organization Details</h3>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="organizationDetails.name"
                  className="block text-sm font-medium mb-1"
                >
                  Organization Name *{" "}
                  <input
                    type="text"
                    id="organizationDetails.name"
                    name="organizationDetails.name"
                    value={formData.organizationDetails.name}
                    onChange={handleChange}
                    className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                    required
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="organizationDetails.gstNumber"
                    className="block text-sm font-medium mb-1"
                  >
                    GST Number *{" "}
                    <input
                      type="text"
                      id="organizationDetails.gstNumber"
                      name="organizationDetails.gstNumber"
                      value={formData.organizationDetails.gstNumber}
                      onChange={handleChange}
                      className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                      required
                    />
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="organizationDetails.panNumber"
                    className="block text-sm font-medium mb-1"
                  >
                    PAN Number{" "}
                    <input
                      type="text"
                      id="organizationDetails.panNumber"
                      name="organizationDetails.panNumber"
                      value={formData.organizationDetails.panNumber}
                      onChange={handleChange}
                      className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="organizationDetails.businessType"
                    className="block text-sm font-medium mb-1"
                  >
                    Business Type{" "}
                    <select
                      id="organizationDetails.businessType"
                      name="organizationDetails.businessType"
                      value={formData.organizationDetails.businessType}
                      onChange={handleChange}
                      className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                    >
                      <option value="">Select Business Type</option>
                      <option value="Importer">Importer</option>
                      <option value="Manufacturer">Manufacturer</option>
                      <option value="Wholesaler">Wholesaler</option>
                      <option value="Retailer">Retailer</option>
                      <option value="Exporter">Exporter</option>
                      <option value="Importer">Importer</option>
                      <option value="Distributor">Distributor</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="organizationDetails.yearEstablished"
                    className="block text-sm font-medium mb-1"
                  >
                    Year Established{" "}
                    <input
                      type="number"
                      id="organizationDetails.yearEstablished"
                      name="organizationDetails.yearEstablished"
                      value={formData.organizationDetails.yearEstablished || ""}
                      onChange={handleChange}
                      className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                      placeholder="e.g. 2010"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label
                  htmlFor="organizationDetails.website"
                  className="block text-sm font-medium mb-1"
                >
                  Website (Optional){" "}
                  <input
                    type="text"
                    id="organizationDetails.website"
                    name="organizationDetails.website"
                    value={formData.organizationDetails.website}
                    onChange={handleChange}
                    className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                    placeholder="https://example.com"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors max-sm:text-sm max-sm:px-2 max-sm:py-1"
              >
                Back
              </button>

              <button
                type="button"
                onClick={nextStep}
                disabled={stepLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors max-sm:text-sm max-sm:px-2 max-sm:py-1 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {stepLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  "Continue"
                )}
              </button>
            </div>
          </motion.div>
        );
      case 4: // Previously case 3 (Address)
        return (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="text-lg font-semibold mb-4">Business Address</h3>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="address.addressLine1"
                  className="block text-sm font-medium mb-1"
                >
                  Address Line 1 *{" "}
                  <input
                    type="text"
                    id="address.addressLine1"
                    name="address.addressLine1"
                    value={formData.address.addressLine1}
                    onChange={handleChange}
                    className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                    required
                    placeholder="Street address, building, etc."
                  />
                </label>
              </div>

              <div>
                <label
                  htmlFor="address.addressLine2"
                  className="block text-sm font-medium mb-1"
                >
                  Address Line 2 (Optional){" "}
                  <input
                    type="text"
                    id="address.addressLine2"
                    name="address.addressLine2"
                    value={formData.address.addressLine2}
                    onChange={handleChange}
                    className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                    placeholder="Apartment, suite, unit, etc."
                  />
                </label>
              </div>

              {/* Replace individual state/city inputs with LocationDropdown */}
              <div className="mb-4">
                <LocationDropdown
                  initialState={formData.address.state}
                  initialDistrict={formData.address.city}
                  onStateChange={handleStateSelect}
                  onDistrictChange={handleDistrictSelect}
                  requiredLevels="district"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="address.postalCode"
                    className="block text-sm font-medium mb-1"
                  >
                    Postal Code *{" "}
                    <input
                      type="text"
                      id="address.postalCode"
                      name="address.postalCode"
                      value={formData.address.postalCode}
                      onChange={handleChange}
                      className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                      required
                    />
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="address.country"
                    className="block text-sm font-medium mb-1"
                  >
                    Country *{" "}
                    <input
                      type="text"
                      id="address.country"
                      name="address.country"
                      value={formData.address.country}
                      onChange={handleChange}
                      className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded"
                      required
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors max-sm:text-sm max-sm:px-2 max-sm:py-1"
              >
                Back
              </button>

              <button
                type="button"
                onClick={nextStep}
                disabled={stepLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors max-sm:text-sm max-sm:px-2 max-sm:py-1 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {stepLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  "Continue"
                )}
              </button>
            </div>
          </motion.div>
        );
      case 5: // Previously case 4 (Documents)
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <h3 className="text-lg font-semibold mb-2">Required Documents</h3>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 rounded-lg p-4 text-sm text-blue-800 dark:text-blue-300 mb-4">
              <p className="flex items-start">
                <AlertCircle size={18} className="mr-2 mt-0.5 flex-shrink-0" />{" "}
                <span>
                  Please upload all required documents. Supported formats are
                  PDF, DOC, JPG, and PNG. Maximum file size is 10MB.
                </span>
              </p>
            </div>

            {loadingDocuments ? (
              <div className="flex justify-center items-center py-10">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto">
                <div className="flex flex-col gap-4">
                  {requiredDocuments.map((docName, index) => (
                    <div
                      key={index}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="p-3 md:p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center">
                            {docName}{" "}
                            <span className="text-red-500 ml-1">*</span>
                          </h4>
                          {formData.documents[docName] && (
                            <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2.5 py-1 rounded-full font-medium">
                              Uploaded
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-3 md:p-4">
                        {!formData.documents[docName] ? (
                          <label className="flex flex-col items-center justify-center h-28 sm:h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800/50 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors group">
                            <div className="flex flex-col items-center justify-center pt-4 pb-4 sm:pt-5 sm:pb-6 px-2 text-center">
                              <Upload className="w-7 h-7 mb-2 text-gray-500 dark:text-gray-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors" />
                              <p className="mb-1 text-sm text-gray-600 dark:text-gray-300">
                                <span className="font-semibold text-blue-600 dark:text-blue-400">
                                  Click to upload
                                </span>
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                PDF, DOC, JPG or PNG (MAX. 10MB)
                              </p>
                            </div>
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0] || null;
                                handleDocumentChange(docName, file);
                              }}
                              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                            />
                          </label>
                        ) : (
                          <div className="flex flex-col h-28 sm:h-32">
                            <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800/30 rounded-lg p-3 h-full flex flex-col justify-between">
                              <div className="flex items-center">
                                <div className="bg-white dark:bg-gray-800 p-1.5 rounded-md mr-2.5 flex-shrink-0">
                                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                                </div>
                                <div className="truncate flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                    {formData.documents[docName]?.name}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {(
                                      formData.documents[docName]?.size /
                                      1024 /
                                      1024
                                    ).toFixed(2)}{" "}
                                    MB
                                  </p>
                                </div>
                              </div>

                              <div className="flex justify-end mt-2">
                                <button
                                  type="button"
                                  className="p-1.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-md hover:bg-red-200 dark:hover:bg-red-800/50 transition-colors flex items-center gap-1"
                                  onClick={() =>
                                    handleDocumentChange(docName, null)
                                  }
                                >
                                  <Trash size={14} />
                                  <span className="text-xs font-medium">
                                    Remove
                                  </span>
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                        {documentErrors[docName] && (
                          <p className="mt-2 text-xs text-red-600 dark:text-red-400">
                            {documentErrors[docName]}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {requiredDocuments.length === 0 && (
                  <div className="text-center py-6 px-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400">
                      No required documents specified by the administrator.
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={prevStep}
                disabled={stepLoading}
                className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors max-sm:text-sm max-sm:px-2 max-sm:py-1 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Back
              </button>

              <button
                type="submit"
                disabled={loading || stepLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed max-sm:text-sm max-sm:px-2 max-sm:py-1 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Registering...
                  </>
                ) : (
                  "Complete Registration"
                )}
              </button>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col justify-center w-full py-2 sm:py-4 relative">
      <div className="glass-card rounded-2xl shadow-xl bg-white dark:bg-[#212836] border border-gray-200 dark:border-gray-700/60 max-w-2xl mx-auto w-full flex flex-col max-h-[calc(100vh-2rem)] backdrop-blur-sm overflow-hidden">
        {/* Header */}
        <div className="shrink-0 pt-6 pb-4 px-6 sm:px-8 border-b border-gray-100 dark:border-gray-800/40">
          <div className="flex flex-col items-center text-center mb-4">
            <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-gray-900 dark:text-white">
              Vendor Registration
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
              <span>No password needed now — set your password securely after Admin approval</span>
            </p>

            {availablePlans.length > 0 && !isSubmitting && (() => {
              const currentPlan =
                availablePlans.find((p) => p.id === selectedPlanId) || availablePlans[0];
              const isCurrentFree =
                Number(currentPlan.price) === 0 || currentPlan.billingCycle === "free";

              return (
                <div ref={planMenuRef} className="relative mt-3.5 inline-block text-left">
                  <button
                    type="button"
                    onClick={() => setIsPlanMenuOpen((prev) => !prev)}
                    aria-haspopup="listbox"
                    aria-expanded={isPlanMenuOpen}
                    className="group inline-flex items-center gap-2.5 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 px-3.5 py-2 text-xs shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                  >
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
                      <Sparkles size={13} className="text-blue-500 dark:text-blue-400" />
                      Plan:
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {currentPlan.name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        isCurrentFree
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                          : "bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30"
                      }`}
                    >
                      {isCurrentFree
                        ? "₹0 Free"
                        : `₹${Number(currentPlan.price).toLocaleString("en-IN")}/${currentPlan.billingCycle}`}
                    </span>
                    <ChevronDown
                      size={14}
                      className={`text-slate-400 transition-transform duration-200 ${
                        isPlanMenuOpen ? "rotate-180 text-blue-400" : ""
                      }`}
                    />
                  </button>

                  {isPlanMenuOpen && (
                    <div
                      role="listbox"
                      aria-label="Choose subscription plan"
                      className="absolute left-1/2 -translate-x-1/2 mt-2 w-64 rounded-xl bg-white dark:bg-[#1a2232] border border-slate-200 dark:border-slate-700 shadow-2xl py-1.5 z-50"
                    >
                      <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-700/70">
                        Select Launch Plan
                      </div>
                      {availablePlans.map((plan) => {
                        const isFree =
                          Number(plan.price) === 0 || plan.billingCycle === "free";
                        const isSelected = plan.id === currentPlan.id;
                        return (
                          <button
                            key={plan.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              setSelectedPlanId(plan.id);
                              localStorage.setItem("preferredSubscriptionPlanId", plan.id);
                              setIsPlanMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left text-xs transition-colors ${
                              isSelected
                                ? "bg-blue-50/90 dark:bg-blue-900/30 text-blue-700 dark:text-blue-200"
                                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{plan.name}</span>
                              <span
                                className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                                  isFree
                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                                }`}
                              >
                                {isFree
                                  ? "₹0 Free"
                                  : `₹${Number(plan.price).toLocaleString("en-IN")}`}
                              </span>
                            </div>
                            {isSelected && (
                              <Check size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Step Indicator - Static (hide during submission confirmation) */}
          {!isSubmitting && renderStepIndicator()}
        </div>

        {/* Form Content */}
        <div className="overflow-y-auto overflow-x-hidden px-6 sm:px-8 pt-4 pb-4 form-scroll relative">
          <form onSubmit={handleSubmit} className="w-full">
            {renderStep()}
          </form>
        </div>

        {/* Footer */}
        {!isSubmitting && (
          <div className="shrink-0 py-3.5 px-6 sm:px-8 border-t border-gray-100 dark:border-gray-800/40 bg-gray-50/50 dark:bg-[#1a202c]/40">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-semibold transition-colors"
                >
                  Log In
                </Link>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced scrollbar styling */}
      <style jsx global>{`
        .form-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .form-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .form-scroll::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.3);
          border-radius: 20px;
          transition: background-color 0.3s ease;
        }
        .form-scroll::-webkit-scrollbar-thumb:hover {
          background-color: rgba(156, 163, 175, 0.5);
        }
        .form-scroll {
          scrollbar-width: thin;
          scrollbar-color: rgba(156, 163, 175, 0.3) transparent;
        }

        /* Add subtle transitions to form inputs */
        input,
        select {
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        input:focus,
        select:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
        }
      `}</style>
    </div>
  );
}

// Replace the throwing error function with a proper implementation
function renderSubmissionConfirmation() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-6"></div>
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        Processing Your Registration
      </h3>
      <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-md">
        Please wait while we submit your registration request. This may take a
        few moments.
      </p>
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-4 max-w-md">
        <p className="text-blue-800 dark:text-blue-300 text-sm">
          Your application will be reviewed by our team. You'll receive a
          confirmation email once your account is approved.
        </p>
      </div>
    </div>
  );
}
