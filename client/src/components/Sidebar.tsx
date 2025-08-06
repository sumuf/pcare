import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Package, 
  FileText, 
  Users, 
  Receipt, 
  BarChart3, 
  Settings,
  Pill
} from "lucide-react";

const navigationItems = [
  { path: "/", label: "Overview", icon: LayoutDashboard, section: "Dashboard" },
  { path: "/inventory", label: "Inventory", icon: Package, section: "Operations" },
  { path: "/prescriptions", label: "Prescriptions", icon: FileText, section: "Operations" },
  { path: "/patients", label: "Patients", icon: Users, section: "Operations" },
  { path: "/invoices", label: "Invoices", icon: Receipt, section: "Operations" },
  { path: "/reports", label: "Reports", icon: BarChart3, section: "Management" },
  { path: "/settings", label: "Settings", icon: Settings, section: "Management" },
];

export default function Sidebar() {
  const [location] = useLocation();
  
  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  const groupedItems = navigationItems.reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = [];
    acc[item.section].push(item);
    return acc;
  }, {} as Record<string, typeof navigationItems>);

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200 flex-shrink-0">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Pill className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">PharmaCare</h1>
            <p className="text-sm text-gray-500">Management System</p>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="mt-6">
        {Object.entries(groupedItems).map(([section, items]) => (
          <div key={section} className="mb-6">
            <div className="px-4 mb-3">
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                {section}
              </h3>
            </div>
            {items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`navbar-item ${active ? 'active' : ''}`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );
}
