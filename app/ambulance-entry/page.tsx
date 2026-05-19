"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { RefreshCw, Ambulance, Heart, MapPin, ExternalLink } from "lucide-react"
import { submitPatientRequest, generateIncidentId, resetDispatchState } from "@/lib/dispatch-store"

export default function AmbulanceEntryPage() {
  const [incidentId] = useState(generateIncidentId())
  const [patientName, setPatientName] = useState("")
  const [age, setAge] = useState("")
  const [gender, setGender] = useState("")
  const [bloodGroup, setBloodGroup] = useState("")
  const [chiefComplaint, setChiefComplaint] = useState("")
  const [bp, setBp] = useState("")
  const [pulse, setPulse] = useState("")
  const [spo2, setSpo2] = useState("")
  const [location, setLocation] = useState("Fetching location...")
  const [insurance, setInsurance] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    // Reset state on mount for fresh simulation
    resetDispatchState()
    // Simulate GPS location fetch
    setTimeout(() => {
      setLocation("17.4401° N, 78.3489° E (Near Gachibowli Flyover)")
    }, 1000)
  }, [])

  const refreshLocation = () => {
    setLocation("Refreshing...")
    setTimeout(() => {
      setLocation("17.4401° N, 78.3489° E (Near Gachibowli Flyover)")
    }, 800)
  }

  const handleSubmit = () => {
    if (!patientName || !chiefComplaint || !bloodGroup) return

    setIsSubmitting(true)

    submitPatientRequest({
      incidentId,
      patientName,
      age,
      gender,
      bloodGroup,
      chiefComplaint,
      vitals: { bp, pulse, spo2 },
      location,
      insurance,
    })

    // Open Hospital Controller View in new tab
    setTimeout(() => {
      window.open("/hospital-controller", "_blank")
      setIsSubmitting(false)
    }, 500)
  }

  return (
    <main className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between bg-card rounded-lg p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Ambulance className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">HealthLink Smart Dispatch</h1>
              <p className="text-muted-foreground text-sm">Tab 1: Ambulance Crew Data Entry</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground text-sm">Incident ID</p>
            <p className="text-xl font-mono font-bold text-primary">{incidentId}</p>
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-accent/20 border border-accent rounded-lg p-3 flex items-center gap-2">
          <ExternalLink className="h-5 w-5 text-accent" />
          <span className="text-sm text-foreground">
            Submitting will open the <strong>Hospital Controller View</strong> in a new tab.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Patient Details Section */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg text-foreground">
                <Heart className="h-5 w-5 text-primary" />
                Patient Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="patientName" className="text-base text-foreground">
                  Patient Name *
                </Label>
                <Input
                  id="patientName"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter patient name"
                  className="h-14 text-lg bg-input border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age" className="text-base text-foreground">
                    Age
                  </Label>
                  <Input
                    id="age"
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Years"
                    className="h-14 text-lg bg-input border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-base text-foreground">Blood Group *</Label>
                  <Select value={bloodGroup} onValueChange={setBloodGroup}>
                    <SelectTrigger className="h-14 text-lg bg-input border-border text-foreground">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                        <SelectItem key={bg} value={bg} className="text-lg text-popover-foreground">
                          {bg}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-base text-foreground">Gender</Label>
                <RadioGroup value={gender} onValueChange={setGender} className="flex gap-4">
                  {[
                    { value: "male", label: "Male" },
                    { value: "female", label: "Female" },
                    { value: "other", label: "Other" },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        gender === option.value
                          ? "border-primary bg-primary/20 text-foreground"
                          : "border-border bg-input text-foreground hover:border-primary/50"
                      }`}
                    >
                      <RadioGroupItem value={option.value} className="sr-only" />
                      <span className="text-lg font-medium">{option.label}</span>
                    </label>
                  ))}
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="insurance" className="text-base text-muted-foreground">
                  Insurance/Aadhaar (Optional)
                </Label>
                <Input
                  id="insurance"
                  value={insurance}
                  onChange={(e) => setInsurance(e.target.value)}
                  placeholder="Enter insurance or Aadhaar number"
                  className="h-12 bg-input border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </CardContent>
          </Card>

          {/* Emergency Details Section */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg text-foreground">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-xs font-bold">
                  !
                </span>
                Emergency Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="complaint" className="text-base text-foreground">
                  Chief Complaint (Problem) *
                </Label>
                <Textarea
                  id="complaint"
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="e.g., Severe Chest Pain, Road Accident Trauma, Difficulty Breathing..."
                  className="min-h-[120px] text-lg bg-input border-border text-foreground placeholder:text-muted-foreground resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-base text-muted-foreground">Vitals (Optional)</Label>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label htmlFor="bp" className="text-sm text-muted-foreground">
                      BP (mmHg)
                    </Label>
                    <Input
                      id="bp"
                      value={bp}
                      onChange={(e) => setBp(e.target.value)}
                      placeholder="120/80"
                      className="h-12 bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div>
                    <Label htmlFor="pulse" className="text-sm text-muted-foreground">
                      Pulse (bpm)
                    </Label>
                    <Input
                      id="pulse"
                      value={pulse}
                      onChange={(e) => setPulse(e.target.value)}
                      placeholder="72"
                      className="h-12 bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div>
                    <Label htmlFor="spo2" className="text-sm text-muted-foreground">
                      SpO2 (%)
                    </Label>
                    <Input
                      id="spo2"
                      value={spo2}
                      onChange={(e) => setSpo2(e.target.value)}
                      placeholder="98"
                      className="h-12 bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-base text-foreground flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  Current GPS Location
                </Label>
                <div className="flex gap-2">
                  <div className="flex-1 h-12 px-4 bg-secondary rounded-lg flex items-center text-foreground font-mono text-sm">
                    {location}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 border-border bg-input hover:bg-secondary"
                    onClick={refreshLocation}
                  >
                    <RefreshCw className="h-5 w-5 text-foreground" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Submit & Dispatch Button */}
        <Button
          onClick={handleSubmit}
          disabled={!patientName || !chiefComplaint || !bloodGroup || isSubmitting}
          className="w-full h-16 text-xl font-bold bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Ambulance className="h-6 w-6 mr-3" />
          {isSubmitting ? "SUBMITTING..." : "SUBMIT & DISPATCH"}
        </Button>
      </div>
    </main>
  )
}
