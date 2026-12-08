import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Save, X, Upload, Calendar } from "lucide-react";
import DatePicker from "@/components/ui/DatePicker"; // Import the DatePicker component
import DateRangePicker from "@/components/ui/DateRangePicker"; // Change this import to use DateRangePicker
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import {
  createEmployee,
  updateEmployee,
  fetchEmployees,
} from "@/store/slices/employeesSlice";
import { EmployeeRole } from "@/types/employee";
import LocationDropdown from "@/components/ui/LocationDropdown";
import { toast } from "@/utils/toast";

interface Employee {
  id?: string;
  name: string;
  email?: string;
  mobile: string;
  role: string;
  department: string;
  salary: number;
  paidSalary?: number;
  totalSalary?: number;
  joiningDate: string;
  address: string;
  gender: "male" | "female";
  notes?: string;
  education?: string;
  skills?: string[];
  employeeId?: string;
  emergencyContact?: string;
  image?: string;
  birthDate?: string;
  state?: string;
  district?: string;
  createdAt?: string;
  updatedAt?: string;
  createdById?: string;
  organizationId?: string;
}

interface EmployeeFormProps {
  initialData?: Employee | null;
  isEdit?: boolean;
  onSuccess?: () => void;
  isLoading?: boolean;
  employeeId?: string;
}

export default function EmployeeForm({
  initialData,
  isEdit = false,
  onSuccess,
  isLoading = false,
  employeeId,
}: EmployeeFormProps) {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);
  const [showJoiningDatePicker, setShowJoiningDatePicker] = useState(false); // Add this state

  // Field-level error validation state
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [touchedFields, setTouchedFields] = useState<{
    [key: string]: boolean;
  }>({});

  // Mark a field as touched when user interacts with it
  const handleFieldBlur = (fieldName: string) => {
    setTouchedFields((prev) => ({ ...prev, [fieldName]: true }));
  };

  // Helper function to determine if error should be shown for any field
  const shouldShowError = (fieldName: string): boolean => {
    return (
      (formSubmitted || touchedFields[fieldName]) && !!fieldErrors[fieldName]
    );
  };

  // Helper function to clear error for a specific field
  const clearFieldError = (fieldName: string) => {
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  };

  const [formData, setFormData] = useState<Employee>({
    image: "",
    name: "",
    email: "",
    mobile: "",
    role: "",
    department: "Production",
    salary: 0,
    joiningDate: new Date().toISOString().split("T")[0],
    address: "",
    gender: "male",
    notes: "",
    state: initialData?.state || "",
    district: initialData?.district || "",
  });

  // Check if role is selected to enable department field
  const isRoleSelected = formData.role !== "";

  // Get all values from the EmployeeRole enum for the dropdown
  const roleOptions = Object.values(EmployeeRole);

  // Initialize form with data when editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        // Convert date fields to string format for inputs
        joiningDate: initialData.joiningDate
          ? typeof initialData.joiningDate === "string"
            ? initialData.joiningDate.split("T")[0]
            : new Date(initialData.joiningDate).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        birthDate: initialData.birthDate
          ? typeof initialData.birthDate === "string"
            ? initialData.birthDate.split("T")[0]
            : ""
          : "",
        // Ensure salary is a number
        salary: Number(initialData.salary) || 0,
      });
    }
  }, [initialData]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    // Clear error for this field when user starts typing
    clearFieldError(name);

    // For numerical fields, convert to number
    if (name === "salary") {
      const numValue = parseFloat(value) || 0;
      setFormData((prev) => ({ ...prev, [name]: numValue }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Function to handle custom role input
  const handleCustomRoleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    clearFieldError("role");
    setFormData((prev) => ({ ...prev, role: e.target.value }));
  };

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearProfilePreview = () => {
    setProfilePreview(null);
    setProfileFile(null);
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobileRegex = /^[6-9]\d{9}$/;
  const salaryRegex = /^\d+(\.\d{1,2})?$/;
  const nameRegex = /^[a-zA-Z\s.]+$/;
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

  // Comprehensive validation function
  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    // Name validation
    if (!formData.name.trim()) {
      errors.name = "Employee name is required";
    } else if (!nameRegex.test(formData.name.trim())) {
      errors.name = "Name should only contain letters, spaces, and dots";
    }

    // Mobile validation
    if (!formData.mobile.trim()) {
      errors.mobile = "Mobile number is required";
    } else if (!mobileRegex.test(formData.mobile.trim())) {
      errors.mobile = "Enter a valid 10-digit mobile number starting with 6-9";
    }

    // Email validation (optional but if provided must be valid)
    if (
      formData.email &&
      formData.email.trim() &&
      !emailRegex.test(formData.email.trim())
    ) {
      errors.email = "Enter a valid email address";
    }

    // Role validation
    if (!formData.role || !formData.role.trim()) {
      errors.role = "Role is required";
    }

    // Department validation (required when role is selected)
    if (
      isRoleSelected &&
      (!formData.department || !formData.department.trim())
    ) {
      errors.department = "Department is required";
    }

    // Salary validation
    if (
      formData.salary === undefined ||
      formData.salary === null ||
      formData.salary === 0
    ) {
      errors.salary = "Salary must be greater than 0";
    } else if (!salaryRegex.test(String(formData.salary))) {
      errors.salary = "Salary must be a valid number (up to 2 decimal places)";
    }

    // Joining date validation
    if (!formData.joiningDate || !dateRegex.test(formData.joiningDate)) {
      errors.joiningDate =
        "Joining date is required and must be in YYYY-MM-DD format";
    }

    // Birth date validation (optional but if provided must be valid)
    if (
      formData.birthDate &&
      formData.birthDate !== "" &&
      !dateRegex.test(formData.birthDate)
    ) {
      errors.birthDate = "Birth date must be in YYYY-MM-DD format";
    }

    // Gender validation
    if (
      !formData.gender ||
      (formData.gender !== "male" && formData.gender !== "female")
    ) {
      errors.gender = "Gender is required";
    }

    // Emergency contact validation (optional but if provided must be valid)
    if (
      formData.emergencyContact &&
      formData.emergencyContact.trim() &&
      !mobileRegex.test(formData.emergencyContact.trim())
    ) {
      errors.emergencyContact =
        "Emergency contact must be a valid 10-digit mobile number starting with 6-9";
    }

    setFieldErrors(errors);

    // Show toast for first error found
    const errorKeys = Object.keys(errors);
    if (errorKeys.length > 0) {
      toast.error(errors[errorKeys[0]]);
    }

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form using field-level validation
    setFormSubmitted(true);
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      // Build FormData for file upload
      const data = new FormData() as any;
      Object.entries(formData).forEach(([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== "" &&
          key !== "image"
        ) {
          data.append(key, value as any);
        }
      });
      if (profileFile) {
        data.append("image", profileFile);
      }

      if (isEdit && employeeId) {
        // Update existing employee
        try {
          const result = await dispatch(
            updateEmployee({
              id: employeeId,
              data,
            })
          )
            .unwrap()
            .then((res) => {
              // Check if the response is an object with a message property
              if (res && typeof res === "object" && "message" in res) {
                // toast.success(res.message);
              } else {
                // toast.error("Failed to update employee data. Please try again.");
              }
            })
            .catch((error) => {
              // Handle error if needed
              console.error("Error updating employee:", error);
              // toast.error("Failed to update employee data. Please try again.");
            });

          // Refresh employee data - call without parameters
          await dispatch(fetchEmployees({}));

          // Show success message - only show toast if we get here (no errors thrown)
          toast.success("Employee updated successfully!");

          // Navigate user back to employees list
          if (onSuccess) {
            onSuccess();
          } else {
            router.push("/employees");
          }
        } catch (error) {
          toast.error("Failed to update employee data. Please try again.");
          console.error("Error updating employee:", error);
        }
        return; // Return early to prevent further state updates
      } else {
        // Create new employee
        try {
          const result = await dispatch(createEmployee(data)).unwrap();

          // Refresh employee data - call without parameters
          await dispatch(fetchEmployees({}));

          // Show success message
          toast.success("Employee created successfully!");

          // Navigate user back to employees list
          if (onSuccess) {
            onSuccess();
          } else {
            router.push("/employees");
          }
        } catch (error) {
          toast.error("Failed to create employee. Please try again.");
          console.error("Error creating employee:", error);
        }
        return; // Return early to prevent further state updates
      }
    } catch (error) {
      console.error("Error submitting employee data:", error);
      // Only show the error toast here, not the success toast
      setFormError(
        typeof error === "string"
          ? error
          : "An error occurred while saving employee data"
      );
      toast.error("Failed to save employee data");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get profile image based on gender (for preview when no custom image)
  const getDefaultProfileImage = (gender: string) => {
    if (gender === "female") {
      const randomIndex = Math.floor(Math.random() * 2) + 1;
      return `/woman2.jpg`;
    } else {
      const randomIndex = Math.floor(Math.random() * 3) + 1;
      return `/boy2.jpg`;
    }
  };

  // Handle location changes
  const handleStateChange = (state: string) => {
    setFormData((prev) => ({
      ...prev,
      state,
      district: "", // Reset district when state changes
    }));
  };

  const handleDistrictChange = (district: string) => {
    setFormData((prev) => ({
      ...prev,
      district,
    }));
  };

  // Replace the Birth Date input field with custom DatePicker
  const handleBirthDateChange = (date: Date) => {
    clearFieldError("birthDate");
    const formattedDate = date.toISOString().split("T")[0];
    setFormData((prev) => ({
      ...prev,
      birthDate: formattedDate,
    }));
    setShowBirthDatePicker(false);
  };

  // Add this handler for joining date selection
  const handleJoiningDateSelection = ({
    startDate,
  }: {
    startDate: Date;
    endDate: Date;
  }) => {
    clearFieldError("joiningDate");
    const formattedDate = startDate.toISOString().split("T")[0];
    setFormData((prev) => ({
      ...prev,
      joiningDate: formattedDate,
    }));
    setShowJoiningDatePicker(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {formError && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-red-700 dark:text-red-400">
          {formError}
        </div>
      )}

      {/* Personal Information Card */}
      <div className="glass-card rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Personal Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Profile Picture */}
          <div className="md:col-span-2 flex flex-col sm:flex-row gap-6 items-start">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Profile Picture
              </label>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700 overflow-hidden flex items-center justify-center">
                  {profilePreview ? (
                    <div className="relative h-full w-full">
                      <Image
                        src={profilePreview}
                        alt="Profile Preview"
                        fill
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={clearProfilePreview}
                        className="absolute top-1 right-1 bg-red-500 rounded-full p-0.5 text-white"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : formData.image ? (
                    <div className="relative h-full w-full">
                      <Image
                        src={formData.image}
                        alt="Employee Image"
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="relative h-full w-full">
                      <Image
                        src={getDefaultProfileImage(formData.gender)}
                        alt="Default Profile"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <label className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer">
                    <Upload size={16} />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleProfileChange}
                    />
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    Recommended: Square image, JPG or PNG
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Employee ID - Only for edit mode */}
          {isEdit && formData.id && (
            <div>
              <label
                htmlFor="employeeId"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Employee ID
              </label>
              <input
                type="text"
                id="employeeId"
                name="employeeId"
                value={formData.employeeId || formData.id}
                className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                readOnly
              />
            </div>
          )}

          {/* Full Name */}
          <div className={isEdit ? "" : "md:col-span-2"}>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Full Name*
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              onBlur={() => handleFieldBlur("name")}
              className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                shouldShowError("name")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
              } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Enter employee name"
            />
            {shouldShowError("name") && (
              <p className="text-sm text-red-500 mt-1">{fieldErrors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email || ""}
              onChange={handleInputChange}
              onBlur={() => handleFieldBlur("email")}
              className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                shouldShowError("email")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
              } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="email@example.com"
            />
            {shouldShowError("email") && (
              <p className="text-sm text-red-500 mt-1">{fieldErrors.email}</p>
            )}
          </div>

          {/* Mobile */}
          <div>
            <label
              htmlFor="mobile"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Mobile Number*
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 dark:text-gray-400">
                +91
              </span>
              <input
                type="tel"
                id="mobile"
                name="mobile"
                value={formData.mobile}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("mobile")}
                className={`w-full pl-12 pr-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("mobile")
                    ? "border-red-500"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Mobile number without +91"
                maxLength={10}
              />
            </div>
            {shouldShowError("mobile") && (
              <p className="text-sm text-red-500 mt-1">{fieldErrors.mobile}</p>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Enter 10-digit number without country code
            </p>
          </div>

          {/* Emergency Contact */}
          <div>
            <label
              htmlFor="emergencyContact"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Emergency Contact
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 dark:text-gray-400">
                +91
              </span>
              <input
                type="number"
                id="emergencyContact"
                name="emergencyContact"
                value={formData.emergencyContact || ""}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("emergencyContact")}
                className={`w-full pl-12 pr-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("emergencyContact")
                    ? "border-red-500"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Emergency contact number"
                maxLength={10}
              />
            </div>
            {shouldShowError("emergencyContact") && (
              <p className="text-sm text-red-500 mt-1">
                {fieldErrors.emergencyContact}
              </p>
            )}
          </div>

          {/* Gender */}
          <div>
            <label
              htmlFor="gender"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Gender
            </label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          {/* Birth Date Field - Replaced with custom implementation */}
          <div>
            <label
              htmlFor="birthDate"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Birth Date
            </label>
            <div className="relative">
              <input
                type="text"
                id="birthDate"
                name="birthDate"
                value={
                  formData.birthDate
                    ? new Date(formData.birthDate).toLocaleDateString()
                    : ""
                }
                onClick={() => setShowBirthDatePicker(true)}
                readOnly
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                placeholder="Click to select birth date"
              />
              <button
                type="button"
                onClick={() => setShowBirthDatePicker(true)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500"
              >
                <Calendar size={20} />
              </button>

              {/* Date Picker Modal */}
              {showBirthDatePicker && (
                <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
                  <div onClick={(e) => e.stopPropagation()}>
                    <DatePicker
                      selectedDate={
                        formData.birthDate ? new Date(formData.birthDate) : null
                      }
                      onChange={handleBirthDateChange}
                      onClose={() => setShowBirthDatePicker(false)}
                      maxDate={new Date()} // Restrict to past dates only
                      label="Select Birth Date"
                      isOpen={showBirthDatePicker}
                    />
                  </div>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Only past dates are allowed for birth date
            </p>
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <label
              htmlFor="address"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Address
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows={2}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter complete address"
            ></textarea>
          </div>

          {/* Location dropdown */}
          <div className="md:col-span-2">
            <LocationDropdown
              initialState={formData.state}
              initialDistrict={formData.district}
              onStateChange={handleStateChange}
              onDistrictChange={handleDistrictChange}
              requiredLevels="district"
              disabled={isLoading}
            />
          </div>
        </div>
      </div>

      {/* Employment Details Card */}
      <div className="glass-card rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Employment Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="role"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Role/Designation*
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              onBlur={() => handleFieldBlur("role")}
              className={`mt-1 block w-full pl-3 pr-10 py-2 text-base border ${
                shouldShowError("role")
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-700"
              } bg-white dark:bg-gray-800 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md text-white dark:text-gray-300`}
            >
              <option value="">Select Role</option>
              {roleOptions.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            {shouldShowError("role") && (
              <p className="text-sm text-red-500 mt-1">{fieldErrors.role}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="department"
              className={`block text-sm font-medium mb-1 ${
                isRoleSelected
                  ? "text-gray-700 dark:text-gray-300"
                  : "text-gray-400 dark:text-gray-500"
              }`}
            >
              Department{" "}
              {isRoleSelected && <span className="text-red-500">*</span>}
            </label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleInputChange}
              onBlur={() => handleFieldBlur("department")}
              disabled={!isRoleSelected}
              className={`mt-1 block w-full pl-3 pr-10 py-2 text-base border ${
                shouldShowError("department")
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-700"
              } ${
                !isRoleSelected
                  ? "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                  : "bg-white dark:bg-gray-800"
              } focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md text-white dark:text-gray-300`}
            >
              <option value="">Select Department</option>
              <option value="Production">Production</option>
              <option value="Sales">Sales</option>
              <option value="Finance">Finance</option>
              <option value="HR">Human Resources</option>
              <option value="IT">Information Technology</option>
              <option value="Operations">Operations</option>
              <option value="Marketing">Marketing</option>
              <option value="Customer Service">Customer Service</option>
              <option value="Administration">Administration</option>
              <option value="Other">Other</option>
            </select>
            {shouldShowError("department") && (
              <p className="text-sm text-red-500 mt-1">
                {fieldErrors.department}
              </p>
            )}
            {!isRoleSelected && (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Please select a role first
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="salary"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Monthly Salary (₹)*
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 dark:text-gray-400">
                ₹
              </span>
              <input
                type="number"
                id="salary"
                name="salary"
                value={formData.salary == 0 ? "" : formData.salary}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("salary")}
                className={`w-full pl-8 pr-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("salary")
                    ? "border-red-500"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter monthly salary amount"
                min="0"
              />
            </div>
            {shouldShowError("salary") && (
              <p className="text-sm text-red-500 mt-1">{fieldErrors.salary}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="joiningDate"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Joining Date*
            </label>
            <div className="relative">
              <input
                type="text"
                id="joiningDate"
                name="joiningDate"
                value={
                  formData.joiningDate
                    ? new Date(formData.joiningDate).toLocaleDateString()
                    : ""
                }
                onClick={() => setShowJoiningDatePicker(true)}
                readOnly
                className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("joiningDate")
                    ? "border-red-500"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer`}
                placeholder="Click to select joining date"
              />
              <button
                type="button"
                onClick={() => setShowJoiningDatePicker(true)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500"
              >
                <Calendar size={20} />
              </button>
            </div>
            {shouldShowError("joiningDate") && (
              <p className="text-sm text-red-500 mt-1">
                {fieldErrors.joiningDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="education"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Education
            </label>
            <input
              type="text"
              id="education"
              name="education"
              value={formData.education || ""}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Highest qualification"
            />
          </div>

          {/* Only show paid salary and total salary in edit mode */}
          {isEdit && (
            <>
              <div>
                <label
                  htmlFor="paidSalary"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Paid Salary (₹)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 dark:text-gray-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    id="paidSalary"
                    name="paidSalary"
                    value={formData.paidSalary == 0 ? "" : formData.paidSalary}
                    onChange={handleInputChange}
                    className="w-full pl-8 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                  />
                </div>
              </div>
            </>
          )}

          <div className={isEdit ? "" : "md:col-span-2"}>
            <label
              htmlFor="notes"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Additional Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes || ""}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter any additional information about this employee"
            ></textarea>
          </div>
        </div>
      </div>

      {/* Date Picker Modals */}
      {showBirthDatePicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div onClick={(e) => e.stopPropagation()}>
            <DatePicker
              selectedDate={
                formData.birthDate ? new Date(formData.birthDate) : null
              }
              onChange={handleBirthDateChange}
              onClose={() => setShowBirthDatePicker(false)}
              maxDate={new Date()} // Restrict to past dates only
              label="Select Birth Date"
              isOpen={showBirthDatePicker}
            />
          </div>
        </div>
      )}

      {/* Add Joining Date Picker Modal */}
      {showJoiningDatePicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <DateRangePicker
            initialStartDate={
              formData.joiningDate ? new Date(formData.joiningDate) : new Date()
            }
            initialEndDate={
              formData.joiningDate ? new Date(formData.joiningDate) : new Date()
            }
            onChange={handleJoiningDateSelection}
            onClose={() => setShowJoiningDatePicker(false)}
            singleDateMode={true}
            headerText="Select Joining Date"
          />
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-between items-center">
        <Link
          href="/employees"
          className="px-6 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Cancel
        </Link>

        <button
          type="submit"
          className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          disabled={isSubmitting || isLoading}
        >
          {isSubmitting || isLoading ? (
            <>
              <svg
                className="animate-spin h-4 w-4 text-white"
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
              {isEdit ? "Updating..." : "Saving..."}
            </>
          ) : (
            <>
              <Save size={16} />
              {isEdit ? "Update Employee" : "Save Employee"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
