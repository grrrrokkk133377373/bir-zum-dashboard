"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Gift, 
  FileText, 
  DollarSign,
  Activity,
  Calendar,
  Target,
  Award,
  Zap,
  Eye,
  MousePointer,
  ShoppingCart,
  CreditCard,
  PieChart,
  LineChart,
  BarChart,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Star,
  Shield,
  CheckCircle
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Mock data for analytics
const mockData = {
  totalRevenue: 12500000,
  totalUsers: 1247,
  totalOffers: 892,
  totalDeals: 456,
  revenueGrowth: 12.5,
  userGrowth: 8.3,
  offerGrowth: 15.2,
  dealGrowth: -2.1,
  monthlyRevenue: [
    { month: "Yan", revenue: 850000 },
    { month: "Feb", revenue: 920000 },
    { month: "Mar", revenue: 1100000 },
    { month: "Apr", revenue: 980000 },
    { month: "May", revenue: 1250000 },
    { month: "Jun", revenue: 1400000 },
    { month: "Jul", revenue: 1350000 },
    { month: "Avg", revenue: 1500000 },
    { month: "Sen", revenue: 1450000 },
    { month: "Okt", revenue: 1600000 },
    { month: "Noy", revenue: 1750000 },
    { month: "Dek", revenue: 1250000 }
  ],
  topCategories: [
    { name: "Elektronika", value: 35, color: "bg-blue-500" },
    { name: "Kiyim-kechak", value: 25, color: "bg-green-500" },
    { name: "Uy-ro'zg'or", value: 20, color: "bg-purple-500" },
    { name: "Sport", value: 15, color: "bg-orange-500" },
    { name: "Boshqa", value: 5, color: "bg-gray-500" }
  ],
  recentActivity: [
    { id: 1, type: "offer", action: "Yangi taklif qo'shildi", user: "Alisher K.", time: "2 daqiqa oldin", amount: 1500000 },
    { id: 2, type: "deal", action: "Kelishuv yakunlandi", user: "Malika N.", time: "15 daqiqa oldin", amount: 2500000 },
    { id: 3, type: "user", action: "Yangi foydalanuvchi ro'yxatdan o'tdi", user: "Bobur T.", time: "1 soat oldin" },
    { id: 4, type: "offer", action: "Taklif tasdiqlandi", user: "Nargiza Y.", time: "2 soat oldin", amount: 800000 },
    { id: 5, type: "deal", action: "To'lov amalga oshirildi", user: "Sardor U.", time: "3 soat oldin", amount: 3200000 }
  ]
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("30")
  const [loading, setLoading] = useState(false)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('uz-UZ', {
      style: 'currency',
      currency: 'UZS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'offer':
        return <Gift className="w-4 h-4 text-blue-500" />
      case 'deal':
        return <FileText className="w-4 h-4 text-green-500" />
      case 'user':
        return <Users className="w-4 h-4 text-purple-500" />
      default:
        return <Activity className="w-4 h-4 text-gray-500" />
    }
  }

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? (
      <ArrowUpRight className="w-4 h-4 text-green-500" />
    ) : (
      <ArrowDownRight className="w-4 h-4 text-red-500" />
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl shadow-lg">
            <BarChart3 className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              Tizim statistikasi
            </h1>
            <p className="text-muted-foreground">Barcha ma'lumotlar va tahlillar</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32 shadow-lg backdrop-blur-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 kun</SelectItem>
              <SelectItem value="30">30 kun</SelectItem>
              <SelectItem value="90">90 kun</SelectItem>
              <SelectItem value="365">1 yil</SelectItem>
            </SelectContent>
          </Select>
          <Button className="shadow-lg backdrop-blur-sm">
            <Calendar className="w-4 h-4 mr-2" />
            Hisobot yuklash
          </Button>
        </div>
      </motion.div>

      {/* Main Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Jami Daromad",
            value: formatCurrency(mockData.totalRevenue),
            change: mockData.revenueGrowth,
            icon: DollarSign,
            color: "from-green-500 to-green-600",
            bgColor: "bg-green-50"
          },
          {
            title: "Jami Foydalanuvchilar",
            value: mockData.totalUsers.toLocaleString(),
            change: mockData.userGrowth,
            icon: Users,
            color: "from-blue-500 to-blue-600",
            bgColor: "bg-blue-50"
          },
          {
            title: "Jami Takliflar",
            value: mockData.totalOffers.toLocaleString(),
            change: mockData.offerGrowth,
            icon: Gift,
            color: "from-purple-500 to-purple-600",
            bgColor: "bg-purple-50"
          },
          {
            title: "Jami Kelishuvlar",
            value: mockData.totalDeals.toLocaleString(),
            change: mockData.dealGrowth,
            icon: FileText,
            color: "from-orange-500 to-orange-600",
            bgColor: "bg-orange-50"
          }
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card className={`${stat.bgColor} shadow-xl backdrop-blur-sm border-0 hover:shadow-2xl transition-all duration-300`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 bg-gradient-to-r ${stat.color} rounded-xl shadow-lg`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex items-center gap-1">
                    {getGrowthIcon(stat.change)}
                    <span className={`text-sm font-medium ${stat.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(stat.change)}%
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card className="shadow-xl backdrop-blur-sm border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Daromad dinamikasi
              </CardTitle>
              <CardDescription>Oylik daromad o'zgarishi</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-end justify-between gap-2">
                {mockData.monthlyRevenue.map((item, index) => (
                  <div key={item.month} className="flex flex-col items-center gap-2">
                    <div 
                      className="w-8 bg-gradient-to-t from-blue-500 to-blue-600 rounded-t-lg shadow-lg transition-all duration-300 hover:scale-110"
                      style={{ 
                        height: `${(item.revenue / 2000000) * 200}px`,
                        minHeight: '20px'
                      }}
                    />
                    <span className="text-xs text-gray-600 font-medium">{item.month}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-gray-600">Eng yuqori: {formatCurrency(Math.max(...mockData.monthlyRevenue.map(r => r.revenue)))}</span>
                <span className="text-gray-600">Eng past: {formatCurrency(Math.min(...mockData.monthlyRevenue.map(r => r.revenue)))}</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Categories Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Card className="shadow-xl backdrop-blur-sm border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Kategoriyalar bo'yicha
              </CardTitle>
              <CardDescription>Takliflar kategoriyalar bo'yicha</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockData.topCategories.map((category, index) => (
                  <div key={category.name} className="flex items-center gap-3">
                    <div className={`w-4 h-4 ${category.color} rounded-full`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{category.name}</span>
                        <span className="text-sm text-gray-600">{category.value}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`${category.color} h-2 rounded-full transition-all duration-1000`}
                          style={{ width: `${category.value}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Performance Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <Card className="shadow-xl backdrop-blur-sm border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Ishlash ko'rsatkichlari
            </CardTitle>
            <CardDescription>Asosiy metrikalar va natijalar</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  title: "O'rtacha taklif narxi",
                  value: formatCurrency(1400000),
                  icon: Gift,
                  color: "text-blue-600",
                  bgColor: "bg-blue-100"
                },
                {
                  title: "O'rtacha kelishuv narxi",
                  value: formatCurrency(2750000),
                  icon: FileText,
                  color: "text-green-600",
                  bgColor: "bg-green-100"
                },
                {
                  title: "Foydalanuvchi faolligi",
                  value: "87%",
                  icon: Activity,
                  color: "text-purple-600",
                  bgColor: "bg-purple-100"
                },
                {
                  title: "To'lov muvaffaqiyati",
                  value: "94%",
                  icon: CreditCard,
                  color: "text-orange-600",
                  bgColor: "bg-orange-100"
                },
                {
                  title: "Mijoz mamnuniyati",
                  value: "4.8/5",
                  icon: Star,
                  color: "text-yellow-600",
                  bgColor: "bg-yellow-100"
                },
                {
                  title: "Tizim ishonchliligi",
                  value: "99.9%",
                  icon: Shield,
                  color: "text-red-600",
                  bgColor: "bg-red-100"
                }
              ].map((metric, index) => (
                <div key={metric.title} className="flex items-center gap-4 p-4 rounded-lg bg-white/50 backdrop-blur-sm border border-gray-200">
                  <div className={`p-3 ${metric.bgColor} rounded-lg`}>
                    <metric.icon className={`w-6 h-6 ${metric.color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                    <p className="text-xl font-bold">{metric.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.7 }}
      >
        <Card className="shadow-xl backdrop-blur-sm border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              So'nggi faollik
            </CardTitle>
            <CardDescription>Oxirgi 24 soatdagi harakatlar</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockData.recentActivity.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="flex items-center gap-4 p-4 rounded-lg bg-white/50 backdrop-blur-sm border border-gray-200 hover:shadow-md transition-all duration-200"
                >
                  <div className="p-2 bg-gray-100 rounded-lg">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{activity.action}</p>
                    <p className="text-sm text-gray-600">{activity.user} • {activity.time}</p>
                  </div>
                  {activity.amount && (
                    <div className="text-right">
                      <p className="font-semibold text-green-600">{formatCurrency(activity.amount)}</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
} 