import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./slices/userSlice";
import adminReducer from "./slices/adminSlice";
import patientProfileReducer from "./slices/patientProfileSlice";
import doctorRenducer from "./slices/doctorSlice";

import { userApi } from "@/services/userService";
import { adminApi } from "@/services/adminService";
import { patientApi } from "@/services/patientService";

import { specialtyApi } from "@/services/specialtyService";
import { doctorApi, doctorPublicApi } from "@/services/doctorService";
import { momoApi } from "@/services/momoService";
import { vnpayApi } from "@/services/vnpayService";
import { paymentApi } from "@/services/paymentService";
import { localStorageMiddleware } from "./localStorageMiddleware";

import { patientProfileApi } from "@/services/patientProfileService"
// import { authApi } from "./api/auth-api"
import { scheduleApi } from "@/services/doctorScheduleService"
import { certificationApi } from "@/services/doctorCertificationService"
import { hospitalApi } from "@/services/hospitalService"
import { serviceApi } from "@/services/serviceService"
import { appointmentApi } from "@/services/appointmentService"
import { chatApi } from "@/services/chatService";
import { notificationApi } from '@/services/notificationService';
import { followUpApi } from "@/services/followUpService";

// import { authApi } from "./api/auth-api"
//import { specialtyApi } from "../services/specialtyService"
//import { doctorApi } from "@/services/doctorService"
// import { userApi } from "./api/user-api"

export const store = configureStore({
  reducer: {
    user: userReducer,
    admin: adminReducer,
    doctor: doctorRenducer,
    patientProfile: patientProfileReducer,
    [userApi.reducerPath]: userApi.reducer,
    [adminApi.reducerPath]: adminApi.reducer,
    [patientApi.reducerPath]: patientApi.reducer,

    [specialtyApi.reducerPath]: specialtyApi.reducer,
    [doctorApi.reducerPath]: doctorApi.reducer,
    [doctorPublicApi.reducerPath]: doctorPublicApi.reducer,
    [momoApi.reducerPath]: momoApi.reducer,
    [vnpayApi.reducerPath]: vnpayApi.reducer,
    [paymentApi.reducerPath]: paymentApi.reducer,

    [scheduleApi.reducerPath]: scheduleApi.reducer,
    [certificationApi.reducerPath]: certificationApi.reducer,
    [hospitalApi.reducerPath]: hospitalApi.reducer,
    [serviceApi.reducerPath]: serviceApi.reducer,
    [appointmentApi.reducerPath]: appointmentApi.reducer,
    [notificationApi.reducerPath]: notificationApi.reducer,
    [followUpApi.reducerPath]: followUpApi.reducer,
    //[patientApi.reducerPath]: patientApi.reducer,
    [patientProfileApi.reducerPath]: patientProfileApi.reducer,

    [chatApi.reducerPath]: chatApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types in serializability check
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      }
    }).concat(
      userApi.middleware,
      adminApi.middleware,
      patientApi.middleware,
      patientProfileApi.middleware,
      localStorageMiddleware,
      specialtyApi.middleware,
      doctorApi.middleware,
      doctorPublicApi.middleware,
      momoApi.middleware,
      vnpayApi.middleware,
      paymentApi.middleware,

      scheduleApi.middleware,
      certificationApi.middleware,
      hospitalApi.middleware,
      serviceApi.middleware,
      appointmentApi.middleware,
      chatApi.middleware,
      notificationApi.middleware,
      followUpApi.middleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;