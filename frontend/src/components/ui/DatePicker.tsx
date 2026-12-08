import React, { useState, useEffect } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";

interface DatePickerProps {
  selectedDate: Date | null;
  onChange: (date: Date) => void;
  onClose?: () => void;
  maxDate?: Date; // To restrict future dates
  label?: string;
  isOpen?: boolean;
}

const DatePicker: React.FC<DatePickerProps> = ({
  selectedDate = null,
  onChange,
  onClose,
  maxDate = new Date(), // Default to today to prevent future dates for DOB
  label = "Select Date",
  isOpen = true,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(
    selectedDate || new Date()
  );
  const [currentMonth, setCurrentMonth] = useState<Date>(currentDate);

  // Initialize when props change
  useEffect(() => {
    if (selectedDate) {
      setCurrentDate(selectedDate);
      setCurrentMonth(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      );
    }
  }, [selectedDate]);

  // Get days in month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    const firstDay = new Date(year, month, 1).getDay();

    // Add empty cells for days before the 1st of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  // Navigate to previous/next month
  const goToPreviousMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  const goToNextMonth = () => {
    const nextMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      1
    );
    // Don't allow navigating past maxDate
    if (nextMonth <= maxDate) {
      setCurrentMonth(nextMonth);
    }
  };

  // Handle day selection
  const handleDayClick = (day: Date) => {
    // Don't allow selecting dates after maxDate
    if (day <= maxDate) {
      setCurrentDate(day);
      onChange(day);
    }
  };

  // Check if a day is the selected date
  const isSelectedDay = (day: Date) => {
    return (
      currentDate &&
      day.getDate() === currentDate.getDate() &&
      day.getMonth() === currentDate.getMonth() &&
      day.getFullYear() === currentDate.getFullYear()
    );
  };

  // Check if a day is today
  const isToday = (day: Date) => {
    const today = new Date();
    return (
      day.getDate() === today.getDate() &&
      day.getMonth() === today.getMonth() &&
      day.getFullYear() === today.getFullYear()
    );
  };

  // Check if a day is disabled (future date)
  const isDisabled = (day: Date) => {
    return day > maxDate;
  };

  // Predefined age ranges for birth date selection
  const ageRanges = [
    {
      label: "18 years ago",
      getDate: () => {
        const date = new Date();
        date.setFullYear(date.getFullYear() - 18);
        return date;
      },
    },
    {
      label: "21 years ago",
      getDate: () => {
        const date = new Date();
        date.setFullYear(date.getFullYear() - 21);
        return date;
      },
    },
    {
      label: "30 years ago",
      getDate: () => {
        const date = new Date();
        date.setFullYear(date.getFullYear() - 30);
        return date;
      },
    },
    {
      label: "40 years ago",
      getDate: () => {
        const date = new Date();
        date.setFullYear(date.getFullYear() - 40);
        return date;
      },
    },
    {
      label: "50 years ago",
      getDate: () => {
        const date = new Date();
        date.setFullYear(date.getFullYear() - 50);
        return date;
      },
    },
  ];

  // Format date for display
  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Render weekday headers
  const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  if (!isOpen) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 w-[200px] md:w-[440px] border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
          <Calendar size={18} className="mr-2" />
          {label}
        </h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        {/* Predefined date options */}
        <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-700 pb-4 md:pb-0 md:pr-4">
          <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2 text-sm">
            Quick Select
          </h3>
          <div className="space-y-1">
            {ageRanges.map((range, index) => (
              <button
                key={index}
                onClick={() => {
                  const date = range.getDate();
                  setCurrentDate(date);
                  setCurrentMonth(
                    new Date(date.getFullYear(), date.getMonth(), 1)
                  );
                  onChange(date);
                }}
                className="w-full text-left px-3 py-1.5 text-sm rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        {/* Calendar */}
        <div className="w-full md:w-2/3">
          <div className="mb-4 flex justify-between items-center">
            <button
              onClick={goToPreviousMonth}
              className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
            >
              <ChevronLeft size={20} />
            </button>
            <h3 className="font-medium text-gray-800 dark:text-gray-200">
              {currentMonth.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </h3>
            <button
              onClick={goToNextMonth}
              className={`p-1 rounded-full ${
                new Date(
                  currentMonth.getFullYear(),
                  currentMonth.getMonth() + 1,
                  1
                ) <= maxDate
                  ? "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
                  : "text-gray-300 dark:text-gray-600 cursor-not-allowed"
              }`}
              disabled={
                new Date(
                  currentMonth.getFullYear(),
                  currentMonth.getMonth() + 1,
                  1
                ) > maxDate
              }
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {weekdays.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-1"
              >
                {day}
              </div>
            ))}

            {getDaysInMonth(currentMonth).map((day, index) => (
              <div key={index} className="aspect-square p-1">
                {day ? (
                  <button
                    onClick={() => handleDayClick(day)}
                    disabled={isDisabled(day)}
                    className={`
                      w-full h-full flex items-center justify-center rounded-full text-sm
                      ${isToday(day) ? "font-bold" : ""}
                      ${
                        isSelectedDay(day)
                          ? "bg-blue-500 text-white"
                          : isDisabled(day)
                          ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
                          : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                      }
                    `}
                  >
                    {day.getDate()}
                  </button>
                ) : (
                  <div className="w-full h-full"></div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between items-center text-sm">
            <div className="text-gray-700 dark:text-gray-300">
              {currentDate ? formatDate(currentDate) : "No date selected"}
            </div>
            <button
              onClick={() => {
                if (currentDate) onChange(currentDate);
                if (onClose) onClose();
              }}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatePicker;
