import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Ambulance, Building2, Navigation, ArrowRight } from "lucide-react"

export default function Home() {
  return (
    <main className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center py-8">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-primary/20 rounded-full">
              <Ambulance className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">HealthLink Smart Dispatch</h1>
          <p className="text-muted-foreground text-lg">Single Laptop Simulator - Multi-Tab Workflow</p>
        </div>

        {/* Instructions */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">How to Use This Simulator</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-2">
            <p>This simulator demonstrates the complete dispatch workflow using three interconnected browser tabs:</p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>
                Start with <strong className="text-foreground">Tab 1 (Ambulance Entry)</strong> to enter patient data
              </li>
              <li>
                Submitting opens <strong className="text-foreground">Tab 2 (Hospital Controller)</strong> automatically
              </li>
              <li>
                Accept/reject hospitals in Tab 2 - accepting opens{" "}
                <strong className="text-foreground">Tab 3 (Final Dispatch)</strong>
              </li>
              <li>Tab 3 shows navigation to the nearest accepting hospital</li>
            </ol>
          </CardContent>
        </Card>

        {/* Tab Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-card border-border hover:border-primary transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-primary/20 rounded-lg">
                  <Ambulance className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Tab 1</h3>
                  <p className="text-sm text-muted-foreground">Ambulance Entry</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Enter patient details, vitals, and emergency information. GPS location auto-fetched.
              </p>
              <Link href="/ambulance-entry">
                <Button className="w-full bg-primary text-primary-foreground">
                  Open Entry Form
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-card border-border hover:border-accent transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-accent/20 rounded-lg">
                  <Building2 className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Tab 2</h3>
                  <p className="text-sm text-muted-foreground">Hospital Controller</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                View 10 hospitals in a grid. Accept or reject with reasons. Real-time status updates.
              </p>
              <Link href="/hospital-controller">
                <Button
                  variant="outline"
                  className="w-full border-accent text-accent hover:bg-accent/10 bg-transparent"
                >
                  Open Controller
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-card border-border hover:border-primary transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-primary/20 rounded-lg">
                  <Navigation className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Tab 3</h3>
                  <p className="text-sm text-muted-foreground">Final Dispatch</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                View assigned hospital, start navigation, call hospital. Patient summary included.
              </p>
              <Link href="/final-dispatch">
                <Button
                  variant="outline"
                  className="w-full border-primary text-primary hover:bg-primary/10 bg-transparent"
                >
                  Open Dispatch
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Start Button */}
        <div className="text-center pt-4">
          <Link href="/ambulance-entry">
            <Button
              size="lg"
              className="h-14 px-8 text-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
            >
              <Ambulance className="h-5 w-5 mr-2" />
              Start Simulation
            </Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
