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
  Home,
  FolderOpen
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
    title: "Kategoriyalar",
    href: "/dashboard/categories",
    icon: FolderOpen,
    description: "Kategoriyalarni boshqarish"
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
    <div className="fixed left-0 top-0 h-screen w-64 flex flex-col bg-gradient-to-b from-blue-50/80 to-purple-50/80 border-r border-gray-200/50 backdrop-blur-xl z-50">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b border-gray-200/50 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3"
        >
          <motion.div 
            className="p-3 bg-gradient-to-r from-blue-500/90 to-purple-600/90 rounded-xl backdrop-blur-xl"
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ duration: 0.2 }}
          >
            <Shield className="w-6 h-6 text-white" />
          </motion.div>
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
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                >
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-3 h-12 px-4 transition-all duration-300 backdrop-blur-md",
                      isActive 
                        ? "bg-gradient-to-r from-blue-500/90 to-purple-600/90 text-white backdrop-blur-xl" 
                        : "hover:bg-white/30 hover:backdrop-blur-xl border border-transparent hover:border-white/20"
                    )}
                  >
                    <motion.div
                      animate={isActive ? { rotate: 360 } : { rotate: 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <item.icon className={cn(
                        "w-5 h-5",
                        isActive ? "text-white" : "text-gray-600"
                      )} />
                    </motion.div>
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
                </motion.div>
              </Link>
            </motion.div>
          )
        })}
      </nav>

      {/* User Section */}
      <div className="border-t border-gray-200/50 p-4 space-y-2 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-3 bg-white/30 rounded-lg backdrop-blur-xl border border-white/20"
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <motion.div 
            className="p-2 bg-gradient-to-r from-green-500/90 to-blue-500/90 rounded-full backdrop-blur-xl"
            whileHover={{ scale: 1.1, rotate: 10 }}
            transition={{ duration: 0.2 }}
          >
            <User className="w-4 h-4 text-white" />
          </motion.div>
          <div className="flex-1">
            <p className="text-sm font-medium">Admin User</p>
            <p className="text-xs text-gray-500">Administrator</p>
          </div>
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Button variant="ghost" size="sm" className="p-1 backdrop-blur-md">
              <Bell className="w-4 h-4 text-gray-600" />
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full justify-start gap-3 h-12 px-4 text-red-600 hover:text-red-700 hover:bg-red-50/30 border-red-200/50 backdrop-blur-xl"
          >
            <LogOut className="w-5 h-5" />
            <span>Chiqish</span>
          </Button>
        </motion.div>
      </div>
    </div>
  )
}
