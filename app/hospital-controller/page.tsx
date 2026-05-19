"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import {
  Ambulance,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  Heart,
  AlertTriangle,
  MapPin,
  User,
  Activity,
} from "lucide-react"
import { getDispatchState, updateHospitalStatus, type DispatchState, type HospitalStatus } from "@/lib/dispatch-store"

const REJECTION_REASONS = [
  "No ICU beds available",
  "Specialist Unavailable",
  "Emergency department full",
  "Equipment under maintenance",
  "Staff shortage",
  "Other",
]

function getSpecialistFromChiefComplaint(chiefComplaint: string): string {
  const complaint = chiefComplaint.toLowerCase()

  // Cardiac related
  if (
    complaint.includes("chest pain") ||
    complaint.includes("heart") ||
    complaint.includes("cardiac") ||
    complaint.includes("mi") ||
    complaint.includes("angina") ||
    complaint.includes("palpitation") ||
    complaint.includes("arrhythmia") ||
    complaint.includes("coronary")
  ) {
    return "Cardiologist"
  }

  // Neurological related
  if (
    complaint.includes("stroke") ||
    complaint.includes("seizure") ||
    complaint.includes("brain") ||
    complaint.includes("headache") ||
    complaint.includes("neuro") ||
    complaint.includes("paralysis") ||
    complaint.includes("unconscious") ||
    complaint.includes("coma") ||
    complaint.includes("tremor")
  ) {
    return "Neurologist"
  }

  // Trauma/Surgery related
  if (
    complaint.includes("trauma") ||
    complaint.includes("accident") ||
    complaint.includes("fracture") ||
    complaint.includes("injury") ||
    complaint.includes("wound") ||
    complaint.includes("bleeding") ||
    complaint.includes("fall") ||
    complaint.includes("crash")
  ) {
    return "Trauma Surgeon"
  }

  // Respiratory related
  if (
    complaint.includes("breath") ||
    complaint.includes("asthma") ||
    complaint.includes("copd") ||
    complaint.includes("pneumonia") ||
    complaint.includes("respiratory") ||
    complaint.includes("lung") ||
    complaint.includes("oxygen") ||
    complaint.includes("choking")
  ) {
    return "Pulmonologist"
  }

  // Gastrointestinal related
  if (
    complaint.includes("abdomen") ||
    complaint.includes("stomach") ||
    complaint.includes("vomit") ||
    complaint.includes("diarrhea") ||
    complaint.includes("gastro") ||
    complaint.includes("liver") ||
    complaint.includes("intestinal") ||
    complaint.includes("appendix")
  ) {
    return "Gastroenterologist"
  }

  // Pediatric related
  if (
    complaint.includes("child") ||
    complaint.includes("infant") ||
    complaint.includes("baby") ||
    complaint.includes("pediatric") ||
    complaint.includes("newborn")
  ) {
    return "Pediatrician"
  }

  // Obstetric/Gynecological related
  if (
    complaint.includes("pregnancy") ||
    complaint.includes("labor") ||
    complaint.includes("delivery") ||
    complaint.includes("obstetric") ||
    complaint.includes("gynec") ||
    complaint.includes("maternal")
  ) {
    return "Obstetrician/Gynecologist"
  }

  // Orthopedic related
  if (
    complaint.includes("bone") ||
    complaint.includes("joint") ||
    complaint.includes("spine") ||
    complaint.includes("orthopedic") ||
    complaint.includes("dislocation") ||
    complaint.includes("sprain")
  ) {
    return "Orthopedic Surgeon"
  }

  // Renal related
  if (
    complaint.includes("kidney") ||
    complaint.includes("renal") ||
    complaint.includes("dialysis") ||
    complaint.includes("urinary") ||
    complaint.includes("urine")
  ) {
    return "Nephrologist"
  }

  // Burns related
  if (complaint.includes("burn") || complaint.includes("scald") || complaint.includes("fire")) {
    return "Burn Specialist"
  }

  // Poisoning related
  if (
    complaint.includes("poison") ||
    complaint.includes("overdose") ||
    complaint.includes("toxic") ||
    complaint.includes("ingestion") ||
    complaint.includes("drug")
  ) {
    return "Toxicologist"
  }

  // Default to Emergency Medicine Specialist
  return "Emergency Medicine Specialist"
}

function getRejectionReasons(chiefComplaint: string): string[] {
  const specialist = getSpecialistFromChiefComplaint(chiefComplaint)
  return [
    "No ICU beds available",
    `${specialist} Unavailable`,
    "Emergency department full",
    "Equipment under maintenance",
    "Staff shortage",
    "Other",
  ]
}

export default function HospitalControllerPage() {
  const [state, setState] = useState<DispatchState | null>(null)
  const [selectedReasons, setSelectedReasons] = useState<Record<string, string>>({})
  const [customReasons, setCustomReasons] = useState<Record<string, string>>({})
  const [hasOpenedFinalDispatch, setHasOpenedFinalDispatch] = useState(false)

  const loadState = useCallback(() => {
    const newState = getDispatchState()
    setState(newState)
    return newState
  }, [])

  useEffect(() => {
    loadState()

    // Listen for storage changes (cross-tab sync)
    const handleStorageChange = () => {
      loadState()
    }

    window.addEventListener("storage", handleStorageChange)

    // Poll for changes every 500ms
    const interval = setInterval(loadState, 500)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      clearInterval(interval)
    }
  }, [loadState])

  // Auto-open Final Dispatch tab when we have an accepted hospital
  useEffect(() => {
    if (state?.finalDispatch?.nearestAcceptedHospital && !hasOpenedFinalDispatch) {
      setHasOpenedFinalDispatch(true)
      setTimeout(() => {
        window.open("/final-dispatch", "_blank")
      }, 500)
    }
  }, [state?.finalDispatch?.nearestAcceptedHospital, hasOpenedFinalDispatch])

  const handleAccept = (hospitalId: string) => {
    const newState = updateHospitalStatus(hospitalId, "ACCEPTED")
    setState(newState)
  }

  const handleReject = (hospitalId: string) => {
    const selectedReason = selectedReasons[hospitalId] || REJECTION_REASONS[0]
    const reason =
      selectedReason === "Other" ? customReasons[hospitalId] || "Other reason not specified" : selectedReason
    const newState = updateHospitalStatus(hospitalId, "REJECTED", reason)
    setState(newState)
  }

  const getStatusBadge = (status: HospitalStatus["dispatchStatus"]) => {
    switch (status) {
      case "PENDING":
        return (
          <Badge variant="secondary" className="bg-accent/20 text-accent border border-accent">
            <Clock className="h-3 w-3 mr-1" />
            PENDING
          </Badge>
        )
      case "ACCEPTED":
        return (
          <Badge className="bg-primary text-primary-foreground">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            ACCEPTED
          </Badge>
        )
      case "REJECTED":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            REJECTED
          </Badge>
        )
    }
  }

  if (!state) {
    return (
      <main className="min-h-screen bg-background p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dispatch data...</p>
        </div>
      </main>
    )
  }

  if (!state.patientRequest) {
    return (
      <main className="min-h-screen bg-background p-4 flex items-center justify-center">
        <Card className="max-w-md bg-card border-border">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">No Active Dispatch</h2>
            <p className="text-muted-foreground mb-4">
              Please submit a patient request from the Ambulance Entry page first.
            </p>
            <Button
              onClick={() => window.open("/ambulance-entry", "_blank")}
              className="bg-primary text-primary-foreground"
            >
              Open Ambulance Entry
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  const acceptedCount = state.hospitals.filter((h) => h.dispatchStatus === "ACCEPTED").length
  const rejectedCount = state.hospitals.filter((h) => h.dispatchStatus === "REJECTED").length
  const pendingCount = state.hospitals.filter((h) => h.dispatchStatus === "PENDING").length

  const rejectionReasons = state?.patientRequest?.chiefComplaint
    ? getRejectionReasons(state.patientRequest.chiefComplaint)
    : REJECTION_REASONS

  return (
    <main className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between bg-card rounded-lg p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/20 rounded-lg">
              <Building2 className="h-8 w-8 text-accent" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Hospital Controller View</h1>
              <p className="text-muted-foreground text-sm">Tab 2: Manage Hospital Responses</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center px-4 py-2 bg-primary/20 rounded-lg">
              <p className="text-xs text-muted-foreground">Accepted</p>
              <p className="text-2xl font-bold text-primary">{acceptedCount}</p>
            </div>
            <div className="text-center px-4 py-2 bg-destructive/20 rounded-lg">
              <p className="text-xs text-muted-foreground">Rejected</p>
              <p className="text-2xl font-bold text-destructive">{rejectedCount}</p>
            </div>
            <div className="text-center px-4 py-2 bg-accent/20 rounded-lg">
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-accent">{pendingCount}</p>
            </div>
          </div>
        </div>

        {/* Patient Summary Banner */}
        <Card className="bg-destructive/10 border-destructive">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Ambulance className="h-5 w-5 text-destructive" />
              <span className="font-bold text-foreground">INCOMING EMERGENCY REQUEST</span>
              <Badge className="bg-destructive text-destructive-foreground ml-2">
                {state.patientRequest.incidentId}
              </Badge>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground text-xs">Patient</p>
                  <p className="font-semibold text-foreground">{state.patientRequest.patientName}</p>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Age/Gender</p>
                <p className="font-semibold text-foreground">
                  {state.patientRequest.age || "N/A"} / {state.patientRequest.gender || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Blood Group</p>
                <p className="font-semibold text-foreground">{state.patientRequest.bloodGroup || "Unknown"}</p>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-destructive" />
                <div>
                  <p className="text-muted-foreground text-xs">Chief Complaint</p>
                  <p className="font-semibold text-destructive">{state.patientRequest.chiefComplaint}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground text-xs">Vitals</p>
                  <p className="font-semibold text-foreground text-xs">
                    BP: {state.patientRequest.vitals.bp || "N/A"} | P: {state.patientRequest.vitals.pulse || "N/A"} |
                    SpO2: {state.patientRequest.vitals.spo2 || "N/A"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground text-xs">Location</p>
                  <p className="font-semibold text-foreground text-xs">{state.patientRequest.location}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hospital Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {state.hospitals.map((hospital) => (
            <Card
              key={hospital.id}
              className={`bg-card border transition-all ${
                hospital.dispatchStatus === "ACCEPTED"
                  ? "border-primary bg-primary/5"
                  : hospital.dispatchStatus === "REJECTED"
                    ? "border-destructive/50 bg-destructive/5 opacity-70"
                    : "border-border"
              }`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base text-foreground leading-tight">{hospital.hospitalName}</CardTitle>
                  {getStatusBadge(hospital.dispatchStatus)}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Distance:</span>
                  <span className="font-semibold text-foreground">{hospital.distanceKm} km</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">ICU Availability:</span>
                  <Badge
                    variant={hospital.cardiacCcuAvailable ? "default" : "destructive"}
                    className={hospital.cardiacCcuAvailable ? "bg-primary text-primary-foreground" : ""}
                  >
                    {hospital.cardiacCcuAvailable ? "Available" : "Unavailable"}
                  </Badge>
                </div>

                {hospital.dispatchStatus === "REJECTED" && hospital.rejectionReason && (
                  <div className="p-2 bg-destructive/10 rounded text-sm text-destructive">
                    Reason: {hospital.rejectionReason}
                  </div>
                )}

                {hospital.dispatchStatus === "PENDING" && (
                  <div className="space-y-2 pt-2 border-t border-border">
                    <Select
                      value={selectedReasons[hospital.id] || ""}
                      onValueChange={(value) => setSelectedReasons((prev) => ({ ...prev, [hospital.id]: value }))}
                    >
                      <SelectTrigger className="h-10 text-sm bg-input border-border text-foreground">
                        <SelectValue placeholder="Select rejection reason" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {rejectionReasons.map((reason) => (
                          <SelectItem key={reason} value={reason} className="text-sm text-popover-foreground">
                            {reason}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedReasons[hospital.id] === "Other" && (
                      <Input
                        placeholder="Enter rejection reason..."
                        value={customReasons[hospital.id] || ""}
                        onChange={(e) => setCustomReasons((prev) => ({ ...prev, [hospital.id]: e.target.value }))}
                        className="h-10 text-sm bg-input border-border text-foreground placeholder:text-muted-foreground"
                      />
                    )}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleAccept(hospital.id)}
                        className="flex-1 h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        ACCEPT
                      </Button>
                      <Button
                        onClick={() => handleReject(hospital.id)}
                        variant="destructive"
                        className="flex-1 h-10 font-semibold"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        REJECT
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Info Footer */}
        {acceptedCount > 0 && (
          <div className="bg-primary/20 border border-primary rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span className="text-foreground">
                <strong>{acceptedCount}</strong> hospital(s) accepted. Final Dispatch tab has been opened.
              </span>
            </div>
            <Button
              onClick={() => window.open("/final-dispatch", "_blank")}
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10"
            >
              Open Final Dispatch
            </Button>
          </div>
        )}
      </div>
    </main>
  )
}
