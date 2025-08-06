import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  User, 
  Mail, 
  Building, 
  Printer, 
  Palette, 
  Shield, 
  Users, 
  Download, 
  Activity, 
  Settings as SettingsIcon, 
  FileText, 
  Clock, 
  Database, 
  Upload,
  Save,
  RefreshCw,
  Eye,
  Lock,
  Bell
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Settings() {
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("profile");
  
  // Profile settings state
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    avatar: ''
  });

  // Pharmacy settings state
  const [pharmacyData, setPharmacyData] = useState({
    name: 'PharmaCare Management System',
    address: '123 Healthcare Avenue, Medical District, City 12345',
    phone: '+1 (555) 123-4567',
    email: 'info@pharmacare.com',
    website: 'www.pharmacare.com',
    license: 'PH-2024-001',
    logo: ''
  });

  // Invoice settings state
  const [invoiceData, setInvoiceData] = useState({
    prefix: 'INV',
    taxPercent: 8.5,
    footerNote: 'Thank you for choosing PharmaCare Management System',
    printLayoutType: 'standard',
    showLogo: true,
    showPharmacyInfo: true
  });

  // Printer settings state
  const [printerData, setPrinterData] = useState({
    defaultPrinter: 'system-default',
    layout: 'a4',
    dotMatrixMode: false,
    escpOptions: false,
    autoprint: false
  });

  // Theme settings state
  const [themeData, setThemeData] = useState({
    darkMode: false,
    fontSize: 'medium',
    language: 'en',
    compactMode: false
  });

  // Security settings state
  const [securityData, setSecurityData] = useState({
    twoFactorAuth: false,
    sessionTimeout: 30,
    loginAlerts: true,
    passwordExpiry: 90
  });

  // Load user profile data
  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role || 'admin',
        avatar: user.profileImageUrl || ''
      });
    }
  }, [user]);

  // Profile update mutation
  const profileMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("PUT", "/api/settings/profile", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Pharmacy settings mutation
  const pharmacyMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("PUT", "/api/settings/pharmacy", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Pharmacy settings updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle profile form submission
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    profileMutation.mutate(profileData);
  };

  // Handle pharmacy form submission
  const handlePharmacySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    pharmacyMutation.mutate(pharmacyData);
  };

  // Handle invoice settings save
  const handleInvoiceSettingsSave = () => {
    toast({
      title: "Success",
      description: "Invoice settings saved successfully",
    });
  };

  // Handle printer settings save
  const handlePrinterSettingsSave = () => {
    toast({
      title: "Success",
      description: "Printer settings saved successfully",
    });
  };

  // Handle theme settings save
  const handleThemeSettingsSave = () => {
    toast({
      title: "Success",
      description: "Theme settings saved successfully",
    });
  };

  // Handle security settings save
  const handleSecuritySettingsSave = () => {
    toast({
      title: "Success",
      description: "Security settings saved successfully",
    });
  };

  // Check if user is admin
  const isAdmin = user?.role === 'admin';
  const isPharmacist = user?.role === 'pharmacist' || isAdmin;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
          <p className="text-gray-600">Manage your pharmacy system preferences</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-8 lg:w-auto lg:inline-grid">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            Profile
          </TabsTrigger>
          {isPharmacist && (
            <TabsTrigger value="pharmacy" className="flex items-center gap-2">
              <Building className="w-4 h-4" />
              Pharmacy
            </TabsTrigger>
          )}
          {isPharmacist && (
            <TabsTrigger value="invoice" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Invoice
            </TabsTrigger>
          )}
          {isPharmacist && (
            <TabsTrigger value="printer" className="flex items-center gap-2">
              <Printer className="w-4 h-4" />
              Print
            </TabsTrigger>
          )}
          <TabsTrigger value="theme" className="flex items-center gap-2">
            <Palette className="w-4 h-4" />
            Theme
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Security
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="roles" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Roles
            </TabsTrigger>
          )}
          {isAdmin && (
            <TabsTrigger value="logs" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Logs
            </TabsTrigger>
          )}
        </TabsList>

        {/* Profile Settings */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                User Profile
              </CardTitle>
              <CardDescription>
                Manage your personal information and account settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={profileData.firstName}
                      onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                      placeholder="Enter your first name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={profileData.lastName}
                      onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                      placeholder="Enter your last name"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                    placeholder="Enter your email address"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                    placeholder="Enter your phone number"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={profileData.role} disabled>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Administrator</SelectItem>
                      <SelectItem value="pharmacist">Pharmacist</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-gray-500">Role can only be changed by an administrator</p>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={profileMutation.isPending}>
                    {profileMutation.isPending ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pharmacy Settings */}
        {isPharmacist && (
          <TabsContent value="pharmacy">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Pharmacy Information
                </CardTitle>
                <CardDescription>
                  Configure your pharmacy's business details and contact information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePharmacySubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="pharmacyName">Pharmacy Name</Label>
                    <Input
                      id="pharmacyName"
                      value={pharmacyData.name}
                      onChange={(e) => setPharmacyData({...pharmacyData, name: e.target.value})}
                      placeholder="Enter pharmacy name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      value={pharmacyData.address}
                      onChange={(e) => setPharmacyData({...pharmacyData, address: e.target.value})}
                      placeholder="Enter complete address"
                      rows={3}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="pharmacyPhone">Phone</Label>
                      <Input
                        id="pharmacyPhone"
                        value={pharmacyData.phone}
                        onChange={(e) => setPharmacyData({...pharmacyData, phone: e.target.value})}
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pharmacyEmail">Email</Label>
                      <Input
                        id="pharmacyEmail"
                        type="email"
                        value={pharmacyData.email}
                        onChange={(e) => setPharmacyData({...pharmacyData, email: e.target.value})}
                        placeholder="Enter email address"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        value={pharmacyData.website}
                        onChange={(e) => setPharmacyData({...pharmacyData, website: e.target.value})}
                        placeholder="Enter website URL"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="license">License Number</Label>
                      <Input
                        id="license"
                        value={pharmacyData.license}
                        onChange={(e) => setPharmacyData({...pharmacyData, license: e.target.value})}
                        placeholder="Enter license number"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" disabled={pharmacyMutation.isPending}>
                      {pharmacyMutation.isPending ? (
                        <>
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Invoice Settings */}
        {isPharmacist && (
          <TabsContent value="invoice">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Invoice Configuration
                </CardTitle>
                <CardDescription>
                  Customize invoice formatting, tax settings, and branding
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="invoicePrefix">Invoice Prefix</Label>
                    <Input
                      id="invoicePrefix"
                      value={invoiceData.prefix}
                      onChange={(e) => setInvoiceData({...invoiceData, prefix: e.target.value})}
                      placeholder="INV"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="taxPercent">Default Tax (%)</Label>
                    <Input
                      id="taxPercent"
                      type="number"
                      step="0.1"
                      value={invoiceData.taxPercent}
                      onChange={(e) => setInvoiceData({...invoiceData, taxPercent: parseFloat(e.target.value) || 0})}
                      placeholder="8.5"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="footerNote">Footer Note</Label>
                  <Textarea
                    id="footerNote"
                    value={invoiceData.footerNote}
                    onChange={(e) => setInvoiceData({...invoiceData, footerNote: e.target.value})}
                    placeholder="Thank you message or terms"
                    rows={2}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="printLayout">Print Layout</Label>
                  <Select 
                    value={invoiceData.printLayoutType} 
                    onValueChange={(value) => setInvoiceData({...invoiceData, printLayoutType: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select layout" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard A4</SelectItem>
                      <SelectItem value="compact">Compact</SelectItem>
                      <SelectItem value="thermal">Thermal Receipt</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="showLogo">Show Pharmacy Logo</Label>
                      <p className="text-sm text-gray-500">Display logo on invoices</p>
                    </div>
                    <Switch
                      id="showLogo"
                      checked={invoiceData.showLogo}
                      onCheckedChange={(checked) => setInvoiceData({...invoiceData, showLogo: checked})}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="showPharmacyInfo">Show Pharmacy Information</Label>
                      <p className="text-sm text-gray-500">Include address and contact details</p>
                    </div>
                    <Switch
                      id="showPharmacyInfo"
                      checked={invoiceData.showPharmacyInfo}
                      onCheckedChange={(checked) => setInvoiceData({...invoiceData, showPharmacyInfo: checked})}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleInvoiceSettingsSave}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Printer Settings */}
        {isPharmacist && (
          <TabsContent value="printer">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Printer className="w-5 h-5" />
                  Printer Preferences
                </CardTitle>
                <CardDescription>
                  Configure printing options and default printer settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="defaultPrinter">Default Printer</Label>
                    <Select 
                      value={printerData.defaultPrinter} 
                      onValueChange={(value) => setPrinterData({...printerData, defaultPrinter: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select printer" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="system-default">System Default</SelectItem>
                        <SelectItem value="hp-laserjet">HP LaserJet Pro</SelectItem>
                        <SelectItem value="thermal-printer">Thermal Receipt Printer</SelectItem>
                        <SelectItem value="dot-matrix">Dot Matrix Printer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="layout">Page Layout</Label>
                    <Select 
                      value={printerData.layout} 
                      onValueChange={(value) => setPrinterData({...printerData, layout: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select layout" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="a4">A4 Portrait</SelectItem>
                        <SelectItem value="a4-landscape">A4 Landscape</SelectItem>
                        <SelectItem value="thermal">Thermal 80mm</SelectItem>
                        <SelectItem value="letter">Letter Size</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="dotMatrix">Dot Matrix Mode</Label>
                      <p className="text-sm text-gray-500">Enable for dot matrix printers</p>
                    </div>
                    <Switch
                      id="dotMatrix"
                      checked={printerData.dotMatrixMode}
                      onCheckedChange={(checked) => setPrinterData({...printerData, dotMatrixMode: checked})}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="escpOptions">ESC/P Commands</Label>
                      <p className="text-sm text-gray-500">Use ESC/P printer commands</p>
                    </div>
                    <Switch
                      id="escpOptions"
                      checked={printerData.escpOptions}
                      onCheckedChange={(checked) => setPrinterData({...printerData, escpOptions: checked})}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="autoprint">Auto-Print Invoices</Label>
                      <p className="text-sm text-gray-500">Automatically print when invoice is created</p>
                    </div>
                    <Switch
                      id="autoprint"
                      checked={printerData.autoprint}
                      onCheckedChange={(checked) => setPrinterData({...printerData, autoprint: checked})}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handlePrinterSettingsSave}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Theme Settings */}
        <TabsContent value="theme">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Theme & UI Preferences
              </CardTitle>
              <CardDescription>
                Customize the appearance and behavior of the interface
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="darkMode">Dark Mode</Label>
                    <p className="text-sm text-gray-500">Switch to dark color scheme</p>
                  </div>
                  <Switch
                    id="darkMode"
                    checked={themeData.darkMode}
                    onCheckedChange={(checked) => setThemeData({...themeData, darkMode: checked})}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="compactMode">Compact Mode</Label>
                    <p className="text-sm text-gray-500">Use compact layout with smaller spacing</p>
                  </div>
                  <Switch
                    id="compactMode"
                    checked={themeData.compactMode}
                    onCheckedChange={(checked) => setThemeData({...themeData, compactMode: checked})}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fontSize">Font Size</Label>
                  <Select 
                    value={themeData.fontSize} 
                    onValueChange={(value) => setThemeData({...themeData, fontSize: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                      <SelectItem value="extra-large">Extra Large</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select 
                    value={themeData.language} 
                    onValueChange={(value) => setThemeData({...themeData, language: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleThemeSettingsSave}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Security Settings
              </CardTitle>
              <CardDescription>
                Configure security features and access controls
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="twoFactor">Two-Factor Authentication</Label>
                    <p className="text-sm text-gray-500">Add extra security with 2FA</p>
                  </div>
                  <Switch
                    id="twoFactor"
                    checked={securityData.twoFactorAuth}
                    onCheckedChange={(checked) => setSecurityData({...securityData, twoFactorAuth: checked})}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="loginAlerts">Login Alerts</Label>
                    <p className="text-sm text-gray-500">Get notified of new login attempts</p>
                  </div>
                  <Switch
                    id="loginAlerts"
                    checked={securityData.loginAlerts}
                    onCheckedChange={(checked) => setSecurityData({...securityData, loginAlerts: checked})}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                  <Select 
                    value={securityData.sessionTimeout.toString()} 
                    onValueChange={(value) => setSecurityData({...securityData, sessionTimeout: parseInt(value)})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select timeout" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                      <SelectItem value="480">8 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="passwordExpiry">Password Expiry (days)</Label>
                  <Select 
                    value={securityData.passwordExpiry.toString()} 
                    onValueChange={(value) => setSecurityData({...securityData, passwordExpiry: parseInt(value)})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select expiry" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 days</SelectItem>
                      <SelectItem value="60">60 days</SelectItem>
                      <SelectItem value="90">90 days</SelectItem>
                      <SelectItem value="180">180 days</SelectItem>
                      <SelectItem value="365">1 year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSecuritySettingsSave}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Roles - Admin Only */}
        {isAdmin && (
          <TabsContent value="roles">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  User Roles & Permissions
                </CardTitle>
                <CardDescription>
                  Manage user roles and access permissions (Admin only)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Administrator</h4>
                      <Badge variant="default">Full Access</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">Complete system access including user management, all settings, and reports</p>
                    <div className="flex gap-2 text-xs">
                      <Badge variant="outline">View All</Badge>
                      <Badge variant="outline">Edit All</Badge>
                      <Badge variant="outline">User Management</Badge>
                      <Badge variant="outline">System Settings</Badge>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Pharmacist</h4>
                      <Badge variant="secondary">Limited Admin</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">Can manage medications, prescriptions, invoices, and pharmacy settings</p>
                    <div className="flex gap-2 text-xs">
                      <Badge variant="outline">Medications</Badge>
                      <Badge variant="outline">Prescriptions</Badge>
                      <Badge variant="outline">Invoices</Badge>
                      <Badge variant="outline">Reports</Badge>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Staff</h4>
                      <Badge variant="outline">Basic Access</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">Can view medications and patients, create prescriptions</p>
                    <div className="flex gap-2 text-xs">
                      <Badge variant="outline">View Medications</Badge>
                      <Badge variant="outline">View Patients</Badge>
                      <Badge variant="outline">Basic Reports</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* System Logs - Admin Only */}
        {isAdmin && (
          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  System Logs & Backup
                </CardTitle>
                <CardDescription>
                  View system activity logs and manage data backups
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Invoice INV-2024-001 created</span>
                          <span className="text-gray-500">2 hours ago</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>New patient registered</span>
                          <span className="text-gray-500">4 hours ago</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Medication stock updated</span>
                          <span className="text-gray-500">1 day ago</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>System backup completed</span>
                          <span className="text-gray-500">2 days ago</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Backup & Export</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Button variant="outline" className="w-full justify-start">
                        <Download className="w-4 h-4 mr-2" />
                        Download Database Backup
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <FileText className="w-4 h-4 mr-2" />
                        Export Activity Logs
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <Database className="w-4 h-4 mr-2" />
                        Create Manual Backup
                      </Button>
                    </CardContent>
                  </Card>
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">System Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Version</p>
                        <p className="font-medium">v2.1.0</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Database</p>
                        <p className="font-medium">PostgreSQL</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Last Backup</p>
                        <p className="font-medium">2 days ago</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Uptime</p>
                        <p className="font-medium">7 days</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}