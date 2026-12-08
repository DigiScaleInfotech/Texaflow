import React, { useState, useEffect } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";

interface DateRangePickerProps {
  initialStartDate?: Date;
  initialEndDate?: Date;
  onChange: (range: { startDate: Date; endDate: Date }) => void;
  onClose?: () => void;
  minDate?: Date; // Add minimum date prop to disable past dates
  singleDateMode?: boolean; // Add prop for single date selection mode
  headerText?: string; // Custom header text
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  initialStartDate = new Date(),
  initialEndDate = new Date(),
  onChange,
  onClose,
  minDate,
  singleDateMode = false,
  headerText = "Select Date Range",
}) => {
  const [startDate, setStartDate] = useState<Date>(initialStartDate);
  const [endDate, setEndDate] = useState<Date>(initialEndDate);
  const [currentMonth, setCurrentMonth] = useState<Date>(startDate);
  const [selectionMode, setSelectionMode] = useState<"start" | "end">("start");

  // Initialize dates when props change
  useEffect(() => {
    setStartDate(initialStartDate);
    setEndDate(initialEndDate);
    setCurrentMonth(initialStartDate);
  }, [initialStartDate, initialEndDate]);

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
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  // Handle day selection
  const handleDayClick = (day: Date) => {
    if (singleDateMode) {
      // In single date mode, just set both start and end to the same date
      setStartDate(day);
      setEndDate(day);
      // Don't change the selection mode, just apply the change
      onChange({ startDate: day, endDate: day });
    } else {
      if (selectionMode === "start") {
        setStartDate(day);
        setEndDate(day);
        setSelectionMode("end");
      } else {
        // If selected day is before start date, swap them
        if (day < startDate) {
          setEndDate(startDate);
          setStartDate(day);
        } else {
          setEndDate(day);
        }
        setSelectionMode("start");

        // Trigger onChange callback
        onChange({
          startDate: day < startDate ? day : startDate,
          endDate: day < startDate ? startDate : day,
        });
      }
    }
  };

  // Check if a day is within the selected range
  const isDayInRange = (day: Date) => {
    return day >= startDate && day <= endDate;
  };

  // Format date for display
  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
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

  // Check if a day is disabled (before min date)
  const isDisabled = (day: Date) => {
    if (!minDate) return false;

    // Compare only the date part
    const dayWithoutTime = new Date(day);
    dayWithoutTime.setHours(0, 0, 0, 0);

    const minWithoutTime = new Date(minDate);
    minWithoutTime.setHours(0, 0, 0, 0);

    return dayWithoutTime < minWithoutTime;
  };

  // Predefined ranges
  const predefinedRanges = [
    {
      label: "Today",
      getRange: () => {
        const today = new Date();
        return { startDate: today, endDate: today };
      },
    },
    {
      label: "Tomorrow",
      getRange: () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return { startDate: tomorrow, endDate: tomorrow };
      },
    },
    {
      label: "last 7 Days",
      getRange: () => {
        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() - 6);
        return { startDate: nextWeek, endDate: today };
      },
    },
    {
      label: "last 30 Days",
      getRange: () => {
        const today = new Date();
        const nextMonth = new Date(today);
        nextMonth.setDate(today.getDate() - 29);
        return { startDate: nextMonth, endDate: today };
      },
    },
    // Remove past date ranges if using minDate
    ...(minDate
      ? []
      : [
          {
            label: "Yesterday",
            getRange: () => {
              const yesterday = new Date();
              yesterday.setDate(yesterday.getDate() - 1);
              return { startDate: yesterday, endDate: yesterday };
            },
          },
          {
            label: "Last Week",
            getRange: () => {
              const today = new Date();
              const lastWeekEnd = new Date(today);
              lastWeekEnd.setDate(
                today.getDate() -
                  today.getDay() -
                  (today.getDay() === 0 ? 0 : 7)
              );
              const lastWeekStart = new Date(lastWeekEnd);
              lastWeekStart.setDate(lastWeekEnd.getDate() - 6);
              return { startDate: lastWeekStart, endDate: lastWeekEnd };
            },
          },
        ]),
  ];

  // Apply predefined range
  const applyRange = (
    rangeGetter: () => { startDate: Date; endDate: Date }
  ) => {
    const range = rangeGetter();
    setStartDate(range.startDate);
    setEndDate(range.endDate);
    setCurrentMonth(range.startDate);
    onChange(range);
  };

  // Render weekday headers
  const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 w-[200px] md:w-[440px] border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
          <Calendar size={18} className="mr-2" />
          {headerText}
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
        {/* Predefined ranges - hide if in single date mode */}
        {!singleDateMode && (
          <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-700 pb-4 md:pb-0 md:pr-4">
            <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2 text-sm">
              Predefined Ranges
            </h3>
            <div className="space-y-1">
              {predefinedRanges.map((range, index) => (
                <button
                  key={index}
                  onClick={() => applyRange(range.getRange)}
                  className="w-full text-left px-3 py-1.5 text-sm rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Calendar */}
        <div className={`w-full ${singleDateMode ? "" : "md:w-2/3"}`}>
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
              className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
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
                        isDisabled(day)
                          ? "opacity-30 cursor-not-allowed text-gray-400 dark:text-gray-600"
                          : day.getTime() === startDate.getTime() ||
                            day.getTime() === endDate.getTime()
                          ? "bg-blue-500 text-white"
                          : isDayInRange(day)
                          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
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
              {singleDateMode
                ? formatDate(startDate)
                : `${formatDate(startDate)} - ${formatDate(endDate)}`}
            </div>
            <button
              onClick={() => onChange({ startDate, endDate })}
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

export default DateRangePicker;
