import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  TrendingUp, 
  Package, 
  FileText, 
  Users, 
  DollarSign,
  Plus,
  NotepadText,
  UserPlus,
  Receipt,
  AlertTriangle,
  AlertCircle
} from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: alerts, isLoading: alertsLoading } = useQuery({
    queryKey: ["/api/dashboard/alerts"],
  });

  const { data: recentPrescriptions, isLoading: prescriptionsLoading } = useQuery({
    queryKey: ["/api/dashboard/recent-prescriptions"],
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      dispensed: { variant: 'default', color: 'bg-green-100 text-green-800' },
      pending: { variant: 'secondary', color: 'bg-yellow-100 text-yellow-800' },
      processing: { variant: 'outline', color: 'bg-blue-100 text-blue-800' },
      completed: { variant: 'default', color: 'bg-green-100 text-green-800' },
      cancelled: { variant: 'destructive', color: 'bg-red-100 text-red-800' },
    } as const;

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <Badge className={`status-badge ${config.color}`}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Alerts Section */}
      {!alertsLoading && alerts && (
        <div className="space-y-4">
          {alerts.lowStock && alerts.lowStock.length > 0 && (
            <Alert className="alert-warning">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>{alerts.lowStock.length} medications are running low in stock</strong>
                <Link href="/inventory">
                  <Button variant="link" className="p-0 h-auto text-amber-700 hover:text-amber-800">
                    View Inventory →
                  </Button>
                </Link>
              </AlertDescription>
            </Alert>
          )}
          
          {alerts.expiring && alerts.expiring.length > 0 && (
            <Alert className="alert-error">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>{alerts.expiring.length} medications expiring within 30 days</strong>
                <Link href="/inventory">
                  <Button variant="link" className="p-0 h-auto text-red-700 hover:text-red-800">
                    View Details →
                  </Button>
                </Link>
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Medications</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {statsLoading ? '...' : stats?.totalMedications || 0}
                </p>
                <p className="text-sm text-secondary mt-1 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +5.3% from last month
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Active Prescriptions</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {statsLoading ? '...' : stats?.activePrescriptions || 0}
                </p>
                <p className="text-sm text-secondary mt-1 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +12.1% from last week
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Registered Patients</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {statsLoading ? '...' : stats?.totalPatients || 0}
                </p>
                <p className="text-sm text-secondary mt-1 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +3.7% from last month
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Monthly Revenue</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {statsLoading ? '...' : formatCurrency(stats?.monthlyRevenue || 0)}
                </p>
                <p className="text-sm text-secondary mt-1 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +8.2% from last month
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-accent" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Prescriptions */}
        <Card className="material-card">
          <CardHeader className="border-b border-gray-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-medium text-gray-900">Recent Prescriptions</CardTitle>
              <Link href="/prescriptions">
                <Button variant="link" className="text-primary hover:text-primary/80">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {prescriptionsLoading ? (
              <div className="p-6 text-center text-gray-500">Loading...</div>
            ) : !recentPrescriptions || recentPrescriptions.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No recent prescriptions</div>
            ) : (
              <div className="divide-y divide-gray-200">
                {recentPrescriptions.slice(0, 5).map((prescription: any) => (
                  <div key={prescription.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Users className="w-4 h-4 text-gray-500" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {prescription.patient?.firstName} {prescription.patient?.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {prescription.patient?.patientId}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-900">
                          {prescription.medication?.name}
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          {getStatusBadge(prescription.status)}
                          <span className="text-xs text-gray-500">
                            {formatDate(prescription.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alerts */}
        <Card className="material-card">
          <CardHeader className="border-b border-gray-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-medium text-gray-900">Low Stock Alerts</CardTitle>
              <Link href="/inventory">
                <Button variant="link" className="text-primary hover:text-primary/80">
                  Manage Inventory
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {alertsLoading ? (
              <div className="text-center text-gray-500">Loading...</div>
            ) : !alerts?.lowStock || alerts.lowStock.length === 0 ? (
              <div className="text-center text-gray-500">No low stock alerts</div>
            ) : (
              <div className="space-y-4">
                {alerts.lowStock.slice(0, 3).map((item: any) => (
                  <div key={item.id} className="alert-card alert-warning">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                          <Package className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-500">SKU: {item.sku}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-amber-700">
                          {item.currentStock} units left
                        </p>
                        <p className="text-xs text-amber-600">
                          Min: {item.minimumStock} units
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions Section */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/inventory">
            <Card className="material-card cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Plus className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Add Medication</p>
                    <p className="text-sm text-gray-500">Add new inventory item</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/prescriptions">
            <Card className="material-card cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <NotepadText className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">New Prescription</p>
                    <p className="text-sm text-gray-500">Process prescription</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/patients">
            <Card className="material-card cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <UserPlus className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Add Patient</p>
                    <p className="text-sm text-gray-500">Register new patient</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/invoices">
            <Card className="material-card cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Receipt className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Generate Invoice</p>
                    <p className="text-sm text-gray-500">Create new invoice</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
