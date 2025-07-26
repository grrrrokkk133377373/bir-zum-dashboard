"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  FileText, 
  Gift, 
  TrendingUp, 
  Users, 
  CheckCircle, 
  XCircle, 
  Shield, 
  AlertTriangle,
  Eye,
  MoreHorizontal,
  Calendar,
  MapPin,
  DollarSign,
  Clock,
  RefreshCw,
  Filter
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { getApiUrl, getAuthHeaders, API_CONFIG } from "@/lib/config"

// Types
interface Offer {
  id: number
  title: string
  shortDescription: string
  largeDescription: string
  price: number
  imageUrl: Array<{ id: number; url: string }>
  entityStatus: "ACTIVE" | "INACTIVE"
  offerStatus: "CREATED" | "CONFIRMED" | "REJECTED"
  offerPopularity: "NEW" | "POPULAR" | "TRENDING"
  createdDate: string
  city: string
  county: string
  lat: number
  lon: number
  subCategory: string
  category: string
  phoneNumber: string
}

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

export default function DashboardPage() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [offersLoading, setOffersLoading] = useState(false)
  const [dealsLoading, setDealsLoading] = useState(false)
  const [stats, setStats] = useState({
    totalOffers: 0,
    activeOffers: 0,
    totalDeals: 0,
    revenue: 0
  })

  // Load initial data
  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadOffers(),
        loadDeals()
      ])
    } catch (error) {
      toast.error("Ma'lumotlarni yuklashda xatolik yuz berdi")
    } finally {
      setLoading(false)
    }
  }

  const loadOffers = async (page = 0, size = 10) => {
    setOffersLoading(true)
    try {
      const response = await fetch(
        `${getApiUrl(API_CONFIG.ENDPOINTS.GET_ALL_OFFERS)}?page=${page}&size=${size}`,
        {
          headers: getAuthHeaders(),
        }
      )

      if (response.ok) {
        const data: ApiResponse<Offer[]> = await response.json()
        if (data.success) {
          setOffers(data.data)
          setStats(prev => ({
            ...prev,
            totalOffers: data.pageableResponse.total,
            activeOffers: data.data.filter(offer => offer.entityStatus === "ACTIVE").length
          }))
        }
      } else {
        toast.error("Takliflarni yuklashda xatolik")
      }
    } catch (error) {
      toast.error("Tarmoq xatosi")
    } finally {
      setOffersLoading(false)
    }
  }

  const loadDeals = async (page = 0, size = 10) => {
    setDealsLoading(true)
    try {
      const response = await fetch(
        `${getApiUrl(API_CONFIG.ENDPOINTS.GET_ALL_DEALS)}?page=${page}&size=${size}`,
        {
          headers: getAuthHeaders(),
        }
      )

      if (response.ok) {
        const data: ApiResponse<Deal[]> = await response.json()
        if (data.success) {
          setDeals(data.data)
          setStats(prev => ({
            ...prev,
            totalDeals: data.pageableResponse.total,
            revenue: data.data.reduce((sum, deal) => sum + deal.price, 0)
          }))
        }
      } else {
        toast.error("Kelishuvlarni yuklashda xatolik")
      }
    } catch (error) {
      toast.error("Tarmoq xatosi")
    } finally {
      setDealsLoading(false)
    }
  }

  const handleOfferAction = async (offerId: number, action: 'confirm' | 'reject') => {
    try {
      const endpoint = action === 'confirm' 
        ? API_CONFIG.ENDPOINTS.CONFIRM_OFFER.replace('{id}', offerId.toString())
        : API_CONFIG.ENDPOINTS.REJECT_OFFER.replace('{id}', offerId.toString())

      const response = await fetch(getApiUrl(endpoint), {
        method: 'PUT',
        headers: getAuthHeaders(),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          toast.success(`Taklif ${action === 'confirm' ? 'tasdiqlandi' : 'rad etildi'}`)
          loadOffers() // Reload offers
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
          loadDeals() // Reload deals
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

  const getStatusBadge = (status: string, type: 'offer' | 'deal') => {
    const statusConfig = {
      offer: {
        CREATED: { color: "bg-yellow-100 text-yellow-800", icon: Clock },
        CONFIRMED: { color: "bg-green-100 text-green-800", icon: CheckCircle },
        REJECTED: { color: "bg-red-100 text-red-800", icon: XCircle },
        ACTIVE: { color: "bg-blue-100 text-blue-800", icon: Shield },
        INACTIVE: { color: "bg-gray-100 text-gray-800", icon: AlertTriangle }
      },
      deal: {
        WAITING_FOR_PAYMENT: { color: "bg-yellow-100 text-yellow-800", icon: Clock },
        PAID: { color: "bg-green-100 text-green-800", icon: CheckCircle },
        COMPLETED: { color: "bg-blue-100 text-blue-800", icon: Shield },
        CANCELLED: { color: "bg-red-100 text-red-800", icon: XCircle },
        BLOCKED: { color: "bg-gray-100 text-gray-800", icon: AlertTriangle }
      }
    }

    const config = statusConfig[type][status as keyof typeof statusConfig[typeof type]]
    const Icon = config?.icon || Clock

    return (
      <Badge className={config?.color || "bg-gray-100 text-gray-800"}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </Badge>
    )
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
          className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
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
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Boshqaruv paneli</p>
        </div>
        <Button onClick={loadDashboardData} disabled={offersLoading || dealsLoading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${(offersLoading || dealsLoading) ? 'animate-spin' : ''}`} />
          Yangilash
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Jami Takliflar",
            value: stats.totalOffers.toLocaleString(),
            change: "+12%",
            icon: Gift,
            color: "text-blue-600",
            bgColor: "bg-blue-100",
          },
          {
            title: "Faol Takliflar",
            value: stats.activeOffers.toLocaleString(),
            change: "+8%",
            icon: FileText,
            color: "text-green-600",
            bgColor: "bg-green-100",
          },
          {
            title: "Jami Kelishuvlar",
            value: stats.totalDeals.toLocaleString(),
            change: "+15%",
            icon: Users,
            color: "text-purple-600",
            bgColor: "bg-purple-100",
          },
          {
            title: "Jami Daromad",
            value: formatPrice(stats.revenue),
            change: "+23%",
            icon: TrendingUp,
            color: "text-orange-600",
            bgColor: "bg-orange-100",
          },
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <div className={`p-2 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600">{stat.change}</span> o'tgan oydan
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="offers" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="offers" className="flex items-center gap-2">
            <Gift className="w-4 h-4" />
            Takliflar
          </TabsTrigger>
          <TabsTrigger value="deals" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Kelishuvlar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="offers" className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Takliflar ro'yxati
                  <Button variant="outline" size="sm" onClick={() => loadOffers()}>
                    <Filter className="w-4 h-4 mr-2" />
                    Filtr
                  </Button>
                </CardTitle>
                <CardDescription>Barcha takliflar va ularning holati</CardDescription>
              </CardHeader>
              <CardContent>
                {offersLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                      className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full"
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <AnimatePresence>
                      {offers.map((offer, index) => (
                        <motion.div
                          key={offer.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3, delay: index * 0.1 }}
                          className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold">{offer.title}</h3>
                                {getStatusBadge(offer.offerStatus, 'offer')}
                                {getStatusBadge(offer.entityStatus, 'offer')}
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{offer.shortDescription}</p>
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4" />
                                  {offer.city}, {offer.county}
                                </div>
                                <div className="flex items-center gap-1">
                                  <DollarSign className="w-4 h-4" />
                                  {formatPrice(offer.price)}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  {formatDate(offer.createdDate)}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOfferAction(offer.id, 'confirm')}
                                disabled={offer.offerStatus === 'CONFIRMED'}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Tasdiqlash
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOfferAction(offer.id, 'reject')}
                                disabled={offer.offerStatus === 'REJECTED'}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Rad etish
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {offers.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        Takliflar mavjud emas
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="deals" className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Kelishuvlar ro'yxati
                  <Button variant="outline" size="sm" onClick={() => loadDeals()}>
                    <Filter className="w-4 h-4 mr-2" />
                    Filtr
                  </Button>
                </CardTitle>
                <CardDescription>Barcha kelishuvlar va ularning holati</CardDescription>
              </CardHeader>
              <CardContent>
                {dealsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                      className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full"
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <AnimatePresence>
                      {deals.map((deal, index) => (
                        <motion.div
                          key={deal.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3, delay: index * 0.1 }}
                          className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold">Kelishuv #{deal.id}</h3>
                                {getStatusBadge(deal.dealStatus, 'deal')}
                              </div>
                              <div className="text-sm text-gray-600 mb-2">
                                {deal.categoryTitle} - {deal.subCategoryTitle}
                              </div>
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center gap-1">
                                  <DollarSign className="w-4 h-4" />
                                  {formatPrice(deal.price)}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  {formatDate(deal.startDate)} - {formatDate(deal.endDate)}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {deal.dealStatus === 'BLOCKED' ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDealAction(deal.id, 'unblock')}
                                >
                                  <Shield className="w-4 h-4 mr-1" />
                                  Blokdan chiqarish
                                </Button>
                              ) : (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDealAction(deal.id, 'block')}
                                    disabled={deal.dealStatus === 'BLOCKED'}
                                  >
                                    <AlertTriangle className="w-4 h-4 mr-1" />
                                    Bloklash
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDealAction(deal.id, 'cancel')}
                                    disabled={deal.dealStatus === 'CANCELLED'}
                                  >
                                    <XCircle className="w-4 h-4 mr-1" />
                                    Bekor qilish
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {deals.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        Kelishuvlar mavjud emas
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
