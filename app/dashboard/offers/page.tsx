"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Gift, 
  CheckCircle, 
  XCircle, 
  Clock,
  Shield,
  AlertTriangle,
  MapPin,
  DollarSign,
  Calendar,
  Filter,
  Search,
  RefreshCw,
  Eye,
  MoreHorizontal,
  Star,
  TrendingUp,
  Users,
  Phone,
  Mail,
  ExternalLink
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { getApiUrl, getAuthHeaders, API_CONFIG } from "@/lib/config"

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

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [popularityFilter, setPopularityFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  useEffect(() => {
    loadOffers()
  }, [currentPage, statusFilter, popularityFilter])

  const loadOffers = async () => {
    setLoading(true)
    try {
      const response = await fetch(
        `${getApiUrl(API_CONFIG.ENDPOINTS.GET_ALL_OFFERS)}?page=${currentPage}&size=10`,
        {
          headers: getAuthHeaders(),
        }
      )

      if (response.ok) {
        const data: ApiResponse<Offer[]> = await response.json()
        if (data.success) {
          setOffers(data.data)
          setTotalPages(data.pageableResponse.totalPages)
        }
      } else {
        toast.error("Takliflarni yuklashda xatolik")
      }
    } catch (error) {
      toast.error("Tarmoq xatosi")
    } finally {
      setLoading(false)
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
          loadOffers()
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

  const getStatusBadge = (status: string, type: 'offer' | 'entity') => {
    const statusConfig = {
      offer: {
        CREATED: { color: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: Clock },
        CONFIRMED: { color: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle },
        REJECTED: { color: "bg-red-100 text-red-800 border-red-200", icon: XCircle },
      },
      entity: {
        ACTIVE: { color: "bg-blue-100 text-blue-800 border-blue-200", icon: Shield },
        INACTIVE: { color: "bg-gray-100 text-gray-800 border-gray-200", icon: AlertTriangle }
      }
    }

    const config = statusConfig[type][status as keyof typeof statusConfig[typeof type]]
    const Icon = config?.icon || Clock

    return (
      <Badge className={`${config?.color} border`}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </Badge>
    )
  }

  const getPopularityIcon = (popularity: string) => {
    switch (popularity) {
      case 'NEW':
        return <Star className="w-4 h-4 text-yellow-500" />
      case 'POPULAR':
        return <TrendingUp className="w-4 h-4 text-green-500" />
      case 'TRENDING':
        return <Users className="w-4 h-4 text-purple-500" />
      default:
        return <Star className="w-4 h-4 text-gray-400" />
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
      currency: 'UZS'
    }).format(price)
  }

  const filteredOffers = offers.filter(offer => {
    const matchesSearch = offer.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         offer.shortDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         offer.city.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || offer.offerStatus === statusFilter
    const matchesPopularity = popularityFilter === 'all' || offer.offerPopularity === popularityFilter
    
    return matchesSearch && matchesStatus && matchesPopularity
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
          <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg">
            <Gift className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Takliflar boshqaruvi
            </h1>
            <p className="text-muted-foreground">Barcha takliflar va ularning holati</p>
          </div>
        </div>
        <Button onClick={loadOffers} disabled={loading} className="shadow-lg backdrop-blur-sm">
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Yangilash
        </Button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid gap-4 md:grid-cols-4"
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
            <SelectItem value="CREATED">Yaratilgan</SelectItem>
            <SelectItem value="CONFIRMED">Tasdiqlangan</SelectItem>
            <SelectItem value="REJECTED">Rad etilgan</SelectItem>
          </SelectContent>
        </Select>
        <Select value={popularityFilter} onValueChange={setPopularityFilter}>
          <SelectTrigger className="shadow-lg backdrop-blur-sm">
            <SelectValue placeholder="Ommaboplik" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha</SelectItem>
            <SelectItem value="NEW">Yangi</SelectItem>
            <SelectItem value="POPULAR">Ommabop</SelectItem>
            <SelectItem value="TRENDING">Trend</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" className="shadow-lg backdrop-blur-sm">
          <Filter className="w-4 h-4 mr-2" />
          Qo'shimcha filtrlari
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          {
            title: "Jami Takliflar",
            value: offers.length,
            icon: Gift,
            color: "from-blue-500 to-blue-600",
            bgColor: "bg-blue-50"
          },
          {
            title: "Tasdiqlangan",
            value: offers.filter(o => o.offerStatus === 'CONFIRMED').length,
            icon: CheckCircle,
            color: "from-green-500 to-green-600",
            bgColor: "bg-green-50"
          },
          {
            title: "Kutilmoqda",
            value: offers.filter(o => o.offerStatus === 'CREATED').length,
            icon: Clock,
            color: "from-yellow-500 to-yellow-600",
            bgColor: "bg-yellow-50"
          },
          {
            title: "Rad etilgan",
            value: offers.filter(o => o.offerStatus === 'REJECTED').length,
            icon: XCircle,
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

      {/* Offers List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card className="shadow-xl backdrop-blur-sm border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5" />
              Takliflar ro'yxati
            </CardTitle>
            <CardDescription>
              {filteredOffers.length} ta taklif topildi
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                  className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {filteredOffers.map((offer, index) => (
                    <motion.div
                      key={offer.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="group border border-gray-200 rounded-xl p-6 hover:shadow-2xl hover:border-blue-200 transition-all duration-300 backdrop-blur-sm bg-white/50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-lg font-semibold group-hover:text-blue-600 transition-colors">
                                  {offer.title}
                                </h3>
                                {getPopularityIcon(offer.offerPopularity)}
                              </div>
                              <p className="text-gray-600 mb-3">{offer.shortDescription}</p>
                              
                              <div className="flex items-center gap-4 mb-3">
                                {getStatusBadge(offer.offerStatus, 'offer')}
                                {getStatusBadge(offer.entityStatus, 'entity')}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                              <MapPin className="w-4 h-4 text-blue-500" />
                              <span>{offer.city}, {offer.county}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <DollarSign className="w-4 h-4 text-green-500" />
                              <span className="font-semibold">{formatPrice(offer.price)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <Calendar className="w-4 h-4 text-purple-500" />
                              <span>{formatDate(offer.createdDate)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <Phone className="w-4 h-4 text-orange-500" />
                              <span>{offer.phoneNumber}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span className="bg-gray-100 px-2 py-1 rounded-full">
                              {offer.category}
                            </span>
                            <span className="text-gray-400">•</span>
                            <span className="bg-gray-100 px-2 py-1 rounded-full">
                              {offer.subCategory}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 ml-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOfferAction(offer.id, 'confirm')}
                            disabled={offer.offerStatus === 'CONFIRMED'}
                            className="shadow-md backdrop-blur-sm hover:shadow-lg transition-all duration-200"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Tasdiqlash
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOfferAction(offer.id, 'reject')}
                            disabled={offer.offerStatus === 'REJECTED'}
                            className="shadow-md backdrop-blur-sm hover:shadow-lg transition-all duration-200"
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Rad etish
                          </Button>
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
                
                {filteredOffers.length === 0 && !loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <Gift className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">Takliflar mavjud emas</p>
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
