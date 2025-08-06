import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pill, ShieldCheck, TrendingUp, Users, Clock, Package } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Pill className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">PharmaCare</h1>
                <p className="text-sm text-gray-500">Management System</p>
              </div>
            </div>
            <Button onClick={handleLogin} className="bg-primary hover:bg-primary/90">
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Streamline Your
            <span className="text-primary block">Pharmacy Operations</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Comprehensive pharmacy management system designed to enhance efficiency, 
            improve patient care, and optimize inventory control with real-time insights.
          </p>
          <Button 
            onClick={handleLogin}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-lg px-8 py-6"
          >
            Get Started Today
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="material-card">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Package className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-xl">Inventory Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Real-time stock monitoring with automated low-stock alerts and expiry date tracking. 
                Manage medications efficiently with barcode scanning and batch tracking.
              </p>
            </CardContent>
          </Card>

          <Card className="material-card">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-secondary" />
              </div>
              <CardTitle className="text-xl">Patient Records</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Comprehensive patient database with medical history, allergies, and prescription tracking. 
                Secure and HIPAA-compliant patient data management.
              </p>
            </CardContent>
          </Card>

          <Card className="material-card">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
              <CardTitle className="text-xl">Prescription Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Streamlined prescription workflow from receipt to dispensing. 
                Digital prescription management with automated safety checks and interactions.
              </p>
            </CardContent>
          </Card>

          <Card className="material-card">
            <CardHeader>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-accent" />
              </div>
              <CardTitle className="text-xl">Analytics & Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Detailed analytics and reporting for business insights. 
                Track sales, inventory turnover, and operational efficiency metrics.
              </p>
            </CardContent>
          </Card>

          <Card className="material-card">
            <CardHeader>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6 text-red-600" />
              </div>
              <CardTitle className="text-xl">Compliance & Security</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Built-in compliance tools for regulatory requirements. 
                Secure data handling with role-based access control and audit trails.
              </p>
            </CardContent>
          </Card>

          <Card className="material-card">
            <CardHeader>
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <Pill className="w-6 h-6 text-indigo-600" />
              </div>
              <CardTitle className="text-xl">Multi-location Support</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Scalable architecture supporting single or multiple pharmacy locations. 
                Centralized management with location-specific controls and reporting.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-gray-50 rounded-2xl p-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Transform Your Pharmacy?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of pharmacies already using PharmaCare to improve their operations.
          </p>
          <Button 
            onClick={handleLogin}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-lg px-8 py-6"
          >
            Start Your Journey
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-center space-x-3 mb-8">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Pill className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold">PharmaCare Management System</span>
          </div>
          <div className="text-center text-gray-400">
            <p>&copy; 2024 PharmaCare. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
