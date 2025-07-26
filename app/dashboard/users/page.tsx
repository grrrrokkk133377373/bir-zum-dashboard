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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { 
  Users, 
  UserPlus, 
  UserMinus, 
  UserCheck, 
  UserX, 
  Search,
  Filter,
  Mail,
  Phone,
  Calendar,
  Shield,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  Download,
  Upload
} from "lucide-react"
import { getApiUrl, getAuthHeaders } from "@/lib/config"

interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  role: "ADMIN" | "BUYER" | "SELLER"
  status: "ACTIVE" | "INACTIVE" | "BLOCKED"
  isVerified: boolean
  createdAt: string
  updatedAt: string
  lastLoginAt?: string
  profileImage?: string
}

interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [itemsPerPage] = useState(10)
  
  // Dialog states
  const [showUserDetails, setShowUserDetails] = useState(false)
  const [showEditUser, setShowEditUser] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  
  // Form states
  const [userForm, setUserForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    role: "BUYER" as User["role"],
    status: "ACTIVE" as User["status"]
  })

  // Load users
  const loadUsers = async () => {
    try {
      setLoading(true)
      const response = await fetch(getApiUrl("/api/admin/users/all"), {
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        const result: ApiResponse<User[]> = await response.json()
        setUsers(result.data)
        setTotalPages(Math.ceil(result.data.length / itemsPerPage))
      } else {
        toast.error("Foydalanuvchilarni yuklashda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    } finally {
      setLoading(false)
    }
  }

  // Get user by ID
  const getUserById = async (userId: string) => {
    try {
      const response = await fetch(getApiUrl(`/api/admin/users/${userId}`), {
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        const result: ApiResponse<User> = await response.json()
        return result.data
      } else {
        toast.error("Foydalanuvchi ma'lumotlarini yuklashda xatolik")
        return null
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
      return null
    }
  }

  // Update user
  const handleUpdateUser = async () => {
    if (!selectedUser) return
    
    try {
      const response = await fetch(getApiUrl(`/api/admin/users/update/${selectedUser.id}`), {
        method: "PUT",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify(userForm)
      })

      if (response.ok) {
        toast.success("Foydalanuvchi muvaffaqiyatli yangilandi")
        setShowEditUser(false)
        setSelectedUser(null)
        setUserForm({
          firstName: "",
          lastName: "",
          email: "",
          phoneNumber: "",
          role: "BUYER",
          status: "ACTIVE"
        })
        loadUsers()
      } else {
        toast.error("Foydalanuvchi yangilashda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Delete user
  const handleDeleteUser = async () => {
    if (!selectedUser) return
    
    try {
      const response = await fetch(getApiUrl(`/api/admin/users/delete/${selectedUser.id}`), {
        method: "DELETE",
        headers: getAuthHeaders()
      })

      if (response.ok) {
        toast.success("Foydalanuvchi muvaffaqiyatli o'chirildi")
        setShowDeleteDialog(false)
        setSelectedUser(null)
        loadUsers()
      } else {
        toast.error("Foydalanuvchi o'chirishda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Block/Unblock user
  const handleToggleUserStatus = async (user: User) => {
    try {
      const newStatus = user.status === "ACTIVE" ? "BLOCKED" : "ACTIVE"
      const response = await fetch(getApiUrl(`/api/admin/users/${user.id}/status`), {
        method: "PUT",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus })
      })

      if (response.ok) {
        toast.success(`Foydalanuvchi ${newStatus === "ACTIVE" ? "blokdan chiqarildi" : "bloklandi"}`)
        loadUsers()
      } else {
        toast.error("Foydalanuvchi holatini o'zgartirishda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Handle user selection
  const handleUserSelect = (user: User) => {
    setSelectedUser(user)
    setUserForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      status: user.status
    })
  }

  // Handle view user details
  const handleViewUser = async (user: User) => {
    const userDetails = await getUserById(user.id)
    if (userDetails) {
      setSelectedUser(userDetails)
      setShowUserDetails(true)
    }
  }

  // Handle edit user
  const handleEditUser = (user: User) => {
    handleUserSelect(user)
    setShowEditUser(true)
  }

  // Handle delete confirmation
  const handleDeleteClick = (user: User) => {
    setSelectedUser(user)
    setShowDeleteDialog(true)
  }

  useEffect(() => {
    loadUsers()
  }, [])

  // Filter and paginate users
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phoneNumber.includes(searchTerm)
    
    const matchesRole = roleFilter === "all" || user.role === roleFilter
    const matchesStatus = statusFilter === "all" || user.status === statusFilter
    
    return matchesSearch && matchesRole && matchesStatus
  })

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const getStatusBadge = (status: User["status"]) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-green-100 text-green-800">Faol</Badge>
      case "INACTIVE":
        return <Badge className="bg-gray-100 text-gray-800">Nofaol</Badge>
      case "BLOCKED":
        return <Badge className="bg-red-100 text-red-800">Bloklangan</Badge>
      default:
        return <Badge variant="secondary">Noma'lum</Badge>
    }
  }

  const getRoleBadge = (role: User["role"]) => {
    switch (role) {
      case "ADMIN":
        return <Badge className="bg-purple-100 text-purple-800">Admin</Badge>
      case "BUYER":
        return <Badge className="bg-blue-100 text-blue-800">Xaridor</Badge>
      case "SELLER":
        return <Badge className="bg-orange-100 text-orange-800">Sotuvchi</Badge>
      default:
        return <Badge variant="secondary">Noma'lum</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('uz-UZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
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
            Foydalanuvchilar
          </h1>
          <p className="text-gray-600 mt-2">Tizim foydalanuvchilarini boshqaring</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="shadow-lg backdrop-blur-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Eksport
          </Button>
          <Button
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg backdrop-blur-sm"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Yangi Foydalanuvchi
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
                <p className="text-sm font-medium text-gray-600">Jami Foydalanuvchilar</p>
                <p className="text-2xl font-bold text-gray-900">{users.length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Faol Foydalanuvchilar</p>
                <p className="text-2xl font-bold text-green-600">
                  {users.filter(u => u.status === "ACTIVE").length}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <UserCheck className="w-6 h-6 text-green-600" />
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
                  {users.filter(u => u.status === "BLOCKED").length}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <UserX className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tasdiqlangan</p>
                <p className="text-2xl font-bold text-purple-600">
                  {users.filter(u => u.isVerified).length}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Shield className="w-6 h-6 text-purple-600" />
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
            placeholder="Foydalanuvchi qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 shadow-lg backdrop-blur-sm"
          />
        </div>
        
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full md:w-48 shadow-lg backdrop-blur-sm">
            <SelectValue placeholder="Rol bo'yicha" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha rollar</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="BUYER">Xaridor</SelectItem>
            <SelectItem value="SELLER">Sotuvchi</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-48 shadow-lg backdrop-blur-sm">
            <SelectValue placeholder="Holat bo'yicha" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha holatlar</SelectItem>
            <SelectItem value="ACTIVE">Faol</SelectItem>
            <SelectItem value="INACTIVE">Nofaol</SelectItem>
            <SelectItem value="BLOCKED">Bloklangan</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Users List */}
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
              {paginatedUsers.map((user, index) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="shadow-lg backdrop-blur-sm hover:shadow-xl transition-all duration-300 group">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={user.profileImage} alt={`${user.firstName} ${user.lastName}`} />
                            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                              {getInitials(user.firstName, user.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <CardTitle className="text-lg font-semibold group-hover:text-blue-600 transition-colors">
                              {user.firstName} {user.lastName}
                            </CardTitle>
                            <CardDescription className="text-sm text-gray-600">
                              {user.email}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          {getStatusBadge(user.status)}
                          {getRoleBadge(user.role)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          <span>{user.phoneNumber}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Ro'yxatdan o'tgan: {formatDate(user.createdAt)}</span>
                        </div>
                        {user.lastLoginAt && (
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>Oxirgi kirish: {formatDate(user.lastLoginAt)}</span>
                          </div>
                        )}
                      </div>
                      <Separator />
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleViewUser(user)}
                          variant="outline"
                          size="sm"
                          className="flex-1"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Ko'rish
                        </Button>
                        <Button
                          onClick={() => handleEditUser(user)}
                          variant="outline"
                          size="sm"
                          className="flex-1"
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Tahrirlash
                        </Button>
                        <Button
                          onClick={() => handleToggleUserStatus(user)}
                          variant="outline"
                          size="sm"
                          className={user.status === "ACTIVE" ? "text-red-600 hover:text-red-700 hover:bg-red-50" : "text-green-600 hover:text-green-700 hover:bg-green-50"}
                        >
                          {user.status === "ACTIVE" ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </Button>
                        <Button
                          onClick={() => handleDeleteClick(user)}
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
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

      {/* User Details Dialog */}
      <Dialog open={showUserDetails} onOpenChange={setShowUserDetails}>
        <DialogContent className="sm:max-w-md shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle>Foydalanuvchi Ma'lumotlari</DialogTitle>
            <DialogDescription>
              Foydalanuvchi haqida batafsil ma'lumot
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedUser.profileImage} alt={`${selectedUser.firstName} ${selectedUser.lastName}`} />
                  <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-lg">
                    {getInitials(selectedUser.firstName, selectedUser.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold">{selectedUser.firstName} {selectedUser.lastName}</h3>
                  <p className="text-gray-600">{selectedUser.email}</p>
                  <div className="flex gap-2 mt-2">
                    {getStatusBadge(selectedUser.status)}
                    {getRoleBadge(selectedUser.role)}
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <span>{selectedUser.phoneNumber}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span>Ro'yxatdan o'tgan: {formatDate(selectedUser.createdAt)}</span>
                </div>
                {selectedUser.lastLoginAt && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span>Oxirgi kirish: {formatDate(selectedUser.lastLoginAt)}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-500" />
                  <span>Tasdiqlangan: {selectedUser.isVerified ? "Ha" : "Yo'q"}</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUserDetails(false)}>
              Yopish
            </Button>
            {selectedUser && (
              <Button onClick={() => {
                setShowUserDetails(false)
                handleEditUser(selectedUser)
              }}>
                <Edit className="w-4 h-4 mr-2" />
                Tahrirlash
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={showEditUser} onOpenChange={setShowEditUser}>
        <DialogContent className="sm:max-w-md shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle>Foydalanuvchini Tahrirlash</DialogTitle>
            <DialogDescription>
              Foydalanuvchi ma'lumotlarini o'zgartiring
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="first-name">Ism</Label>
                <Input
                  id="first-name"
                  value={userForm.firstName}
                  onChange={(e) => setUserForm(prev => ({ ...prev, firstName: e.target.value }))}
                  className="shadow-sm backdrop-blur-sm"
                />
              </div>
              <div>
                <Label htmlFor="last-name">Familiya</Label>
                <Input
                  id="last-name"
                  value={userForm.lastName}
                  onChange={(e) => setUserForm(prev => ({ ...prev, lastName: e.target.value }))}
                  className="shadow-sm backdrop-blur-sm"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={userForm.email}
                onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
            <div>
              <Label htmlFor="phone">Telefon raqam</Label>
              <Input
                id="phone"
                value={userForm.phoneNumber}
                onChange={(e) => setUserForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="role">Rol</Label>
                <Select value={userForm.role} onValueChange={(value: User["role"]) => setUserForm(prev => ({ ...prev, role: value }))}>
                  <SelectTrigger className="shadow-sm backdrop-blur-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    <SelectItem value="BUYER">Xaridor</SelectItem>
                    <SelectItem value="SELLER">Sotuvchi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Holat</Label>
                <Select value={userForm.status} onValueChange={(value: User["status"]) => setUserForm(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger className="shadow-sm backdrop-blur-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Faol</SelectItem>
                    <SelectItem value="INACTIVE">Nofaol</SelectItem>
                    <SelectItem value="BLOCKED">Bloklangan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditUser(false)}>
              Bekor qilish
            </Button>
            <Button onClick={handleUpdateUser} disabled={!userForm.firstName || !userForm.lastName || !userForm.email}>
              <Edit className="w-4 h-4 mr-2" />
              Yangilash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-md shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle>O'chirishni tasdiqlang</DialogTitle>
            <DialogDescription>
              {selectedUser && (
                <span>
                  <strong>"{selectedUser.firstName} {selectedUser.lastName}"</strong> ni o'chirishni xohlaysizmi? 
                  Bu amalni qaytarib bo'lmaydi.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Bekor qilish
            </Button>
            <Button onClick={handleDeleteUser} variant="destructive">
              <Trash2 className="w-4 h-4 mr-2" />
              O'chirish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
} 