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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { 
  Plus, 
  Edit, 
  Trash2, 
  Image as ImageIcon, 
  FolderOpen, 
  FolderTree,
  Search,
  Filter,
  Upload,
  Save,
  X
} from "lucide-react"
import { getApiUrl, getAuthHeaders } from "@/lib/config"

interface Category {
  id: string
  name: string
  description?: string
  imageUrl?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  subCategories?: SubCategory[]
}

interface SubCategory {
  id: string
  name: string
  description?: string
  categoryId: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [subCategories, setSubCategories] = useState<SubCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("categories")
  
  // Dialog states
  const [showCreateCategory, setShowCreateCategory] = useState(false)
  const [showCreateSubCategory, setShowCreateSubCategory] = useState(false)
  const [showEditCategory, setShowEditCategory] = useState(false)
  const [showEditSubCategory, setShowEditSubCategory] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  
  // Form states
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
    image: null as File | null
  })
  
  const [subCategoryForm, setSubCategoryForm] = useState({
    name: "",
    description: "",
    categoryId: ""
  })
  
  const [editingItem, setEditingItem] = useState<Category | SubCategory | null>(null)
  const [deleteItem, setDeleteItem] = useState<Category | SubCategory | null>(null)

  // Load categories
  const loadCategories = async () => {
    try {
      setLoading(true)
      const response = await fetch(getApiUrl("/api/admin/category/all"), {
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        const result: ApiResponse<Category[]> = await response.json()
        setCategories(result.data)
      } else {
        toast.error("Kategoriyalarni yuklashda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    } finally {
      setLoading(false)
    }
  }

  // Load sub-categories
  const loadSubCategories = async () => {
    try {
      const response = await fetch(getApiUrl("/api/admin/category/subCategory/all"), {
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        const result: ApiResponse<SubCategory[]> = await response.json()
        setSubCategories(result.data)
      }
    } catch (error) {
      console.error("Sub-categories yuklashda xatolik:", error)
    }
  }

  // Create category
  const handleCreateCategory = async () => {
    try {
      const formData = new FormData()
      formData.append("name", categoryForm.name)
      formData.append("description", categoryForm.description)
      if (categoryForm.image) {
        formData.append("image", categoryForm.image)
      }

      const response = await fetch(getApiUrl("/api/admin/category/create"), {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          // Remove Content-Type to let browser set it for FormData
        },
        body: formData
      })

      if (response.ok) {
        toast.success("Kategoriya muvaffaqiyatli yaratildi")
        setShowCreateCategory(false)
        setCategoryForm({ name: "", description: "", image: null })
        loadCategories()
      } else {
        toast.error("Kategoriya yaratishda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Create sub-category
  const handleCreateSubCategory = async () => {
    try {
      const response = await fetch(getApiUrl("/api/admin/category/subCategory/create"), {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify(subCategoryForm)
      })

      if (response.ok) {
        toast.success("Sub-kategoriya muvaffaqiyatli yaratildi")
        setShowCreateSubCategory(false)
        setSubCategoryForm({ name: "", description: "", categoryId: "" })
        loadSubCategories()
      } else {
        toast.error("Sub-kategoriya yaratishda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Update category
  const handleUpdateCategory = async () => {
    if (!editingItem || !('id' in editingItem)) return
    
    try {
      const formData = new FormData()
      formData.append("name", categoryForm.name)
      formData.append("description", categoryForm.description)
      if (categoryForm.image) {
        formData.append("image", categoryForm.image)
      }

      const response = await fetch(getApiUrl(`/api/admin/category/update/${editingItem.id}`), {
        method: "PUT",
        headers: {
          ...getAuthHeaders(),
        },
        body: formData
      })

      if (response.ok) {
        toast.success("Kategoriya muvaffaqiyatli yangilandi")
        setShowEditCategory(false)
        setEditingItem(null)
        setCategoryForm({ name: "", description: "", image: null })
        loadCategories()
      } else {
        toast.error("Kategoriya yangilashda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Update sub-category
  const handleUpdateSubCategory = async () => {
    if (!editingItem || !('id' in editingItem)) return
    
    try {
      const response = await fetch(getApiUrl(`/api/admin/category/subCategory/update/${editingItem.id}`), {
        method: "PUT",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify(subCategoryForm)
      })

      if (response.ok) {
        toast.success("Sub-kategoriya muvaffaqiyatli yangilandi")
        setShowEditSubCategory(false)
        setEditingItem(null)
        setSubCategoryForm({ name: "", description: "", categoryId: "" })
        loadSubCategories()
      } else {
        toast.error("Sub-kategoriya yangilashda xatolik yuz berdi")
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Delete item
  const handleDelete = async () => {
    if (!deleteItem) return
    
    try {
      const isSubCategory = 'categoryId' in deleteItem
      const endpoint = isSubCategory 
        ? `/api/admin/category/subCategory/delete/${deleteItem.id}`
        : `/api/admin/category/delete/${deleteItem.id}`

      const response = await fetch(getApiUrl(endpoint), {
        method: "DELETE",
        headers: getAuthHeaders()
      })

      if (response.ok) {
        toast.success(`${isSubCategory ? 'Sub-kategoriya' : 'Kategoriya'} muvaffaqiyatli o'chirildi`)
        setShowDeleteDialog(false)
        setDeleteItem(null)
        if (isSubCategory) {
          loadSubCategories()
        } else {
          loadCategories()
        }
      } else {
        toast.error(`${isSubCategory ? 'Sub-kategoriya' : 'Kategoriya'} o'chirishda xatolik yuz berdi`)
      }
    } catch (error) {
      toast.error("Server bilan bog'lanishda xatolik")
    }
  }

  // Handle edit
  const handleEdit = (item: Category | SubCategory) => {
    setEditingItem(item)
    if ('categoryId' in item) {
      // Sub-category
      setSubCategoryForm({
        name: item.name,
        description: item.description || "",
        categoryId: item.categoryId
      })
      setShowEditSubCategory(true)
    } else {
      // Category
      setCategoryForm({
        name: item.name,
        description: item.description || "",
        image: null
      })
      setShowEditCategory(true)
    }
  }

  // Handle delete confirmation
  const handleDeleteClick = (item: Category | SubCategory) => {
    setDeleteItem(item)
    setShowDeleteDialog(true)
  }

  // Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setCategoryForm(prev => ({ ...prev, image: file }))
    }
  }

  useEffect(() => {
    loadCategories()
    loadSubCategories()
  }, [])

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cat.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredSubCategories = subCategories.filter(sub =>
    sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
            Kategoriyalar
          </h1>
          <p className="text-gray-600 mt-2">Kategoriya va sub-kategoriyalarni boshqaring</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setShowCreateCategory(true)}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg backdrop-blur-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Yangi Kategoriya
          </Button>
          <Button
            onClick={() => setShowCreateSubCategory(true)}
            variant="outline"
            className="shadow-lg backdrop-blur-sm"
          >
            <FolderTree className="w-4 h-4 mr-2" />
            Yangi Sub-kategoriya
          </Button>
        </div>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center gap-4"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Kategoriya qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 shadow-lg backdrop-blur-sm"
          />
        </div>
      </motion.div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 shadow-lg backdrop-blur-sm">
          <TabsTrigger value="categories" className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4" />
            Kategoriyalar ({categories.length})
          </TabsTrigger>
          <TabsTrigger value="subcategories" className="flex items-center gap-2">
            <FolderTree className="w-4 h-4" />
            Sub-kategoriyalar ({subCategories.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredCategories.map((category, index) => (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="shadow-lg backdrop-blur-sm hover:shadow-xl transition-all duration-300 group">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold group-hover:text-blue-600 transition-colors">
                            {category.name}
                          </CardTitle>
                          <Badge variant={category.isActive ? "default" : "secondary"}>
                            {category.isActive ? "Faol" : "Nofaol"}
                          </Badge>
                        </div>
                        {category.description && (
                          <CardDescription className="text-sm text-gray-600">
                            {category.description}
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {category.imageUrl && (
                          <div className="relative h-32 bg-gray-100 rounded-lg overflow-hidden">
                            <img
                              src={category.imageUrl}
                              alt={category.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>Yaratilgan: {new Date(category.createdAt).toLocaleDateString()}</span>
                        </div>
                        <Separator />
                        <div className="flex items-center gap-2">
                          <Button
                            onClick={() => handleEdit(category)}
                            variant="outline"
                            size="sm"
                            className="flex-1"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Tahrirlash
                          </Button>
                          <Button
                            onClick={() => handleDeleteClick(category)}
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
        </TabsContent>

        <TabsContent value="subcategories" className="space-y-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredSubCategories.map((subCategory, index) => (
                  <motion.div
                    key={subCategory.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="shadow-lg backdrop-blur-sm hover:shadow-xl transition-all duration-300 group">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold group-hover:text-purple-600 transition-colors">
                            {subCategory.name}
                          </CardTitle>
                          <Badge variant={subCategory.isActive ? "default" : "secondary"}>
                            {subCategory.isActive ? "Faol" : "Nofaol"}
                          </Badge>
                        </div>
                        {subCategory.description && (
                          <CardDescription className="text-sm text-gray-600">
                            {subCategory.description}
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="text-sm text-gray-500">
                          <p>Kategoriya: {categories.find(c => c.id === subCategory.categoryId)?.name || 'Noma\'lum'}</p>
                          <p>Yaratilgan: {new Date(subCategory.createdAt).toLocaleDateString()}</p>
                        </div>
                        <Separator />
                        <div className="flex items-center gap-2">
                          <Button
                            onClick={() => handleEdit(subCategory)}
                            variant="outline"
                            size="sm"
                            className="flex-1"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Tahrirlash
                          </Button>
                          <Button
                            onClick={() => handleDeleteClick(subCategory)}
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
        </TabsContent>
      </Tabs>

      {/* Create Category Dialog */}
      <Dialog open={showCreateCategory} onOpenChange={setShowCreateCategory}>
        <DialogContent className="sm:max-w-md shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle>Yangi Kategoriya Yaratish</DialogTitle>
            <DialogDescription>
              Yangi kategoriya ma'lumotlarini kiriting
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="category-name">Nomi</Label>
              <Input
                id="category-name"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Kategoriya nomi"
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
            <div>
              <Label htmlFor="category-description">Tavsif</Label>
              <Input
                id="category-description"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Kategoriya tavsifi"
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
            <div>
              <Label htmlFor="category-image">Rasm</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="category-image"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="shadow-sm backdrop-blur-sm"
                />
                {categoryForm.image && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCategoryForm(prev => ({ ...prev, image: null }))}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateCategory(false)}>
              Bekor qilish
            </Button>
            <Button onClick={handleCreateCategory} disabled={!categoryForm.name}>
              <Save className="w-4 h-4 mr-2" />
              Saqlash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Sub-Category Dialog */}
      <Dialog open={showCreateSubCategory} onOpenChange={setShowCreateSubCategory}>
        <DialogContent className="sm:max-w-md shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle>Yangi Sub-kategoriya Yaratish</DialogTitle>
            <DialogDescription>
              Yangi sub-kategoriya ma'lumotlarini kiriting
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="subcategory-name">Nomi</Label>
              <Input
                id="subcategory-name"
                value={subCategoryForm.name}
                onChange={(e) => setSubCategoryForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Sub-kategoriya nomi"
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
            <div>
              <Label htmlFor="subcategory-description">Tavsif</Label>
              <Input
                id="subcategory-description"
                value={subCategoryForm.description}
                onChange={(e) => setSubCategoryForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Sub-kategoriya tavsifi"
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
            <div>
              <Label htmlFor="subcategory-category">Kategoriya</Label>
              <Select
                value={subCategoryForm.categoryId}
                onValueChange={(value) => setSubCategoryForm(prev => ({ ...prev, categoryId: value }))}
              >
                <SelectTrigger className="shadow-sm backdrop-blur-sm">
                  <SelectValue placeholder="Kategoriya tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateSubCategory(false)}>
              Bekor qilish
            </Button>
            <Button onClick={handleCreateSubCategory} disabled={!subCategoryForm.name || !subCategoryForm.categoryId}>
              <Save className="w-4 h-4 mr-2" />
              Saqlash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Category Dialog */}
      <Dialog open={showEditCategory} onOpenChange={setShowEditCategory}>
        <DialogContent className="sm:max-w-md shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle>Kategoriyani Tahrirlash</DialogTitle>
            <DialogDescription>
              Kategoriya ma'lumotlarini o'zgartiring
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-category-name">Nomi</Label>
              <Input
                id="edit-category-name"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Kategoriya nomi"
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
            <div>
              <Label htmlFor="edit-category-description">Tavsif</Label>
              <Input
                id="edit-category-description"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Kategoriya tavsifi"
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
            <div>
              <Label htmlFor="edit-category-image">Yangi Rasm</Label>
              <Input
                id="edit-category-image"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditCategory(false)}>
              Bekor qilish
            </Button>
            <Button onClick={handleUpdateCategory} disabled={!categoryForm.name}>
              <Save className="w-4 h-4 mr-2" />
              Yangilash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Sub-Category Dialog */}
      <Dialog open={showEditSubCategory} onOpenChange={setShowEditSubCategory}>
        <DialogContent className="sm:max-w-md shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle>Sub-kategoriyani Tahrirlash</DialogTitle>
            <DialogDescription>
              Sub-kategoriya ma'lumotlarini o'zgartiring
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-subcategory-name">Nomi</Label>
              <Input
                id="edit-subcategory-name"
                value={subCategoryForm.name}
                onChange={(e) => setSubCategoryForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Sub-kategoriya nomi"
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
            <div>
              <Label htmlFor="edit-subcategory-description">Tavsif</Label>
              <Input
                id="edit-subcategory-description"
                value={subCategoryForm.description}
                onChange={(e) => setSubCategoryForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Sub-kategoriya tavsifi"
                className="shadow-sm backdrop-blur-sm"
              />
            </div>
            <div>
              <Label htmlFor="edit-subcategory-category">Kategoriya</Label>
              <Select
                value={subCategoryForm.categoryId}
                onValueChange={(value) => setSubCategoryForm(prev => ({ ...prev, categoryId: value }))}
              >
                <SelectTrigger className="shadow-sm backdrop-blur-sm">
                  <SelectValue placeholder="Kategoriya tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditSubCategory(false)}>
              Bekor qilish
            </Button>
            <Button onClick={handleUpdateSubCategory} disabled={!subCategoryForm.name || !subCategoryForm.categoryId}>
              <Save className="w-4 h-4 mr-2" />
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
              {deleteItem && (
                <span>
                  <strong>"{deleteItem.name}"</strong> ni o'chirishni xohlaysizmi? 
                  Bu amalni qaytarib bo'lmaydi.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Bekor qilish
            </Button>
            <Button onClick={handleDelete} variant="destructive">
              <Trash2 className="w-4 h-4 mr-2" />
              O'chirish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
} 