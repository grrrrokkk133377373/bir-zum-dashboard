"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
  Settings, 
  User, 
  Shield, 
  Bell, 
  Palette, 
  Globe, 
  Database, 
  Key,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Download,
  Upload,
  Trash2,
  Plus,
  Edit,
  Check,
  X,
  AlertTriangle,
  Info,
  Lock,
  Unlock,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Zap,
  Moon,
  Sun,
  Monitor
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile")
  const [showPassword, setShowPassword] = useState(false)
  const [theme, setTheme] = useState("light")
  const [language, setLanguage] = useState("uz")
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    offers: true,
    deals: true,
    security: true
  })

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotifications(prev => ({
      ...prev,
      [key]: value
    }))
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
          <div className="p-3 bg-gradient-to-r from-gray-500 to-gray-700 rounded-xl shadow-lg">
            <Settings className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-600 to-gray-800 bg-clip-text text-transparent">
              Tizim sozlamalari
            </h1>
            <p className="text-muted-foreground">Barcha sozlamalar va konfiguratsiyalar</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="shadow-lg backdrop-blur-sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Qayta yuklash
          </Button>
          <Button className="shadow-lg backdrop-blur-sm bg-gradient-to-r from-gray-600 to-gray-800 hover:from-gray-700 hover:to-gray-900">
            <Save className="w-4 h-4 mr-2" />
            Saqlash
          </Button>
        </div>
      </motion.div>

      {/* Settings Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 shadow-lg backdrop-blur-sm">
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Profil
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Xavfsizlik
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Bildirishnomalar
            </TabsTrigger>
            <TabsTrigger value="appearance" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Ko'rinish
            </TabsTrigger>
            <TabsTrigger value="system" className="flex items-center gap-2">
              <Database className="w-4 h-4" />
              Tizim
            </TabsTrigger>
          </TabsList>

          {/* Profile Settings */}
          <TabsContent value="profile" className="space-y-6">
            <Card className="shadow-xl backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Profil ma'lumotlari
                </CardTitle>
                <CardDescription>Shaxsiy ma'lumotlaringizni yangilang</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Ism</Label>
                    <Input id="firstName" placeholder="Ismingiz" className="shadow-md backdrop-blur-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Familiya</Label>
                    <Input id="lastName" placeholder="Familiyangiz" className="shadow-md backdrop-blur-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="email@example.com" className="shadow-md backdrop-blur-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefon</Label>
                    <Input id="phone" placeholder="+998 90 123 45 67" className="shadow-md backdrop-blur-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">Shahar</Label>
                    <Input id="city" placeholder="Toshkent" className="shadow-md backdrop-blur-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Rol</Label>
                    <Select value="admin">
                      <SelectTrigger className="shadow-md backdrop-blur-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="moderator">Moderator</SelectItem>
                        <SelectItem value="user">Foydalanuvchi</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Settings */}
          <TabsContent value="security" className="space-y-6">
            <Card className="shadow-xl backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Xavfsizlik sozlamalari
                </CardTitle>
                <CardDescription>Parol va xavfsizlik sozlamalari</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Joriy parol</Label>
                    <div className="relative">
                      <Input 
                        id="currentPassword" 
                        type={showPassword ? "text" : "password"} 
                        placeholder="Joriy parolingiz"
                        className="shadow-md backdrop-blur-sm pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">Yangi parol</Label>
                    <Input 
                      id="newPassword" 
                      type="password" 
                      placeholder="Yangi parol"
                      className="shadow-md backdrop-blur-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Parolni tasdiqlang</Label>
                    <Input 
                      id="confirmPassword" 
                      type="password" 
                      placeholder="Parolni qayta kiriting"
                      className="shadow-md backdrop-blur-sm"
                    />
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Ikki bosqichli autentifikatsiya</Label>
                      <p className="text-sm text-muted-foreground">
                        Hisobingizni qo'shimcha himoya qilish
                      </p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Seanslarni boshqarish</Label>
                      <p className="text-sm text-muted-foreground">
                        Barcha faol seanslarni ko'rish
                      </p>
                    </div>
                    <Button variant="outline" size="sm" className="shadow-md backdrop-blur-sm">
                      <Key className="w-4 h-4 mr-2" />
                      Ko'rish
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Settings */}
          <TabsContent value="notifications" className="space-y-6">
            <Card className="shadow-xl backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Bildirishnoma sozlamalari
                </CardTitle>
                <CardDescription>Qanday bildirishnomalarni olishni tanlang</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Email bildirishnomalari</Label>
                      <p className="text-sm text-muted-foreground">
                        Muhim xabarlar email orqali
                      </p>
                    </div>
                    <Switch 
                      checked={notifications.email}
                      onCheckedChange={(checked) => handleNotificationChange('email', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Push bildirishnomalari</Label>
                      <p className="text-sm text-muted-foreground">
                        Brauzer orqali bildirishnomalar
                      </p>
                    </div>
                    <Switch 
                      checked={notifications.push}
                      onCheckedChange={(checked) => handleNotificationChange('push', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>SMS bildirishnomalari</Label>
                      <p className="text-sm text-muted-foreground">
                        Telefon raqam orqali xabarlar
                      </p>
                    </div>
                    <Switch 
                      checked={notifications.sms}
                      onCheckedChange={(checked) => handleNotificationChange('sms', checked)}
                    />
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">Maxsus bildirishnomalar</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Yangi takliflar</Label>
                        <p className="text-sm text-muted-foreground">
                          Yangi takliflar haqida xabar
                        </p>
                      </div>
                      <Switch 
                        checked={notifications.offers}
                        onCheckedChange={(checked) => handleNotificationChange('offers', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Kelishuvlar</Label>
                        <p className="text-sm text-muted-foreground">
                          Kelishuvlar holati haqida
                        </p>
                      </div>
                      <Switch 
                        checked={notifications.deals}
                        onCheckedChange={(checked) => handleNotificationChange('deals', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Xavfsizlik ogohlantirishlari</Label>
                        <p className="text-sm text-muted-foreground">
                          Xavfsizlik bilan bog'liq xabarlar
                        </p>
                      </div>
                      <Switch 
                        checked={notifications.security}
                        onCheckedChange={(checked) => handleNotificationChange('security', checked)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appearance Settings */}
          <TabsContent value="appearance" className="space-y-6">
            <Card className="shadow-xl backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Ko'rinish sozlamalari
                </CardTitle>
                <CardDescription>Interfeys va dizayn sozlamalari</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Tema</Label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: "light", icon: Sun, label: "Yorug'", active: theme === "light" },
                        { value: "dark", icon: Moon, label: "Qorong'i", active: theme === "dark" },
                        { value: "auto", icon: Monitor, label: "Avtomatik", active: theme === "auto" }
                      ].map((option) => (
                        <Button
                          key={option.value}
                          variant={option.active ? "default" : "outline"}
                          className={`h-auto p-4 flex flex-col items-center gap-2 shadow-md backdrop-blur-sm ${
                            option.active ? "bg-gradient-to-r from-blue-500 to-purple-600" : ""
                          }`}
                          onClick={() => setTheme(option.value)}
                        >
                          <option.icon className="w-5 h-5" />
                          <span className="text-sm">{option.label}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="language">Til</Label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="shadow-md backdrop-blur-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="uz">O'zbekcha</SelectItem>
                        <SelectItem value="ru">Русский</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* System Settings */}
          <TabsContent value="system" className="space-y-6">
            <Card className="shadow-xl backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5" />
                  Tizim sozlamalari
                </CardTitle>
                <CardDescription>Tizim va ma'lumotlar boshqaruvi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Ma'lumotlarni yuklab olish</Label>
                      <p className="text-sm text-muted-foreground">
                        Barcha ma'lumotlaringizni yuklab oling
                      </p>
                    </div>
                    <Button variant="outline" className="shadow-md backdrop-blur-sm">
                      <Download className="w-4 h-4 mr-2" />
                      Yuklab olish
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Ma'lumotlarni tiklash</Label>
                      <p className="text-sm text-muted-foreground">
                        Oldingi ma'lumotlarni tiklash
                      </p>
                    </div>
                    <Button variant="outline" className="shadow-md backdrop-blur-sm">
                      <Upload className="w-4 h-4 mr-2" />
                      Tiklash
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Keshni tozalash</Label>
                      <p className="text-sm text-muted-foreground">
                        Barcha kesh ma'lumotlarini o'chirish
                      </p>
                    </div>
                    <Button variant="outline" className="shadow-md backdrop-blur-sm">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Tozalash
                    </Button>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-red-600">Hisobni o'chirish</Label>
                      <p className="text-sm text-muted-foreground">
                        Hisobingizni butunlay o'chirish
                      </p>
                    </div>
                    <Button variant="destructive" className="shadow-md backdrop-blur-sm">
                      <Trash2 className="w-4 h-4 mr-2" />
                      O'chirish
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  )
} 