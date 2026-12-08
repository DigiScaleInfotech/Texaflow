"use client";

import React, { useState, useEffect } from "react";
import {
  CalendarCheck,
  Clock,
  UserCheck,
  UserX,
  Award,
  History,
  X,
  ChevronLeft,
  ChevronRight,
  Loader,
  Calendar,
  AlertCircle,
  Coffee,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import {
  fetchAttendanceByDate,
  fetchAttendanceStats,
  fetchAllAttendance,
  markAttendance,
  AttendanceStatus,
} from "@/store/slices/attendanceSlice";
import { fetchEmployees } from "@/store/slices/employeesSlice";
import Image from "next/image";
import { toast } from "@/utils/toast";
import DateRangePicker from "@/components/ui/DateRangePicker";

const AttendanceHistory = ({
  records,
  isOpen,
  onClose,
  currentPage = 1,
  itemsPerPage = 3,
  totalPages = 1,
  isLoading = false,
  onPageChange,
}: {
  records: any[];
  isOpen: boolean;
  onClose: () => void;
  currentPage?: number;
  itemsPerPage?: number;
  totalPages?: number;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
}) => {
  const recordsByDate = records.reduce((acc, record) => {
    const dateStr =
      typeof record.date === "string"
        ? record.date
        : record.date?.toISOString?.()?.split("T")?.[0] ||
          new Date().toISOString().split("T")[0];

    if (!acc[dateStr]) {
      acc[dateStr] = [];
    }
    acc[dateStr].push(record);
    return acc;
  }, {} as Record<string, any[]>);

  const sortedDates = Object.keys(recordsByDate).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 px-4 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4 sticky top-0 bg-white dark:bg-gray-800 py-2 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
            All Attendance History
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="flex flex-col items-center">
              <Loader className="h-8 w-8 text-blue-500 animate-spin" />
              <p className="mt-4 text-gray-600 dark:text-gray-400">
                Loading attendance history...
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {sortedDates.length > 0 ? (
              sortedDates.map((date) => (
                <div key={date} className="overflow-x-auto">
                  <h3 className="text-md font-medium text-gray-700 dark:text-gray-300 mb-2 bg-gray-50 dark:bg-gray-700/50 p-2 rounded">
                    {new Date(date).toLocaleDateString(undefined, {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </h3>
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-700/50">
                        <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Employee
                        </th>
                        <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {recordsByDate[date].map((record: any) => (
                        <tr
                          key={`${record.employeeId}-${date}`}
                          className="hover:bg-gray-50 dark:hover:bg-gray-700/50"
                        >
                          <td className="py-4 px-6 text-sm text-gray-800 dark:text-gray-200 font-medium">
                            {record.employee?.name || "Unknown Employee"}
                          </td>
                          <td className="py-4 px-6">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                              ${
                                record.status === AttendanceStatus.PRESENT
                                  ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
                                  : record.status === AttendanceStatus.ABSENT
                                  ? "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
                                  : record.status === AttendanceStatus.LATE
                                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100"
                                  : "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                              }`}
                            >
                              {record.status === AttendanceStatus.PRESENT ? (
                                <UserCheck className="h-3 w-3 mr-1" />
                              ) : record.status === AttendanceStatus.ABSENT ? (
                                <UserX className="h-3 w-3 mr-1" />
                              ) : record.status === AttendanceStatus.LATE ? (
                                <Clock className="h-3 w-3 mr-1" />
                              ) : (
                                <Coffee className="h-3 w-3 mr-1" />
                              )}
                              {record.status?.charAt(0).toUpperCase() +
                                record.status?.slice(1) || "Unknown"}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-sm text-gray-700 dark:text-gray-300">
                            {record.notes || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                No attendance records found.
              </div>
            )}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center space-x-2 mt-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1 || isLoading}
              className={`p-2 rounded-md ${
                currentPage === 1 || isLoading
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
              }`}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center space-x-1">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => onPageChange(i + 1)}
                  disabled={isLoading}
                  className={`w-8 h-8 rounded-md ${
                    currentPage === i + 1
                      ? "bg-blue-600 text-white"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              onClick={() =>
                onPageChange(Math.min(totalPages, currentPage + 1))
              }
              disabled={currentPage === totalPages || isLoading}
              className={`p-2 rounded-md ${
                currentPage === totalPages || isLoading
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
              }`}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const AttendancePage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { employees, loading: employeesLoading } = useSelector(
    (state: RootState) => state.employee
  );
  const {
    dateRecords,
    summary,
    stats,
    allRecords,
    loading: attendanceLoading,
    historyLoading,
    totalHistoryPages,
    error: attendanceError,
  } = useSelector((state: RootState) => state.attendance);

  const [currentDate, setCurrentDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [historyDialogOpen, setHistoryDialogOpen] = useState<boolean>(false);
  const [currentHistoryPage, setCurrentHistoryPage] = useState<number>(1);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const itemsPerPage = 5;

  useEffect(() => {
    dispatch(fetchEmployees({}));

    const endDate = new Date().toISOString().split("T")[0];
    const startDate = new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0];
    dispatch(fetchAttendanceStats({ startDate, endDate }));
  }, [dispatch, refreshTrigger]);

  useEffect(() => {
    if (currentDate) {
      dispatch(fetchAttendanceByDate(currentDate));
    }
  }, [dispatch, currentDate, refreshTrigger]);

  const getProfileImage = (gender?: string) => {
    if (gender === "female") {
      const randomIndex = Math.floor(Math.random() * 2) + 1;
      return `/woman${randomIndex}.jpg`;
    } else {
      const randomIndex = Math.floor(Math.random() * 3) + 1;
      return `/boy${randomIndex}.jpg`;
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentDate(e.target.value);
  };

  const handleUpdateAttendanceStatus = async (
    employeeId: string,
    newStatus: AttendanceStatus
  ) => {
    try {
      await dispatch(
        markAttendance({
          employeeId,
          date: currentDate,
          status: newStatus,
        })
      ).unwrap();

      const endDate = new Date().toISOString().split("T")[0];
      const startDate = new Date(new Date().setDate(new Date().getDate() - 30))
        .toISOString()
        .split("T")[0];
      dispatch(fetchAttendanceStats({ startDate, endDate }));

      setRefreshTrigger((prev) => prev + 1);
    } catch (error) {
      console.error("Failed to update attendance:", error);
    }
  };

  const fetchAllAttendanceHistory = async (page: number = 1) => {
    try {
      await dispatch(
        fetchAllAttendance({
          page,
          limit: itemsPerPage,
        })
      );
      setCurrentHistoryPage(page);
    } catch (error) {
      console.error("Error fetching attendance history:", error);
      toast.error("Failed to load attendance history");
    }
  };

  const handleOpenHistoryDialog = () => {
    fetchAllAttendanceHistory(1);
    setHistoryDialogOpen(true);
  };

  const handleHistoryPageChange = (page: number) => {
    fetchAllAttendanceHistory(page);
  };

  const handleDateSelection = ({
    startDate,
  }: {
    startDate: Date;
    endDate: Date;
  }) => {
    const formattedDate = startDate.toISOString().split("T")[0];
    setCurrentDate(formattedDate);
    setShowDatePicker(false);
  };

  const presentEmployees = dateRecords.filter(
    (record) => record.status === AttendanceStatus.PRESENT
  );
  const absentEmployees = dateRecords.filter(
    (record) => record.status === AttendanceStatus.ABSENT
  );
  const lateEmployees = dateRecords.filter(
    (record) => record.status === AttendanceStatus.LATE
  );

  const isLoading = employeesLoading || attendanceLoading;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Attendance Management
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50/60 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/50 rounded-lg p-4 shadow-sm">
          <div className="flex items-center">
            <div className="bg-blue-100/80 dark:bg-blue-800/30 p-2 rounded-lg">
              <CalendarCheck className="h-6 w-6 text-blue-500 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-blue-500 dark:text-blue-400 font-medium">
                Selected Date
              </p>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {new Date(currentDate).toLocaleDateString(undefined, {
                  dateStyle: "long",
                })}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-green-50/60 dark:bg-green-900/10 border border-green-100 dark:border-green-800/50 rounded-lg p-4 shadow-sm">
          <div className="flex items-center">
            <div className="bg-green-100/80 dark:bg-green-800/30 p-2 rounded-lg">
              <UserCheck className="h-6 w-6 text-green-500 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-green-500 dark:text-green-400 font-medium">
                Present Today
              </p>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {summary?.present || 0} employees
              </p>
            </div>
          </div>
        </div>

        <div className="bg-red-50/60 dark:bg-red-900/10 border border-red-100 dark:border-red-800/50 rounded-lg p-4 shadow-sm">
          <div className="flex items-center">
            <div className="bg-red-100/80 dark:bg-red-800/30 p-2 rounded-lg">
              <UserX className="h-6 w-6 text-red-500 dark:text-red-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-red-500 dark:text-red-400 font-medium">
                Absent Today
              </p>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {summary?.absent || 0} employees
              </p>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50/60 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800/50 rounded-lg p-4 shadow-sm">
          <div className="flex items-center">
            <div className="bg-yellow-100/80 dark:bg-yellow-800/30 p-2 rounded-lg">
              <Award className="h-6 w-6 text-yellow-500 dark:text-yellow-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-yellow-500 dark:text-yellow-400 font-medium">
                Top Performer
              </p>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {stats?.bestPerformers && stats.bestPerformers.length > 0
                  ? stats.bestPerformers[0].name
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div className="mb-4 sm:mb-0">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">
              Attendance Date
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Select a date to view attendance records
            </p>
          </div>
          <div className="flex flex-col xs:flex-row gap-3">
            <div className="flex flex-col xs:flex-row xs:items-center gap-2">
              <label
                htmlFor="attendanceDate"
                className="font-medium text-gray-700 dark:text-gray-300"
              >
                Date:
              </label>
              <button
                type="button"
                onClick={() => setShowDatePicker(true)}
                className="w-full xs:w-auto p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 flex items-center justify-between"
              >
                <span>{new Date(currentDate).toLocaleDateString()}</span>
                <Calendar size={16} className="ml-2 text-gray-500" />
              </button>
            </div>
            <button
              onClick={handleOpenHistoryDialog}
              className="flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 dark:disabled:bg-blue-800 text-white rounded-md"
            >
              <History className="h-4 w-4 mr-2" />
              View All History
            </button>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <div className="flex flex-col items-center">
            <Loader className="h-10 w-10 text-blue-500 animate-spin" />
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Loading attendance data...
            </p>
          </div>
        </div>
      )}

      {attendanceError && !isLoading && (
        <div className="glass-card p-6 rounded-xl bg-red-50 dark:bg-red-900/20 mb-6">
          <div className="flex flex-col items-center">
            <AlertCircle className="h-12 w-12 text-red-500 mb-2" />
            <h3 className="text-xl font-bold text-red-600 dark:text-red-400">
              Error Loading Attendance Data
            </h3>
            <p className="text-red-600 dark:text-red-400 mt-2 text-center">
              {attendanceError}
            </p>
            <button
              onClick={() => {
                dispatch(fetchAttendanceByDate(currentDate));
                const endDate = new Date().toISOString().split("T")[0];
                const startDate = new Date(
                  new Date().setDate(new Date().getDate() - 30)
                )
                  .toISOString()
                  .split("T")[0];
                dispatch(fetchAttendanceStats({ startDate, endDate }));
                setRefreshTrigger((prev) => prev + 1);
              }}
              className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {!isLoading && !attendanceError && (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
              Today's Attendance
            </h2>

            {!dateRecords || dateRecords.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                <p className="text-gray-500 dark:text-gray-400">
                  No attendance records for this date
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {employees && employees.length > 0
                    ? "Select a different date or mark attendance for employees"
                    : "Add employees first to start tracking attendance"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-700/50">
                      <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Employee
                      </th>
                      <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {dateRecords.map((record) => (
                      <tr
                        key={`${record.employeeId}-${currentDate}`}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/50"
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                              <Image
                                src={
                                  record.employee?.image ||
                                  getProfileImage(record.employee?.gender)
                                }
                                alt={record.employee?.name || "Employee"}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                {record.employee?.name || "Unknown Employee"}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                {record.employee?.role || "Employee"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                            ${
                              record.status === AttendanceStatus.PRESENT
                                ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
                                : record.status === AttendanceStatus.ABSENT
                                ? "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
                                : record.status === AttendanceStatus.LATE
                                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100"
                                : "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                            }`}
                          >
                            {record.status === AttendanceStatus.PRESENT ? (
                              <UserCheck className="h-3 w-3 mr-1" />
                            ) : record.status === AttendanceStatus.ABSENT ? (
                              <UserX className="h-3 w-3 mr-1" />
                            ) : record.status === AttendanceStatus.LATE ? (
                              <Clock className="h-3 w-3 mr-1" />
                            ) : (
                              <Coffee className="h-3 w-3 mr-1" />
                            )}
                            {record.status.charAt(0).toUpperCase() +
                              record.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex space-x-2">
                            <button
                              onClick={() =>
                                handleUpdateAttendanceStatus(
                                  record.employeeId,
                                  AttendanceStatus.PRESENT
                                )
                              }
                              className={`px-3 py-1 text-xs rounded-md ${
                                record.status === AttendanceStatus.PRESENT
                                  ? "bg-green-500 text-white"
                                  : "bg-green-100 text-green-800 hover:bg-green-200"
                              }`}
                            >
                              Present
                            </button>
                            <button
                              onClick={() =>
                                handleUpdateAttendanceStatus(
                                  record.employeeId,
                                  AttendanceStatus.LATE
                                )
                              }
                              className={`px-3 py-1 text-xs rounded-md ${
                                record.status === AttendanceStatus.LATE
                                  ? "bg-yellow-500 text-white"
                                  : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                              }`}
                            >
                              Late
                            </button>
                            <button
                              onClick={() =>
                                handleUpdateAttendanceStatus(
                                  record.employeeId,
                                  AttendanceStatus.ABSENT
                                )
                              }
                              className={`px-3 py-1 text-xs rounded-md ${
                                record.status === AttendanceStatus.ABSENT
                                  ? "bg-red-500 text-white"
                                  : "bg-red-100 text-red-800 hover:bg-red-200"
                              }`}
                            >
                              Absent
                            </button>
                            <button
                              onClick={() =>
                                handleUpdateAttendanceStatus(
                                  record.employeeId,
                                  AttendanceStatus.LEAVE
                                )
                              }
                              className={`px-3 py-1 text-xs rounded-md ${
                                record.status === AttendanceStatus.LEAVE
                                  ? "bg-blue-500 text-white"
                                  : "bg-blue-100 text-blue-800 hover:bg-blue-200"
                              }`}
                            >
                              Leave
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center mb-4">
                <UserCheck className="h-5 w-5 text-green-500 mr-2" />
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                  Present Employees
                </h2>
              </div>
              {presentEmployees.length > 0 ? (
                <ul className="space-y-2">
                  {presentEmployees.map((employee) => (
                    <li
                      key={employee.id || employee.employeeId}
                      className="py-2 px-3 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded flex items-center"
                    >
                      <span className="h-2 w-2 bg-green-500 rounded-full mr-2"></span>
                      <span className="text-gray-800 dark:text-gray-200">
                        {employee.employee?.name || "Unknown Employee"}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 italic">
                  No employees present on this date.
                </p>
              )}
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center mb-4">
                <UserX className="h-5 w-5 text-red-500 mr-2" />
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                  Absent Employees
                </h2>
              </div>
              {absentEmployees.length > 0 ? (
                <ul className="space-y-2">
                  {absentEmployees.map((employee) => (
                    <li
                      key={employee.id || employee.employeeId}
                      className="py-2 px-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded flex items-center"
                    >
                      <span className="h-2 w-2 bg-red-500 rounded-full mr-2"></span>
                      <span className="text-gray-800 dark:text-gray-200">
                        {employee.employee?.name || "Unknown Employee"}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 italic">
                  No employees absent on this date.
                </p>
              )}
            </div>
          </div>
        </>
      )}

      <AttendanceHistory
        records={allRecords}
        isOpen={historyDialogOpen}
        onClose={() => setHistoryDialogOpen(false)}
        currentPage={currentHistoryPage}
        itemsPerPage={itemsPerPage}
        totalPages={totalHistoryPages}
        isLoading={historyLoading}
        onPageChange={handleHistoryPageChange}
      />

      {showDatePicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <DateRangePicker
            initialStartDate={currentDate ? new Date(currentDate) : new Date()}
            initialEndDate={currentDate ? new Date(currentDate) : new Date()}
            onChange={handleDateSelection}
            onClose={() => setShowDatePicker(false)}
            singleDateMode={true}
            headerText="Select Attendance Date"
          />
        </div>
      )}
    </div>
  );
};

export default AttendancePage;
