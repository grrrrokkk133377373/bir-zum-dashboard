"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { 
  Handshake, 
  Search, 
  Filter, 
  Eye, 
  Shield, 
  ShieldOff, 
  XCircle, 
  Calendar,
  DollarSign,
  User,
  TrendingUp,
  Clock,
  Star,
  MoreHorizontal,
  RefreshCw,
  Download,
  Upload,
  CheckCircle
} from "lucide-react"
import { getApiUrl, getAuthHeaders } from "@/lib/config"

interface Deal {
  id: string
  categoryTitle: string
  subCategoryTitle: string
  price: number
  startDate: string
  endDate: string
  dealStatus: "WAITING_FOR_PAYMENT" | "PAID" | "BLOCKED" | "CANCELLED" | "COMPLETED"
  buyerName?: string
  sellerName?: string
  buyerPhone?: string
  sellerPhone?: string
  createdAt: string
  updatedAt: string
  paymentMethod?: string
  location?: string
  description?: string
}

interface ApiResponse<T> {
  success: boolean
  status: number
  data: T
  message: string
  errorData?: {
    errorCode: string
    errorMessage: string
    details: string
  }
  pageableResponse?: {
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
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [itemsPerPage] = useState(10)
  
  // Dialog states
  const [showDealDetails, setShowDealDetails] = useState(false)
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null)

  // Load deals with pagination
  const loadDeals = async (page: number = 1, size: number = 10) => {
    try {
      setLoading(true)
      const response = await fetch(getApiUrl(`/api/admin/deal/all?page=${page - 1}&size=${size}`), {
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        const result: ApiResponse<Deal[]> = await response.json()
        setDeals(result.data)
        if (result.pageableResponse) {
          setTotalPages(result.pageableResponse.totalPages)
        }
      } else {
        toast.error("Bitimlarni yuklashda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    } finally {
      setLoading(false)
    }
  }

  // Get deal by ID
  const getDealById = async (dealId: string) => {
    try {
      const response = await fetch(getApiUrl(`/api/admin/deal/${dealId}`), {
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        const result: ApiResponse<Deal> = await response.json()
        console.log("Get Deal by ID Response:", result) // Debug log
        
        if (result.success) {
          return result.data
        } else {
          toast.error(`Get Deal Error: ${result.message}`)
          return null
        }
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error("Get Deal Error Response:", errorData)
        toast.error(`Get Deal Server Error: ${response.status} - ${errorData.message || response.statusText}`)
        return null
      }
    } catch (error) {
      console.error("Get Deal Network Error:", error)
      toast.error("Server bilan bog'lanishda xatolik")
      return null
    }
  }

  // Block deal
  const handleBlockDeal = async (dealId: string) => {
    try {
      const response = await fetch(getApiUrl(`/api/admin/deal/${dealId}/block`), {
        method: "PUT",
        headers: getAuthHeaders()
      })

      if (response.ok) {
        const result = await response.json()
        console.log("Block Deal Response:", result) // Debug log
        
        if (result.success) {
          toast.success("Bitim muvaffaqiyatli bloklandi")
          loadDeals(currentPage, itemsPerPage)
        } else {
          toast.error(`Bitimni bloklashda xatolik: ${result.message}`)
        }
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error("Block Deal Error Response:", errorData)
        toast.error(`Bitimni bloklashda server xatosi: ${response.status} - ${errorData.message || response.statusText}`)
      }
    } catch (error) {
      console.error("Block Deal Network Error:", error)
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Unblock deal
  const handleUnblockDeal = async (dealId: string) => {
    try {
      const response = await fetch(getApiUrl(`/api/admin/deal/${dealId}/unblock`), {
        method: "PUT",
        headers: getAuthHeaders()
      })

      if (response.ok) {
        const result = await response.json()
        console.log("Unblock Deal Response:", result) // Debug log
        
        if (result.success) {
          toast.success("Bitim muvaffaqiyatli blokdan chiqarildi")
          loadDeals(currentPage, itemsPerPage)
        } else {
          toast.error(`Bitimni blokdan chiqarishda xatolik: ${result.message}`)
        }
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error("Unblock Deal Error Response:", errorData)
        toast.error(`Bitimni blokdan chiqarishda server xatosi: ${response.status} - ${errorData.message || response.statusText}`)
      }
    } catch (error) {
      console.error("Unblock Deal Network Error:", error)
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Cancel deal
  const handleCancelDeal = async (dealId: string) => {
    try {
      const response = await fetch(getApiUrl(`/api/admin/deal/${dealId}/cancel`), {
        method: "PUT",
        headers: getAuthHeaders()
      })

      if (response.ok) {
        const result = await response.json()
        console.log("Cancel Deal Response:", result) // Debug log
        
        if (result.success) {
          toast.success("Bitim muvaffaqiyatli bekor qilindi")
          loadDeals(currentPage, itemsPerPage)
        } else {
          toast.error(`Bitimni bekor qilishda xatolik: ${result.message}`)
        }
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error("Cancel Deal Error Response:", errorData)
        toast.error(`Bitimni bekor qilishda server xatosi: ${response.status} - ${errorData.message || response.statusText}`)
      }
    } catch (error) {
      console.error("Cancel Deal Network Error:", error)
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Handle view deal details
  const handleViewDeal = async (deal: Deal) => {
    const dealDetails = await getDealById(deal.id)
    if (dealDetails) {
      setSelectedDeal(dealDetails)
      setShowDealDetails(true)
    }
  }

  useEffect(() => {
    loadDeals(currentPage, itemsPerPage)
  }, [currentPage])

  // Filter deals
  const filteredDeals = deals.filter(deal => {
    const matchesSearch = 
      deal.categoryTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deal.subCategoryTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deal.buyerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deal.sellerName?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || deal.dealStatus === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: Deal["dealStatus"]) => {
    switch (status) {
      case "WAITING_FOR_PAYMENT":
        return <Badge className="bg-yellow-100 text-yellow-800">To'lov kutilmoqda</Badge>
      case "PAID":
        return <Badge className="bg-green-100 text-green-800">To'langan</Badge>
      case "BLOCKED":
        return <Badge className="bg-red-100 text-red-800">Bloklangan</Badge>
      case "CANCELLED":
        return <Badge className="bg-gray-100 text-gray-800">Bekor qilingan</Badge>
      case "COMPLETED":
        return <Badge className="bg-blue-100 text-blue-800">Yakunlangan</Badge>
      default:
        return <Badge variant="secondary">Noma'lum</Badge>
    }
  }

  const getStatusIcon = (status: Deal["dealStatus"]) => {
    switch (status) {
      case "WAITING_FOR_PAYMENT":
        return <Clock className="w-4 h-4" />
      case "PAID":
        return <CheckCircle className="w-4 h-4" />
      case "BLOCKED":
        return <Shield className="w-4 h-4" />
      case "CANCELLED":
        return <XCircle className="w-4 h-4" />
      case "COMPLETED":
        return <CheckCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('uz-UZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('uz-UZ', {
      style: 'currency',
      currency: 'UZS',
      minimumFractionDigits: 0
    }).format(price)
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Bitimlar
          </h1>
          <p className="text-gray-600 mt-2">Barcha bitimlarni boshqaring va nazorat qiling</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => loadDeals(currentPage, itemsPerPage)}
            variant="outline"
            className="shadow-lg backdrop-blur-sm"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Yangilash
          </Button>
          <Button
            variant="outline"
            className="shadow-lg backdrop-blur-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Eksport
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <Card className="shadow-lg backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Jami Bitimlar</p>
                <p className="text-2xl font-bold text-gray-900">{deals.length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Handshake className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">To'lov kutilmoqda</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {deals.filter(d => d.dealStatus === "WAITING_FOR_PAYMENT").length}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">To'langan</p>
                <p className="text-2xl font-bold text-green-600">
                  {deals.filter(d => d.dealStatus === "PAID").length}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Bloklangan</p>
                <p className="text-2xl font-bold text-red-600">
                  {deals.filter(d => d.dealStatus === "BLOCKED").length}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <Shield className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col md:flex-row items-center gap-4"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Bitim qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 shadow-lg backdrop-blur-sm"
          />
        </div>
        
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-48 shadow-lg backdrop-blur-sm">
            <SelectValue placeholder="Holat bo'yicha" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha holatlar</SelectItem>
            <SelectItem value="WAITING_FOR_PAYMENT">To'lov kutilmoqda</SelectItem>
            <SelectItem value="PAID">To'langan</SelectItem>
            <SelectItem value="BLOCKED">Bloklangan</SelectItem>
            <SelectItem value="CANCELLED">Bekor qilingan</SelectItem>
            <SelectItem value="COMPLETED">Yakunlangan</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Deals List */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredDeals.map((deal, index) => (
                <motion.div
                  key={deal.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="shadow-lg backdrop-blur-sm hover:shadow-xl transition-all duration-300 group">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-semibold group-hover:text-blue-600 transition-colors">
                          {deal.categoryTitle}
                        </CardTitle>
                        {getStatusBadge(deal.dealStatus)}
                      </div>
                      <CardDescription className="text-sm text-gray-600">
                        {deal.subCategoryTitle}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            Narx:
                          </span>
                          <span className="font-semibold text-green-600">
                            {formatPrice(deal.price)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Boshlanish: {formatDate(deal.startDate)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Tugash: {formatDate(deal.endDate)}</span>
                        </div>
                        {deal.buyerName && (
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4" />
                            <span>Xaridor: {deal.buyerName}</span>
                          </div>
                        )}
                        {deal.sellerName && (
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4" />
                            <span>Sotuvchi: {deal.sellerName}</span>
                          </div>
                        )}
                      </div>
                      
                      <Separator />
                      
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleViewDeal(deal)}
                          variant="outline"
                          size="sm"
                          className="flex-1"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Ko'rish
                        </Button>
                        {deal.dealStatus === "PAID" && (
                          <Button
                            onClick={() => handleBlockDeal(deal.id)}
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Shield className="w-4 h-4" />
                          </Button>
                        )}
                        {deal.dealStatus === "BLOCKED" && (
                          <Button
                            onClick={() => handleUnblockDeal(deal.id)}
                            variant="outline"
                            size="sm"
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          >
                            <ShieldOff className="w-4 h-4" />
                          </Button>
                        )}
                        {(deal.dealStatus === "WAITING_FOR_PAYMENT" || deal.dealStatus === "PAID") && (
                          <Button
                            onClick={() => handleCancelDeal(deal.id)}
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex items-center justify-center gap-2"
        >
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="shadow-lg backdrop-blur-sm"
          >
            Oldingi
          </Button>
          <span className="text-sm text-gray-600">
            Sahifa {currentPage} / {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="shadow-lg backdrop-blur-sm"
          >
            Keyingi
          </Button>
        </motion.div>
      )}

      {/* Deal Details Dialog */}
      <Dialog open={showDealDetails} onOpenChange={setShowDealDetails}>
        <DialogContent className="sm:max-w-2xl shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle>Bitim Ma'lumotlari</DialogTitle>
            <DialogDescription>
              Bitim haqida batafsil ma'lumot
            </DialogDescription>
          </DialogHeader>
          {selectedDeal && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                  <Handshake className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">{selectedDeal.categoryTitle}</h3>
                  <p className="text-gray-600 mb-3">{selectedDeal.subCategoryTitle}</p>
                  <div className="flex gap-2 mb-3">
                    {getStatusBadge(selectedDeal.dealStatus)}
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {formatPrice(selectedDeal.price)}
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Bitim Ma'lumotlari</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Kategoriya:</span>
                      <span className="font-medium">{selectedDeal.categoryTitle}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sub-kategoriya:</span>
                      <span className="font-medium">{selectedDeal.subCategoryTitle}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Narx:</span>
                      <span className="font-medium text-green-600">{formatPrice(selectedDeal.price)}</span>
                    </div>
                    {selectedDeal.paymentMethod && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">To'lov usuli:</span>
                        <span className="font-medium">{selectedDeal.paymentMethod}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Foydalanuvchilar</h4>
                  <div className="space-y-2 text-sm">
                    {selectedDeal.buyerName && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Xaridor:</span>
                        <span className="font-medium">{selectedDeal.buyerName}</span>
                      </div>
                    )}
                    {selectedDeal.buyerPhone && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Xaridor telefon:</span>
                        <span className="font-medium">{selectedDeal.buyerPhone}</span>
                      </div>
                    )}
                    {selectedDeal.sellerName && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Sotuvchi:</span>
                        <span className="font-medium">{selectedDeal.sellerName}</span>
                      </div>
                    )}
                    {selectedDeal.sellerPhone && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Sotuvchi telefon:</span>
                        <span className="font-medium">{selectedDeal.sellerPhone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900">Vaqt Ma'lumotlari</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Boshlanish sanasi:</span>
                    <span className="font-medium">{formatDate(selectedDeal.startDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tugash sanasi:</span>
                    <span className="font-medium">{formatDate(selectedDeal.endDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Yaratilgan:</span>
                    <span className="font-medium">{formatDate(selectedDeal.createdAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Yangilangan:</span>
                    <span className="font-medium">{formatDate(selectedDeal.updatedAt)}</span>
                  </div>
                </div>
              </div>
              
              {selectedDeal.description && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Tavsif</h4>
                    <p className="text-sm text-gray-600">{selectedDeal.description}</p>
                  </div>
                </>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDealDetails(false)}>
              Yopish
            </Button>
            {selectedDeal && (
              <>
                {selectedDeal.dealStatus === "PAID" && (
                  <Button
                    onClick={() => {
                      handleBlockDeal(selectedDeal.id)
                      setShowDealDetails(false)
                    }}
                    variant="destructive"
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Bloklash
                  </Button>
                )}
                {selectedDeal.dealStatus === "BLOCKED" && (
                  <Button
                    onClick={() => {
                      handleUnblockDeal(selectedDeal.id)
                      setShowDealDetails(false)
                    }}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <ShieldOff className="w-4 h-4 mr-2" />
                    Blokdan chiqarish
                  </Button>
                )}
                {(selectedDeal.dealStatus === "WAITING_FOR_PAYMENT" || selectedDeal.dealStatus === "PAID") && (
                  <Button
                    onClick={() => {
                      handleCancelDeal(selectedDeal.id)
                      setShowDealDetails(false)
                    }}
                    variant="destructive"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Bekor qilish
                  </Button>
                )}
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
