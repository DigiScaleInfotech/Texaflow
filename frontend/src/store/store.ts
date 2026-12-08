import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./slices/userSlice";
import customerReducer from "./slices/customerSlice";
import vendorReducer from "./slices/vendorSlice";
import vendorApplicationReducer from "./slices/vendorApplicationSlice";
import organizationReducer from "./slices/organizationSlice";
import orderReducer from "./slices/orderSlice";
import productReducer from "./slices/productSlice";
import categoryReducer from "./slices/categorySlice";
import billReducer from "./slices/billSlice";
import employeeReducer from "./slices/employeesSlice";
import salaryReducer from "./slices/salarySlice";
import attendanceReducer from "./slices/attendanceSlice";
import dashboardReducer from "./slices/dashboardSlice";
import mediaReducer from "./slices/mediaSlice"; // Ensure this import exists
import notificationReducer from "./slices/notificationSlice"; // Ensure this import exists
import locationReducer from "./slices/locationSlice"; // Ensure this import exists
import subscriptionReducer from "./slices/subscriptionSlice"; // Ensure this import exists
import invoiceSettingsReducer from "./slices/invoiceSettingsSlice";

import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux";

export const store = configureStore({
  reducer: {
    user: userReducer,
    customer: customerReducer,
    vendor: vendorReducer,
    vendorApplication: vendorApplicationReducer,
    organization: organizationReducer,
    orders: orderReducer,
    product: productReducer,
    category: categoryReducer,
    bill: billReducer,
    employee: employeeReducer,
    salary: salaryReducer,
    attendance: attendanceReducer,
    dashboard: dashboardReducer,
    media: mediaReducer, // Ensure this reducer is registered
    notification: notificationReducer, // Ensure this reducer is registered
    location: locationReducer, // Ensure this reducer is registered
    subscription: subscriptionReducer, // Ensure this reducer is registered
    invoiceSettings: invoiceSettingsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Use throughout your app instead of plain useDispatch and useSelector
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
