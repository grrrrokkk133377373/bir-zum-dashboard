"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { 
  LayoutDashboard, 
  Gift, 
  FileText, 
  Users, 
  Settings, 
  LogOut,
  BarChart3,
  TrendingUp,
  Shield,
  Bell,
  User,
  Home
} from "lucide-react"
import { motion } from "framer-motion"

const sidebarItems = [
  {
    title: "Bosh sahifa",
    href: "/dashboard",
    icon: Home,
    description: "Asosiy dashboard"
  },
  {
    title: "Takliflar",
    href: "/dashboard/offers",
    icon: Gift,
    description: "Takliflarni boshqarish"
  },
  {
    title: "Kelishuvlar",
    href: "/dashboard/deals",
    icon: FileText,
    description: "Kelishuvlarni boshqarish"
  },
  {
    title: "Foydalanuvchilar",
    href: "/dashboard/users",
    icon: Users,
    description: "Foydalanuvchilar ro'yxati"
  },
  {
    title: "Statistika",
    href: "/dashboard/analytics",
    icon: BarChart3,
    description: "Tizim statistikasi"
  },
  {
    title: "Sozlamalar",
    href: "/dashboard/settings",
    icon: Settings,
    description: "Tizim sozlamalari"
  }
]

export function AppSidebar() {
  const pathname = usePathname()

  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('userRole')
    window.location.href = '/login'
  }

  return (
    <div className="flex h-full w-64 flex-col bg-gradient-to-b from-blue-50 to-purple-50 border-r border-gray-200 shadow-xl backdrop-blur-sm">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b border-gray-200">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3"
        >
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Admin Panel
            </h1>
            <p className="text-xs text-gray-500">Boshqaruv tizimi</p>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 p-4">
        {sidebarItems.map((item, index) => {
          const isActive = pathname === item.href
          return (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link href={item.href}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 h-12 px-4 transition-all duration-200",
                    isActive 
                      ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg" 
                      : "hover:bg-white/50 hover:shadow-md backdrop-blur-sm"
                  )}
                >
                  <item.icon className={cn(
                    "w-5 h-5",
                    isActive ? "text-white" : "text-gray-600"
                  )} />
                  <div className="flex flex-col items-start">
                    <span className="font-medium">{item.title}</span>
                    <span className={cn(
                      "text-xs",
                      isActive ? "text-blue-100" : "text-gray-500"
                    )}>
                      {item.description}
                    </span>
                  </div>
                </Button>
              </Link>
            </motion.div>
          )
        })}
      </nav>

      {/* User Section */}
      <div className="border-t border-gray-200 p-4 space-y-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="flex items-center gap-3 p-3 bg-white/50 rounded-lg shadow-md backdrop-blur-sm"
        >
          <div className="p-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-full">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Admin User</p>
            <p className="text-xs text-gray-500">Administrator</p>
          </div>
          <Button variant="ghost" size="sm" className="p-1">
            <Bell className="w-4 h-4 text-gray-600" />
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full justify-start gap-3 h-12 px-4 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 shadow-md backdrop-blur-sm"
          >
            <LogOut className="w-5 h-5" />
            <span>Chiqish</span>
          </Button>
        </motion.div>
      </div>
    </div>
  )
}
