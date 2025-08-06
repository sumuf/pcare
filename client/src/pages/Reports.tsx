import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  Calendar,
  DollarSign,
  Package,
  Users,
  FileText,
  Pill,
  AlertTriangle
} from "lucide-react";

export default function Reports() {
  const [dateRange, setDateRange] = useState("last30days");
  const [reportType, setReportType] = useState("overview");

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: medications, isLoading: medicationsLoading } = useQuery({
    queryKey: ["/api/medications"],
  });

  const { data: prescriptions, isLoading: prescriptionsLoading } = useQuery({
    queryKey: ["/api/prescriptions"],
  });

  const { data: invoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ["/api/invoices"],
  });

  const { data: patients, isLoading: patientsLoading } = useQuery({
    queryKey: ["/api/patients"],
  });

  const exportToCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getLowStockMedications = () => {
    if (!medications) return [];
    return medications.filter((med: any) => med.currentStock <= med.minimumStock);
  };

  const getTopMedications = () => {
    if (!prescriptions) return [];
    const medicationCounts = prescriptions.reduce((acc: any, prescription: any) => {
      const medId = prescription.medication?.id;
      if (medId) {
        acc[medId] = (acc[medId] || 0) + prescription.quantity;
      }
      return acc;
    }, {});

    return Object.entries(medicationCounts)
      .map(([medId, count]) => {
        const medication = medications?.find((m: any) => m.id === medId);
        return { medication: medication?.name || 'Unknown', count };
      })
      .sort((a: any, b: any) => b.count - a.count)
      .slice(0, 10);
  };

  const getRevenueByMonth = () => {
    if (!invoices) return [];
    const monthlyRevenue = invoices
      .filter((invoice: any) => invoice.status === 'paid')
      .reduce((acc: any, invoice: any) => {
        const month = new Date(invoice.paidDate || invoice.issueDate).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short' 
        });
        acc[month] = (acc[month] || 0) + parseFloat(invoice.totalAmount);
        return acc;
      }, {});

    return Object.entries(monthlyRevenue).map(([month, revenue]) => ({ month, revenue }));
  };

  const getPatientAgeDistribution = () => {
    if (!patients) return [];
    const ageGroups = patients.reduce((acc: any, patient: any) => {
      if (patient.dateOfBirth) {
        const age = Math.floor((new Date().getTime() - new Date(patient.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
        let ageGroup = '65+';
        if (age < 18) ageGroup = '0-17';
        else if (age < 35) ageGroup = '18-34';
        else if (age < 50) ageGroup = '35-49';
        else if (age < 65) ageGroup = '50-64';
        
        acc[ageGroup] = (acc[ageGroup] || 0) + 1;
      }
      return acc;
    }, {});

    return Object.entries(ageGroups).map(([ageGroup, count]) => ({ ageGroup, count }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600">View comprehensive pharmacy analytics and reports</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last7days">Last 7 Days</SelectItem>
              <SelectItem value="last30days">Last 30 Days</SelectItem>
              <SelectItem value="last90days">Last 90 Days</SelectItem>
              <SelectItem value="lastyear">Last Year</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="overview">Overview</SelectItem>
              <SelectItem value="inventory">Inventory</SelectItem>
              <SelectItem value="sales">Sales</SelectItem>
              <SelectItem value="patients">Patients</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {statsLoading ? '...' : formatCurrency(stats?.monthlyRevenue || 0)}
                </p>
                <p className="text-sm text-secondary mt-1 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +12.5% vs last period
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Prescriptions Filled</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {prescriptionsLoading ? '...' : prescriptions?.length || 0}
                </p>
                <p className="text-sm text-secondary mt-1 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +8.2% vs last period
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Active Patients</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {patientsLoading ? '...' : patients?.length || 0}
                </p>
                <p className="text-sm text-secondary mt-1 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +5.7% vs last period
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
                <p className="text-gray-500 text-sm font-medium">Low Stock Items</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {medicationsLoading ? '...' : getLowStockMedications().length}
                </p>
                <p className="text-sm text-red-600 mt-1 flex items-center">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Requires attention
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Medications */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Pill className="w-5 h-5" />
              <span>Top Medications</span>
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => exportToCSV(getTopMedications(), 'top-medications')}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            {medicationsLoading || prescriptionsLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medication</TableHead>
                    <TableHead>Dispensed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getTopMedications().map((item: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{item.medication}</TableCell>
                      <TableCell>{item.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Low Stock Alert</span>
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => exportToCSV(getLowStockMedications(), 'low-stock-medications')}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            {medicationsLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : getLowStockMedications().length === 0 ? (
              <div className="text-center py-8 text-gray-500">No low stock items</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medication</TableHead>
                    <TableHead>Current</TableHead>
                    <TableHead>Minimum</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getLowStockMedications().slice(0, 10).map((medication: any) => (
                    <TableRow key={medication.id}>
                      <TableCell className="font-medium">{medication.name}</TableCell>
                      <TableCell className="text-red-600">{medication.currentStock}</TableCell>
                      <TableCell>{medication.minimumStock}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Monthly Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Monthly Revenue</span>
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => exportToCSV(getRevenueByMonth(), 'monthly-revenue')}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            {invoicesLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getRevenueByMonth().slice(-6).map((item: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{item.month}</TableCell>
                      <TableCell>{formatCurrency(item.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Patient Age Distribution */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Patient Age Distribution</span>
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => exportToCSV(getPatientAgeDistribution(), 'patient-age-distribution')}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            {patientsLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Age Group</TableHead>
                    <TableHead>Count</TableHead>
                    <TableHead>Percentage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getPatientAgeDistribution().map((item: any, index: number) => {
                    const total = getPatientAgeDistribution().reduce((sum: number, i: any) => sum + i.count, 0);
                    const percentage = total > 0 ? ((item.count / total) * 100).toFixed(1) : '0';
                    return (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.ageGroup}</TableCell>
                        <TableCell>{item.count}</TableCell>
                        <TableCell>{percentage}%</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle>Export Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button 
              variant="outline"
              onClick={() => exportToCSV(medications || [], 'inventory-report')}
              disabled={medicationsLoading}
            >
              <Download className="w-4 h-4 mr-2" />
              Inventory Report
            </Button>
            <Button 
              variant="outline"
              onClick={() => exportToCSV(prescriptions || [], 'prescriptions-report')}
              disabled={prescriptionsLoading}
            >
              <Download className="w-4 h-4 mr-2" />
              Prescriptions Report
            </Button>
            <Button 
              variant="outline"
              onClick={() => exportToCSV(patients || [], 'patients-report')}
              disabled={patientsLoading}
            >
              <Download className="w-4 h-4 mr-2" />
              Patients Report
            </Button>
            <Button 
              variant="outline"
              onClick={() => exportToCSV(invoices || [], 'financial-report')}
              disabled={invoicesLoading}
            >
              <Download className="w-4 h-4 mr-2" />
              Financial Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
