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
  Gift, 
  Search, 
  Filter, 
  Eye, 
  CheckCircle, 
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
  ImageIcon
} from "lucide-react"
import { getApiUrl, getAuthHeaders } from "@/lib/config"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

interface Offer {
  id: number
  title: string
  shortDescription: string
  largeDescription: string
  price: number
  imageUrl: Array<{
    id: number
    url: string
  }>
  entityStatus: "ACTIVE" | "INACTIVE" | "ARCHIVED"
  offerStatus: "CREATED" | "APPROVED" | "REJECTED" | "BLOCKED"
  offerPopularity: "NEW" | "AVERAGE" | "POPULAR"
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

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [popularityFilter, setPopularityFilter] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [itemsPerPage] = useState(10)
  
  // Dialog states
  const [showOfferDetails, setShowOfferDetails] = useState(false)
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null)

  // Load offers with pagination
  const loadOffers = async (page: number = 1, size: number = 10) => {
    try {
      setLoading(true)
      const response = await fetch(getApiUrl(`/api/admin/offer/all?page=${page - 1}&size=${size}`), {
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        const result: ApiResponse<Offer[]> = await response.json()
        setOffers(result.data)
        if (result.pageableResponse) {
          setTotalPages(result.pageableResponse.totalPages)
        }
      } else {
        toast.error("Takliflarni yuklashda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    } finally {
      setLoading(false)
    }
  }

  // Get offer by ID
  const getOfferById = async (offerId: string) => {
    try {
      const response = await fetch(getApiUrl(`/api/admin/offer/${offerId}`), {
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        const result: ApiResponse<Offer> = await response.json()
        return result.data
      } else {
        toast.error("Taklif ma'lumotlarini yuklashda xatolik")
        return null
      }
    } catch (error) {
      console.error("Get Offer Network Error:", error)
      toast.error("Server bilan bog'lanishda xatolik")
      return null
    }
  }

  // Confirm offer
  const handleConfirmOffer = async (offerId: string) => {
    try {
      const response = await fetch(getApiUrl(`/api/admin/offer/confirm/${offerId}`), {
        method: "PUT",
        headers: getAuthHeaders()
      })

      if (response.ok) {
        const result = await response.json()
        console.log("Confirm Offer Response:", result) // Debug log
        
        if (result.success) {
          toast.success("Taklif muvaffaqiyatli tasdiqlandi")
          loadOffers(currentPage, itemsPerPage)
        } else {
          toast.error(`Taklifni tasdiqlashda xatolik: ${result.message}`)
        }
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error("Confirm Offer Error Response:", errorData)
        toast.error(`Taklifni tasdiqlashda server xatosi: ${response.status} - ${errorData.message || response.statusText}`)
      }
    } catch (error) {
      console.error("Confirm Offer Network Error:", error)
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Reject offer
  const handleRejectOffer = async (offerId: string) => {
    try {
      const response = await fetch(getApiUrl(`/api/admin/offer/reject/${offerId}`), {
        method: "PUT",
        headers: getAuthHeaders()
      })

      if (response.ok) {
        const result = await response.json()
        console.log("Reject Offer Response:", result) // Debug log
        
        if (result.success) {
          toast.success("Taklif muvaffaqiyatli rad etildi")
          loadOffers(currentPage, itemsPerPage)
        } else {
          toast.error(`Taklifni rad etishda xatolik: ${result.message}`)
        }
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error("Reject Offer Error Response:", errorData)
        toast.error(`Taklifni rad etishda server xatosi: ${response.status} - ${errorData.message || response.statusText}`)
      }
    } catch (error) {
      console.error("Reject Offer Network Error:", error)
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Handle view offer details
  const handleViewOffer = async (offer: Offer) => {
    const offerDetails = await getOfferById(offer.id.toString())
    if (offerDetails) {
      setSelectedOffer(offerDetails)
      setShowOfferDetails(true)
    }
  }

  useEffect(() => {
    loadOffers(currentPage, itemsPerPage)
  }, [currentPage])

  // Filter offers
  const filteredOffers = offers.filter(offer => {
    const matchesSearch = 
      offer.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.shortDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.subCategory.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || offer.offerStatus === statusFilter
    const matchesPopularity = popularityFilter === "all" || offer.offerPopularity === popularityFilter
    
    return matchesSearch && matchesStatus && matchesPopularity
  })

  const getStatusBadge = (status: Offer["offerStatus"]) => {
    switch (status) {
      case "CREATED":
        return <Badge className="bg-yellow-100 text-yellow-800">Yaratilgan</Badge>
      case "APPROVED":
        return <Badge className="bg-green-100 text-green-800">Tasdiqlangan</Badge>
      case "REJECTED":
        return <Badge className="bg-red-100 text-red-800">Rad etilgan</Badge>
      case "BLOCKED":
        return <Badge className="bg-gray-100 text-gray-800">Bloklangan</Badge>
      default:
        return <Badge variant="secondary">Noma'lum</Badge>
    }
  }

  const getPopularityBadge = (popularity: Offer["offerPopularity"]) => {
    switch (popularity) {
      case "NEW":
        return <Badge className="bg-gray-100 text-gray-800">Yangi</Badge>
      case "AVERAGE":
        return <Badge className="bg-blue-100 text-blue-800">O'rta</Badge>
      case "POPULAR":
        return <Badge className="bg-purple-100 text-purple-800">Mashhur</Badge>
      default:
        return <Badge variant="secondary">Noma'lum</Badge>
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

  const getStatusIcon = (status: Offer["offerStatus"]) => {
    switch (status) {
      case "CREATED":
        return <Clock className="w-4 h-4" />
      case "APPROVED":
        return <CheckCircle className="w-4 h-4" />
      case "REJECTED":
        return <XCircle className="w-4 h-4" />
      case "BLOCKED":
        return <Calendar className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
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
            Takliflar
          </h1>
          <p className="text-gray-600 mt-2">Barcha takliflarni boshqaring va tasdiqlang</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => loadOffers(currentPage, itemsPerPage)}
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
                <p className="text-sm font-medium text-gray-600">Jami Takliflar</p>
                <p className="text-2xl font-bold text-gray-900">{offers.length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Gift className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Yaratilgan</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {offers.filter(o => o.offerStatus === "CREATED").length}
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
                <p className="text-sm font-medium text-gray-600">Tasdiqlangan</p>
                <p className="text-2xl font-bold text-green-600">
                  {offers.filter(o => o.offerStatus === "APPROVED").length}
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
                <p className="text-sm font-medium text-gray-600">Rad etilgan</p>
                <p className="text-2xl font-bold text-red-600">
                  {offers.filter(o => o.offerStatus === "REJECTED").length}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <XCircle className="w-6 h-6 text-red-600" />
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
            placeholder="Taklif qidirish..."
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
            <SelectItem value="CREATED">Yaratilgan</SelectItem>
            <SelectItem value="APPROVED">Tasdiqlangan</SelectItem>
            <SelectItem value="REJECTED">Rad etilgan</SelectItem>
            <SelectItem value="BLOCKED">Bloklangan</SelectItem>
          </SelectContent>
        </Select>

        <Select value={popularityFilter} onValueChange={setPopularityFilter}>
          <SelectTrigger className="w-full md:w-48 shadow-lg backdrop-blur-sm">
            <SelectValue placeholder="Ommaboplik" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha</SelectItem>
            <SelectItem value="NEW">Yangi</SelectItem>
            <SelectItem value="AVERAGE">O'rta</SelectItem>
            <SelectItem value="POPULAR">Mashhur</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Offers List */}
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
              {filteredOffers.map((offer, index) => (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="shadow-lg backdrop-blur-sm hover:shadow-xl transition-all duration-300 group">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-semibold group-hover:text-blue-600 transition-colors line-clamp-2">
                          {offer.title}
                        </CardTitle>
                        <div className="flex flex-col items-end gap-2">
                          {getStatusBadge(offer.offerStatus)}
                          {getPopularityBadge(offer.offerPopularity)}
                        </div>
                      </div>
                      <CardDescription className="text-sm text-gray-600 line-clamp-2">
                        {offer.shortDescription}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {offer.imageUrl && offer.imageUrl.length > 0 && (
                        <div className="relative h-32 bg-gray-100 rounded-lg overflow-hidden">
                          {offer.imageUrl.length === 1 ? (
                            <img
                              src={offer.imageUrl[0].url}
                              alt={offer.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement
                                target.style.display = 'none'
                                target.parentElement!.innerHTML = '<div class="flex items-center justify-center h-full text-gray-400"><ImageIcon className="w-8 h-8" /></div>'
                              }}
                            />
                          ) : (
                            <Carousel className="w-full h-full">
                              <CarouselContent>
                                {offer.imageUrl.map((image, index) => (
                                  <CarouselItem key={image.id}>
                                    <div className="w-full h-32">
                                      <img
                                        src={image.url}
                                        alt={`${offer.title} - ${index + 1}`}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                          const target = e.target as HTMLImageElement
                                          target.style.display = 'none'
                                          target.parentElement!.innerHTML = '<div class="flex items-center justify-center h-full text-gray-400"><ImageIcon className="w-8 h-8" /></div>'
                                        }}
                                      />
                                    </div>
                                  </CarouselItem>
                                ))}
                              </CarouselContent>
                              <CarouselPrevious className="left-2 h-8 w-8" />
                              <CarouselNext className="right-2 h-8 w-8" />
                            </Carousel>
                          )}
                          {offer.imageUrl.length > 1 && (
                            <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                              {offer.imageUrl.length} rasm
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            Narx:
                          </span>
                          <span className="font-semibold text-green-600">
                            {formatPrice(offer.price)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <span>Sotuvchi: {offer.phoneNumber}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Yaratilgan: {formatDate(offer.createdDate)}</span>
                        </div>
                      </div>
                      
                      <Separator />
                      
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleViewOffer(offer)}
                          variant="outline"
                          size="sm"
                          className="flex-1"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Ko'rish
                        </Button>
                        {offer.offerStatus === "CREATED" && (
                          <>
                            <Button
                              onClick={() => handleConfirmOffer(offer.id.toString())}
                              variant="outline"
                              size="sm"
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                            <Button
                              onClick={() => handleRejectOffer(offer.id.toString())}
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </>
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

      {/* Offer Details Dialog */}
      <Dialog open={showOfferDetails} onOpenChange={setShowOfferDetails}>
        <DialogContent className="sm:max-w-2xl shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle>Taklif Ma'lumotlari</DialogTitle>
            <DialogDescription>
              Taklif haqida batafsil ma'lumot
            </DialogDescription>
          </DialogHeader>
          {selectedOffer && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                {selectedOffer.imageUrl && selectedOffer.imageUrl.length > 0 && (
                  <div className="relative h-48 w-48 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {selectedOffer.imageUrl.length === 1 ? (
                      <img
                        src={selectedOffer.imageUrl[0].url}
                        alt={selectedOffer.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.style.display = 'none'
                          target.parentElement!.innerHTML = '<div class="flex items-center justify-center h-full text-gray-400"><ImageIcon className="w-12 h-12" /></div>'
                        }}
                      />
                    ) : (
                      <Carousel className="w-full h-full">
                        <CarouselContent>
                          {selectedOffer.imageUrl.map((image, index) => (
                            <CarouselItem key={image.id}>
                              <div className="w-full h-48">
                                <img
                                  src={image.url}
                                  alt={`${selectedOffer.title} - ${index + 1}`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement
                                    target.style.display = 'none'
                                    target.parentElement!.innerHTML = '<div class="flex items-center justify-center h-full text-gray-400"><ImageIcon className="w-12 h-12" /></div>'
                                  }}
                                />
                              </div>
                            </CarouselItem>
                          ))}
                        </CarouselContent>
                        <CarouselPrevious className="left-2 h-8 w-8" />
                        <CarouselNext className="right-2 h-8 w-8" />
                      </Carousel>
                    )}
                    {selectedOffer.imageUrl.length > 1 && (
                      <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                        {selectedOffer.imageUrl.length} rasm
                      </div>
                    )}
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">{selectedOffer.title}</h3>
                  <p className="text-gray-600 mb-3">{selectedOffer.largeDescription}</p>
                  <div className="flex gap-2 mb-3">
                    {getStatusBadge(selectedOffer.offerStatus)}
                    {getPopularityBadge(selectedOffer.offerPopularity)}
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {formatPrice(selectedOffer.price)}
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Kategoriya Ma'lumotlari</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Kategoriya:</span>
                      <span className="font-medium">{selectedOffer.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sub-kategoriya:</span>
                      <span className="font-medium">{selectedOffer.subCategory}</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Sotuvchi Ma'lumotlari</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ism:</span>
                      <span className="font-medium">{selectedOffer.phoneNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Manzil:</span>
                      <span className="font-medium">{selectedOffer.city}, {selectedOffer.county}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900">Vaqt Ma'lumotlari</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Yaratilgan:</span>
                    <span className="font-medium">{formatDate(selectedOffer.createdDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Yangilangan:</span>
                    <span className="font-medium">{formatDate(selectedOffer.createdDate)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOfferDetails(false)}>
              Yopish
            </Button>
            {selectedOffer && selectedOffer.offerStatus === "CREATED" && (
              <>
                <Button
                  onClick={() => {
                    handleConfirmOffer(selectedOffer.id.toString())
                    setShowOfferDetails(false)
                  }}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Tasdiqlash
                </Button>
                <Button
                  onClick={() => {
                    handleRejectOffer(selectedOffer.id.toString())
                    setShowOfferDetails(false)
                  }}
                  variant="destructive"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Rad etish
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
