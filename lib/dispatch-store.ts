// Shared state store for the multi-tab dispatch simulator
// Uses localStorage to sync state across browser tabs

export type PatientRequest = {
  incidentId: string
  patientName: string
  age: string
  gender: string
  bloodGroup: string
  chiefComplaint: string
  vitals: {
    bp: string
    pulse: string
    spo2: string
  }
  location: string
  insurance: string
  status: "PENDING" | "DISPATCHED"
  createdAt: number
}

export type HospitalStatus = {
  id: string
  hospitalName: string
  distanceKm: number
  cardiacCcuAvailable: boolean
  dispatchStatus: "PENDING" | "ACCEPTED" | "REJECTED"
  rejectionReason?: string
}

export type FinalDispatch = {
  incidentId: string
  nearestAcceptedHospital: HospitalStatus | null
  routeMapUrl: string
}

// Sample hospital data for Cardiac CCU cases
export const INITIAL_HOSPITALS: HospitalStatus[] = [
  {
    id: "1",
    hospitalName: "Apollo Hospitals, Jubilee Hills",
    distanceKm: 3.2,
    cardiacCcuAvailable: true,
    dispatchStatus: "PENDING",
  },
  {
    id: "2",
    hospitalName: "KIMS Hospital, Gachibowli",
    distanceKm: 1.8,
    cardiacCcuAvailable: true,
    dispatchStatus: "PENDING",
  },
  {
    id: "3",
    hospitalName: "Yashoda Hospital, Somajiguda",
    distanceKm: 5.1,
    cardiacCcuAvailable: false,
    dispatchStatus: "PENDING",
  },
  {
    id: "4",
    hospitalName: "Continental Hospital, Nanakramguda",
    distanceKm: 4.5,
    cardiacCcuAvailable: true,
    dispatchStatus: "PENDING",
  },
  {
    id: "5",
    hospitalName: "Care Hospitals, Banjara Hills",
    distanceKm: 6.3,
    cardiacCcuAvailable: true,
    dispatchStatus: "PENDING",
  },
  {
    id: "6",
    hospitalName: "Medicover Hospital, Madhapur",
    distanceKm: 2.4,
    cardiacCcuAvailable: false,
    dispatchStatus: "PENDING",
  },
  {
    id: "7",
    hospitalName: "Star Hospitals, Banjara Hills",
    distanceKm: 5.8,
    cardiacCcuAvailable: true,
    dispatchStatus: "PENDING",
  },
  {
    id: "8",
    hospitalName: "MaxCure Hospital, Madhapur",
    distanceKm: 3.0,
    cardiacCcuAvailable: true,
    dispatchStatus: "PENDING",
  },
  {
    id: "9",
    hospitalName: "Citizens Hospital, Nallagandla",
    distanceKm: 4.2,
    cardiacCcuAvailable: false,
    dispatchStatus: "PENDING",
  },
  {
    id: "10",
    hospitalName: "Sunshine Hospital, Gachibowli",
    distanceKm: 2.1,
    cardiacCcuAvailable: true,
    dispatchStatus: "PENDING",
  },
]

const STORAGE_KEY = "healthlink_dispatch_state"

export type DispatchState = {
  patientRequest: PatientRequest | null
  hospitals: HospitalStatus[]
  finalDispatch: FinalDispatch | null
}

export function getDispatchState(): DispatchState {
  if (typeof window === "undefined") {
    return { patientRequest: null, hospitals: INITIAL_HOSPITALS, finalDispatch: null }
  }

  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return { patientRequest: null, hospitals: INITIAL_HOSPITALS, finalDispatch: null }
    }
  }
  return { patientRequest: null, hospitals: INITIAL_HOSPITALS, finalDispatch: null }
}

export function setDispatchState(state: DispatchState): void {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  // Dispatch custom event for cross-tab sync
  window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }))
}

export function resetDispatchState(): void {
  const initialState: DispatchState = {
    patientRequest: null,
    hospitals: INITIAL_HOSPITALS.map((h) => ({ ...h, dispatchStatus: "PENDING" as const, rejectionReason: undefined })),
    finalDispatch: null,
  }
  setDispatchState(initialState)
}

export function submitPatientRequest(request: Omit<PatientRequest, "status" | "createdAt">): DispatchState {
  const state = getDispatchState()
  const newRequest: PatientRequest = {
    ...request,
    status: "PENDING",
    createdAt: Date.now(),
  }
  const newState = {
    ...state,
    patientRequest: newRequest,
    hospitals: INITIAL_HOSPITALS.map((h) => ({ ...h, dispatchStatus: "PENDING" as const, rejectionReason: undefined })),
    finalDispatch: null,
  }
  setDispatchState(newState)
  return newState
}

export function updateHospitalStatus(
  hospitalId: string,
  status: "ACCEPTED" | "REJECTED",
  rejectionReason?: string,
): DispatchState {
  const state = getDispatchState()
  const updatedHospitals = state.hospitals.map((h) =>
    h.id === hospitalId
      ? { ...h, dispatchStatus: status, rejectionReason: status === "REJECTED" ? rejectionReason : undefined }
      : h,
  )

  // Check if we have an accepted hospital and determine the nearest one
  const acceptedHospitals = updatedHospitals.filter((h) => h.dispatchStatus === "ACCEPTED")
  let finalDispatch: FinalDispatch | null = state.finalDispatch

  if (acceptedHospitals.length > 0) {
    const nearest = acceptedHospitals.reduce((prev, curr) => (curr.distanceKm < prev.distanceKm ? curr : prev))
    finalDispatch = {
      incidentId: state.patientRequest?.incidentId || "",
      nearestAcceptedHospital: nearest,
      routeMapUrl: `https://maps.google.com/?q=${encodeURIComponent(nearest.hospitalName)}`,
    }
  }

  const newState = {
    ...state,
    hospitals: updatedHospitals,
    finalDispatch,
  }
  setDispatchState(newState)
  return newState
}

export function generateIncidentId(): string {
  const year = new Date().getFullYear()
  const random = Math.floor(1000 + Math.random() * 9000)
  return `HLSD-${year}-${random}`
}
