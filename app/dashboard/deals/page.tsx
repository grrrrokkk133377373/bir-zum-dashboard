"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  FileText, 
  Shield, 
  AlertTriangle,
  XCircle,
  CheckCircle,
  Clock,
  DollarSign,
  Calendar,
  Filter,
  Search,
  RefreshCw,
  Eye,
  TrendingUp,
  Users,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  Lock,
  Unlock,
  Ban
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { getApiUrl, getAuthHeaders, API_CONFIG } from "@/lib/config"

interface Deal {
  id: number
  categoryTitle: string
  subCategoryTitle: string
  price: number
  startDate: string
  endDate: string
  dealStatus: "WAITING_FOR_PAYMENT" | "PAID" | "COMPLETED" | "CANCELLED" | "BLOCKED"
}

interface ApiResponse<T> {
  success: boolean
  status: number
  data: T
  message: string
  errorData: {
    errorCode: string
    errorMessage: string
    details: string
  }
  pageableResponse: {
    total: number
    current: number
    totalPages: number
    perPages: number
  }
}

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  useEffect(() => {
    loadDeals()
  }, [currentPage, statusFilter])

  const loadDeals = async () => {
    setLoading(true)
    try {
      const response = await fetch(
        `${getApiUrl(API_CONFIG.ENDPOINTS.GET_ALL_DEALS)}?page=${currentPage}&size=10`,
        {
          headers: getAuthHeaders(),
        }
      )

      if (response.ok) {
        const data: ApiResponse<Deal[]> = await response.json()
        if (data.success) {
          setDeals(data.data)
          setTotalPages(data.pageableResponse.totalPages)
        }
      } else {
        toast.error("Kelishuvlarni yuklashda xatolik")
      }
    } catch (error) {
      toast.error("Tarmoq xatosi")
    } finally {
      setLoading(false)
    }
  }

  const handleDealAction = async (dealId: number, action: 'block' | 'unblock' | 'cancel') => {
    try {
      let endpoint = ''
      switch (action) {
        case 'block':
          endpoint = API_CONFIG.ENDPOINTS.BLOCK_DEAL.replace('{id}', dealId.toString())
          break
        case 'unblock':
          endpoint = API_CONFIG.ENDPOINTS.UNBLOCK_DEAL.replace('{id}', dealId.toString())
          break
        case 'cancel':
          endpoint = API_CONFIG.ENDPOINTS.CANCEL_DEAL.replace('{id}', dealId.toString())
          break
      }

      const response = await fetch(getApiUrl(endpoint), {
        method: 'PUT',
        headers: getAuthHeaders(),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          const actionText = {
            block: 'bloklandi',
            unblock: 'blokdan chiqarildi',
            cancel: 'bekor qilindi'
          }[action]
          toast.success(`Kelishuv ${actionText}`)
          loadDeals()
        } else {
          toast.error(data.message || "Xatolik yuz berdi")
        }
      } else {
        toast.error("Xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Tarmoq xatosi")
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      WAITING_FOR_PAYMENT: { 
        color: "bg-yellow-100 text-yellow-800 border-yellow-200", 
        icon: Clock,
        text: "To'lov kutilmoqda"
      },
      PAID: { 
        color: "bg-green-100 text-green-800 border-green-200", 
        icon: CheckCircle,
        text: "To'langan"
      },
      COMPLETED: { 
        color: "bg-blue-100 text-blue-800 border-blue-200", 
        icon: Shield,
        text: "Yakunlangan"
      },
      CANCELLED: { 
        color: "bg-red-100 text-red-800 border-red-200", 
        icon: XCircle,
        text: "Bekor qilingan"
      },
      BLOCKED: { 
        color: "bg-gray-100 text-gray-800 border-gray-200", 
        icon: AlertTriangle,
        text: "Bloklangan"
      }
    }

    const config = statusConfig[status as keyof typeof statusConfig]
    const Icon = config?.icon || Clock

    return (
      <Badge className={`${config?.color} border`}>
        <Icon className="w-3 h-3 mr-1" />
        {config?.text || status}
      </Badge>
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'WAITING_FOR_PAYMENT':
        return <Clock className="w-4 h-4 text-yellow-500" />
      case 'PAID':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'COMPLETED':
        return <Shield className="w-4 h-4 text-blue-500" />
      case 'CANCELLED':
        return <XCircle className="w-4 h-4 text-red-500" />
      case 'BLOCKED':
        return <AlertTriangle className="w-4 h-4 text-gray-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-400" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('uz-UZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('uz-UZ', {
      style: 'currency',
      currency: 'UZS'
    }).format(price)
  }

  const filteredDeals = deals.filter(deal => {
    const matchesSearch = deal.categoryTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deal.subCategoryTitle.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || deal.dealStatus === statusFilter
    
    return matchesSearch && matchesStatus
  })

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
          <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl shadow-lg">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Kelishuvlar boshqaruvi
            </h1>
            <p className="text-muted-foreground">Barcha kelishuvlar va ularning holati</p>
          </div>
        </div>
        <Button onClick={loadDeals} disabled={loading} className="shadow-lg backdrop-blur-sm">
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Yangilash
        </Button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid gap-4 md:grid-cols-3"
      >
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 shadow-lg backdrop-blur-sm"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="shadow-lg backdrop-blur-sm">
            <SelectValue placeholder="Holat bo'yicha" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha holatlar</SelectItem>
            <SelectItem value="WAITING_FOR_PAYMENT">To'lov kutilmoqda</SelectItem>
            <SelectItem value="PAID">To'langan</SelectItem>
            <SelectItem value="COMPLETED">Yakunlangan</SelectItem>
            <SelectItem value="CANCELLED">Bekor qilingan</SelectItem>
            <SelectItem value="BLOCKED">Bloklangan</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" className="shadow-lg backdrop-blur-sm">
          <Filter className="w-4 h-4 mr-2" />
          Qo'shimcha filtrlari
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        {[
          {
            title: "Jami Kelishuvlar",
            value: deals.length,
            icon: FileText,
            color: "from-purple-500 to-purple-600",
            bgColor: "bg-purple-50"
          },
          {
            title: "To'lov kutilmoqda",
            value: deals.filter(d => d.dealStatus === 'WAITING_FOR_PAYMENT').length,
            icon: Clock,
            color: "from-yellow-500 to-yellow-600",
            bgColor: "bg-yellow-50"
          },
          {
            title: "To'langan",
            value: deals.filter(d => d.dealStatus === 'PAID').length,
            icon: CheckCircle,
            color: "from-green-500 to-green-600",
            bgColor: "bg-green-50"
          },
          {
            title: "Yakunlangan",
            value: deals.filter(d => d.dealStatus === 'COMPLETED').length,
            icon: Shield,
            color: "from-blue-500 to-blue-600",
            bgColor: "bg-blue-50"
          },
          {
            title: "Bloklangan",
            value: deals.filter(d => d.dealStatus === 'BLOCKED').length,
            icon: AlertTriangle,
            color: "from-red-500 to-red-600",
            bgColor: "bg-red-50"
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
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                  <div className={`p-3 bg-gradient-to-r ${stat.color} rounded-xl shadow-lg`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Deals List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card className="shadow-xl backdrop-blur-sm border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Kelishuvlar ro'yxati
            </CardTitle>
            <CardDescription>
              {filteredDeals.length} ta kelishuv topildi
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                  className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {filteredDeals.map((deal, index) => (
                    <motion.div
                      key={deal.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="group border border-gray-200 rounded-xl p-6 hover:shadow-2xl hover:border-purple-200 transition-all duration-300 backdrop-blur-sm bg-white/50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-lg font-semibold group-hover:text-purple-600 transition-colors">
                                  Kelishuv #{deal.id}
                                </h3>
                                {getStatusIcon(deal.dealStatus)}
                              </div>
                              <p className="text-gray-600 mb-3">
                                {deal.categoryTitle} - {deal.subCategoryTitle}
                              </p>
                              
                              <div className="flex items-center gap-4 mb-3">
                                {getStatusBadge(deal.dealStatus)}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                              <DollarSign className="w-4 h-4 text-green-500" />
                              <span className="font-semibold">{formatPrice(deal.price)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <Calendar className="w-4 h-4 text-purple-500" />
                              <span>{formatDate(deal.startDate)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <Calendar className="w-4 h-4 text-orange-500" />
                              <span>{formatDate(deal.endDate)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <TrendingUp className="w-4 h-4 text-blue-500" />
                              <span>Faol</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span className="bg-purple-100 px-2 py-1 rounded-full text-purple-700">
                              {deal.categoryTitle}
                            </span>
                            <span className="text-gray-400">•</span>
                            <span className="bg-pink-100 px-2 py-1 rounded-full text-pink-700">
                              {deal.subCategoryTitle}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 ml-4">
                          {deal.dealStatus === 'BLOCKED' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDealAction(deal.id, 'unblock')}
                              className="shadow-md backdrop-blur-sm hover:shadow-lg transition-all duration-200"
                            >
                              <Unlock className="w-4 h-4 mr-1" />
                              Blokdan chiqarish
                            </Button>
                          ) : (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDealAction(deal.id, 'block')}
                                disabled={deal.dealStatus === 'BLOCKED'}
                                className="shadow-md backdrop-blur-sm hover:shadow-lg transition-all duration-200"
                              >
                                <Lock className="w-4 h-4 mr-1" />
                                Bloklash
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDealAction(deal.id, 'cancel')}
                                disabled={deal.dealStatus === 'CANCELLED'}
                                className="shadow-md backdrop-blur-sm hover:shadow-lg transition-all duration-200"
                              >
                                <Ban className="w-4 h-4 mr-1" />
                                Bekor qilish
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="shadow-md backdrop-blur-sm hover:shadow-lg transition-all duration-200"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            Ko'rish
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {filteredDeals.length === 0 && !loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">Kelishuvlar mavjud emas</p>
                    <p className="text-gray-400">Qidiruv natijalarini o'zgartiring</p>
                  </motion.div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex items-center justify-center gap-2"
        >
          <Button
            variant="outline"
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
            className="shadow-md backdrop-blur-sm"
          >
            Oldingi
          </Button>
          <span className="px-4 py-2 bg-white rounded-lg shadow-md backdrop-blur-sm">
            {currentPage + 1} / {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
            disabled={currentPage === totalPages - 1}
            className="shadow-md backdrop-blur-sm"
          >
            Keyingi
          </Button>
        </motion.div>
      )}
    </div>
  )
}
