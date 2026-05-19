"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Ambulance, CheckCircle2, XCircle, Clock, Navigation, Phone, Building2, ArrowLeft } from "lucide-react"
import type { PatientData } from "@/app/page"

interface HospitalResponseProps {
  patientData: PatientData
  onNewDispatch: () => void
}

type HospitalStatus = "pending" | "sent" | "accepted" | "rejected"

interface Hospital {
  id: string
  name: string
  distance: string
  eta: string
  status: HospitalStatus
  reason?: string
  phone?: string
}

export function HospitalResponse({ patientData, onNewDispatch }: HospitalResponseProps) {
  const [hospitals, setHospitals] = useState<Hospital[]>([
    { id: "1", name: "Apollo Hospitals, Jubilee Hills", distance: "3.2 km", eta: "8 min", status: "pending" },
    { id: "2", name: "KIMS Hospital, Gachibowli", distance: "1.8 km", eta: "5 min", status: "pending" },
    { id: "3", name: "Yashoda Hospital, Somajiguda", distance: "5.1 km", eta: "12 min", status: "pending" },
    { id: "4", name: "Continental Hospital, Nanakramguda", distance: "4.5 km", eta: "10 min", status: "pending" },
  ])
  const [acceptedHospital, setAcceptedHospital] = useState<Hospital | null>(null)

  useEffect(() => {
    // Simulate hospital responses
    const timers: NodeJS.Timeout[] = []

    timers.push(
      setTimeout(() => {
        setHospitals((prev) => prev.map((h) => (h.id === "1" ? { ...h, status: "sent" as const } : h)))
      }, 500),
    )

    timers.push(
      setTimeout(() => {
        setHospitals((prev) => prev.map((h) => (h.id === "2" ? { ...h, status: "sent" as const } : h)))
      }, 800),
    )

    timers.push(
      setTimeout(() => {
        setHospitals((prev) => prev.map((h) => (h.id === "3" ? { ...h, status: "sent" as const } : h)))
      }, 1100),
    )

    timers.push(
      setTimeout(() => {
        setHospitals((prev) => prev.map((h) => (h.id === "4" ? { ...h, status: "sent" as const } : h)))
      }, 1400),
    )

    timers.push(
      setTimeout(() => {
        setHospitals((prev) =>
          prev.map((h) => (h.id === "1" ? { ...h, status: "rejected" as const, reason: "No ICU beds available" } : h)),
        )
      }, 2500),
    )

    timers.push(
      setTimeout(() => {
        setHospitals((prev) => {
          const updated = prev.map((h) =>
            h.id === "2" ? { ...h, status: "accepted" as const, phone: "+91 40 2331 1111" } : h,
          )
          const accepted = updated.find((h) => h.id === "2")
          if (accepted) setAcceptedHospital(accepted)
          return updated
        })
      }, 3500),
    )

    return () => timers.forEach(clearTimeout)
  }, [])

  const getStatusBadge = (status: HospitalStatus, reason?: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-muted text-muted-foreground">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        )
      case "sent":
        return (
          <Badge variant="secondary" className="bg-accent text-accent-foreground">
            <Clock className="h-3 w-3 mr-1" />
            Sent
          </Badge>
        )
      case "accepted":
        return (
          <Badge className="bg-primary text-primary-foreground">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            ACCEPTED
          </Badge>
        )
      case "rejected":
        return (
          <Badge variant="destructive" className="bg-destructive text-destructive-foreground">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        )
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between bg-card rounded-lg p-4 border border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Ambulance className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {acceptedHospital ? "Hospital Accepted!" : "Waiting for Hospital Response..."}
            </h1>
            <p className="text-muted-foreground text-sm">Incident: {patientData.incidentId}</p>
          </div>
        </div>
        {!acceptedHospital && (
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 bg-primary rounded-full animate-pulse" />
            <span className="text-muted-foreground">Contacting hospitals...</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Patient Summary (Read-only) */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-foreground">Patient Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Name</p>
                <p className="text-lg font-semibold text-foreground">{patientData.patientName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Age / Gender</p>
                <p className="text-lg font-semibold text-foreground">
                  {patientData.age || "N/A"} / {patientData.gender || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Blood Group</p>
                <p className="text-lg font-semibold text-foreground">{patientData.bloodGroup || "Unknown"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Location</p>
                <p className="text-foreground">{patientData.location}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-border">
              <p className="text-muted-foreground mb-1">Chief Complaint</p>
              <p className="text-lg font-medium text-destructive">{patientData.chiefComplaint}</p>
            </div>
            {(patientData.vitals.bp || patientData.vitals.pulse || patientData.vitals.spo2) && (
              <div className="pt-2 border-t border-border">
                <p className="text-muted-foreground mb-2">Vitals</p>
                <div className="flex gap-4">
                  {patientData.vitals.bp && (
                    <div className="px-3 py-1 bg-secondary rounded text-foreground">BP: {patientData.vitals.bp}</div>
                  )}
                  {patientData.vitals.pulse && (
                    <div className="px-3 py-1 bg-secondary rounded text-foreground">
                      Pulse: {patientData.vitals.pulse}
                    </div>
                  )}
                  {patientData.vitals.spo2 && (
                    <div className="px-3 py-1 bg-secondary rounded text-foreground">
                      SpO2: {patientData.vitals.spo2}%
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Hospital Status List */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg text-foreground">
              <Building2 className="h-5 w-5 text-primary" />
              Nearby Hospitals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {hospitals.map((hospital) => (
              <div
                key={hospital.id}
                className={`p-3 rounded-lg border transition-all ${
                  hospital.status === "accepted"
                    ? "border-primary bg-primary/10"
                    : hospital.status === "rejected"
                      ? "border-destructive/50 bg-destructive/5 opacity-60"
                      : "border-border bg-secondary"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground">{hospital.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {hospital.distance} • ETA: {hospital.eta}
                    </p>
                    {hospital.reason && <p className="text-sm text-destructive mt-1">{hospital.reason}</p>}
                  </div>
                  {getStatusBadge(hospital.status, hospital.reason)}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Accepted Hospital - Navigation Card */}
      {acceptedHospital && (
        <Card className="bg-primary/10 border-2 border-primary">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary rounded-full">
                  <Navigation className="h-8 w-8 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Navigate to</p>
                  <h2 className="text-2xl font-bold text-foreground">{acceptedHospital.name}</h2>
                  <p className="text-primary font-medium">
                    {acceptedHospital.distance} • ETA: {acceptedHospital.eta}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-14 px-6 border-border bg-card hover:bg-secondary text-foreground"
                >
                  <Phone className="h-5 w-5 mr-2" />
                  Call Hospital
                </Button>
                <Button
                  size="lg"
                  className="h-14 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
                >
                  <Navigation className="h-5 w-5 mr-2" />
                  START NAVIGATION
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* New Dispatch Button */}
      <Button
        variant="outline"
        onClick={onNewDispatch}
        className="w-full h-12 border-border bg-card hover:bg-secondary text-foreground"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        New Dispatch
      </Button>
    </div>
  )
}
