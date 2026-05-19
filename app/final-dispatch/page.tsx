"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Navigation,
  Phone,
  MapPin,
  CheckCircle2,
  Clock,
  Ambulance,
  Building2,
  User,
  Heart,
  Activity,
  AlertTriangle,
  ExternalLink,
} from "lucide-react"
import { getDispatchState, resetDispatchState, type DispatchState } from "@/lib/dispatch-store"

export default function FinalDispatchPage() {
  const [state, setState] = useState<DispatchState | null>(null)

  const loadState = useCallback(() => {
    const newState = getDispatchState()
    setState(newState)
  }, [])

  useEffect(() => {
    loadState()

    // Listen for storage changes (cross-tab sync)
    const handleStorageChange = () => {
      loadState()
    }

    window.addEventListener("storage", handleStorageChange)

    // Poll for changes
    const interval = setInterval(loadState, 500)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      clearInterval(interval)
    }
  }, [loadState])

  const handleStartNewDispatch = () => {
    resetDispatchState()
    window.open("/ambulance-entry", "_blank")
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

  const nearestHospital = state.finalDispatch?.nearestAcceptedHospital
  const acceptedHospitals = state.hospitals.filter((h) => h.dispatchStatus === "ACCEPTED")

  return (
    <main className="min-h-screen bg-background p-4">
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between bg-card rounded-lg p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Navigation className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Final Dispatch View</h1>
              <p className="text-muted-foreground text-sm">Tab 3: Navigate to Assigned Hospital</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-lg px-4 py-2 bg-accent/20 text-accent border border-accent">
            {state.patientRequest.incidentId}
          </Badge>
        </div>

        {/* Main Content */}
        {nearestHospital ? (
          <>
            {/* Success Banner */}
            <Card className="bg-primary/10 border-2 border-primary">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-primary rounded-full">
                    <CheckCircle2 className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">Hospital Assigned</h2>
                    <p className="text-primary font-medium">Nearest accepting hospital selected</p>
                  </div>
                </div>

                <div className="bg-card rounded-lg p-4 border border-border mb-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Building2 className="h-6 w-6 text-primary" />
                    <h3 className="text-xl font-bold text-foreground">{nearestHospital.hospitalName}</h3>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-muted-foreground text-xs">Distance</p>
                        <p className="font-bold text-foreground text-lg">{nearestHospital.distanceKm} km</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-muted-foreground text-xs">Estimated ETA</p>
                        <p className="font-bold text-foreground text-lg">
                          {Math.round(nearestHospital.distanceKm * 3)} min
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-primary" />
                      <div>
                        <p className="text-muted-foreground text-xs">Cardiac CCU</p>
                        <Badge className="bg-primary text-primary-foreground">Available</Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    size="lg"
                    className="flex-1 h-14 text-lg font-bold bg-primary hover:bg-primary/90 text-primary-foreground"
                    onClick={() => window.open(state.finalDispatch?.routeMapUrl, "_blank")}
                  >
                    <Navigation className="h-5 w-5 mr-2" />
                    START NAVIGATION
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-14 px-6 border-border bg-card hover:bg-secondary text-foreground"
                    onClick={() => window.open(`tel:+914023311111`, "_self")}
                  >
                    <Phone className="h-5 w-5 mr-2" />
                    Call Hospital
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Map Placeholder */}
            <Card className="bg-card border-border overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg text-foreground">
                  <MapPin className="h-5 w-5 text-primary" />
                  Route Map
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="relative h-64 bg-secondary flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">Map Integration Placeholder</p>
                    <Button
                      variant="link"
                      className="text-primary"
                      onClick={() => window.open(state.finalDispatch?.routeMapUrl, "_blank")}
                    >
                      <ExternalLink className="h-4 w-4 mr-1" />
                      Open in Google Maps
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Other Accepted Hospitals */}
            {acceptedHospitals.length > 1 && (
              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-foreground">
                    Other Accepting Hospitals ({acceptedHospitals.length - 1})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {acceptedHospitals
                      .filter((h) => h.id !== nearestHospital.id)
                      .map((hospital) => (
                        <div
                          key={hospital.id}
                          className="flex items-center justify-between p-3 bg-secondary rounded-lg"
                        >
                          <div>
                            <p className="font-medium text-foreground">{hospital.hospitalName}</p>
                            <p className="text-sm text-muted-foreground">{hospital.distanceKm} km away</p>
                          </div>
                          <Badge variant="secondary" className="bg-muted text-muted-foreground">
                            Backup
                          </Badge>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          /* Waiting State */
          <Card className="bg-card border-border">
            <CardContent className="py-12 text-center">
              <div className="animate-pulse">
                <Clock className="h-16 w-16 text-accent mx-auto mb-4" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Waiting for Hospital Acceptance</h2>
              <p className="text-muted-foreground mb-4">
                The Hospital Controller is processing responses. This page will update automatically.
              </p>
              <Button
                onClick={() => window.open("/hospital-controller", "_blank")}
                variant="outline"
                className="border-accent text-accent hover:bg-accent/10"
              >
                <Building2 className="h-4 w-4 mr-2" />
                Open Hospital Controller
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Patient Summary Footer */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg text-foreground">
              <Ambulance className="h-5 w-5 text-destructive" />
              Patient Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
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
            </div>
          </CardContent>
        </Card>

        {/* New Dispatch Button */}
        <Button
          onClick={handleStartNewDispatch}
          variant="outline"
          className="w-full h-12 border-border bg-card hover:bg-secondary text-foreground"
        >
          <Ambulance className="h-5 w-5 mr-2" />
          Start New Dispatch
        </Button>
      </div>
    </main>
  )
}
