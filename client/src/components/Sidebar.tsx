
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Pill, 
  FileText, 
  Users, 
  Receipt, 
  BarChart3, 
  Settings,
  LogOut,
  Menu,
  ChevronLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const navigationItems = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Inventory",
    href: "/inventory",
    icon: Pill,
  },
  {
    name: "Prescriptions",
    href: "/prescriptions",
    icon: FileText,
  },
  {
    name: "Patients",
    href: "/patients",
    icon: Users,
  },
  {
    name: "Create Invoice",
    href: "/invoices/create",
    icon: Receipt,
  },
  {
    name: "Invoices",
    href: "/invoices",
    icon: Receipt,
  },
  {
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(true);

  // Load sidebar state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("sidebarExpanded");
    if (saved !== null) {
      setIsExpanded(saved === "true");
    }
  }, []);

  // Save sidebar state to localStorage when it changes
  useEffect(() => {
    localStorage.setItem("sidebarExpanded", isExpanded.toString());
  }, [isExpanded]);

  const toggleSidebar = () => {
    setIsExpanded(!isExpanded);
  };

  const SidebarItem = ({ item }: { item: typeof navigationItems[0] }) => {
    const isActive = location === item.href;
    
    const itemContent = (
      <Link href={item.href}>
        <div className={cn(
          "flex items-center px-3 py-2 text-sm font-medium rounded-md mb-1 transition-all duration-200 cursor-pointer group",
          isActive
            ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700",
          !isExpanded && "justify-center"
        )}>
          <item.icon className={cn(
            "h-5 w-5 transition-all duration-200",
            isExpanded ? "mr-3" : "mr-0"
          )} />
          {isExpanded && (
            <span className="transition-opacity duration-200">
              {item.name}
            </span>
          )}
        </div>
      </Link>
    );

    // If collapsed, wrap in tooltip
    if (!isExpanded) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            {itemContent}
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>{item.name}</p>
          </TooltipContent>
        </Tooltip>
      );
    }

    return itemContent;
  };

  return (
    <TooltipProvider>
      <div className={cn(
        "bg-white dark:bg-gray-800 shadow-lg transition-all duration-300 ease-in-out relative",
        isExpanded ? "w-64" : "w-18"
      )}>
        {/* Header */}
        <div className={cn(
          "p-6 border-b dark:border-gray-700 transition-all duration-300",
          !isExpanded && "px-3"
        )}>
          <div className="flex items-center justify-between">
            {isExpanded ? (
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  PharmaCare
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Management System
                </p>
              </div>
            ) : (
              <div className="w-full flex justify-center">
                <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                  P
                </div>
              </div>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className={cn(
                "p-2 transition-all duration-200",
                !isExpanded && "absolute -right-3 top-4 bg-white dark:bg-gray-800 border shadow-md rounded-full"
              )}
            >
              {isExpanded ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="mt-6 flex-1">
          <div className={cn(
            "px-3 transition-all duration-300",
            !isExpanded && "px-2"
          )}>
            {navigationItems.map((item) => (
              <SidebarItem key={item.name} item={item} />
            ))}
          </div>
        </nav>

        {/* User Section */}
        <div className={cn(
          "absolute bottom-0 w-full p-4 transition-all duration-300",
          !isExpanded && "px-2"
        )}>
          <div className="border-t dark:border-gray-700 pt-4">
            {isExpanded ? (
              <>
                <div className="flex items-center space-x-3 mb-3">
                  {user?.profileImageUrl && (
                    <img 
                      src={user.profileImageUrl} 
                      alt="Profile" 
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {user?.role}
                    </p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full justify-start"
                  onClick={() => window.location.href = "/api/logout"}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="flex flex-col items-center space-y-2">
                {user?.profileImageUrl && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <img 
                        src={user.profileImageUrl} 
                        alt="Profile" 
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      <p>{user?.firstName} {user?.lastName}</p>
                      <p className="text-xs opacity-70">{user?.role}</p>
                    </TooltipContent>
                  </Tooltip>
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="p-2"
                      onClick={() => window.location.href = "/api/logout"}
                    >
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p>Sign Out</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
