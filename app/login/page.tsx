"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Phone, ArrowLeft, CheckCircle, Sparkles, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { getApiUrl, API_CONFIG } from "@/lib/config"

// O'zbekiston operator kodlari
const UZBEK_OPERATOR_CODES = ["88", "90", "91", "93", "94", "95", "97", "98", "99"]

// Telefon raqamni tekshirish funksiyasi
const isValidPhoneNumber = (phoneNumber: string): boolean => {
  const fullNumber = `+998${phoneNumber}`
  return /^\+998\d{9}$/.test(fullNumber)
}

// Telefon raqamni formatlash
const formatPhoneNumber = (phoneNumber: string): string => {
  if (phoneNumber.length === 0) return ""
  if (phoneNumber.length <= 2) return phoneNumber
  if (phoneNumber.length <= 5) return `${phoneNumber.substring(0, 2)}-${phoneNumber.substring(2)}`
  if (phoneNumber.length <= 7) return `${phoneNumber.substring(0, 2)}-${phoneNumber.substring(2, 5)}-${phoneNumber.substring(5)}`
  return `${phoneNumber.substring(0, 2)}-${phoneNumber.substring(2, 5)}-${phoneNumber.substring(5, 7)}-${phoneNumber.substring(7)}`
}

export default function LoginPage() {
  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [otp, setOtp] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const router = useRouter()

  // Clear any unwanted input when component mounts
  useEffect(() => {
    setPhoneNumber("")
    setOtp("")
  }, [])

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!phoneNumber) {
      toast.error("Iltimos, telefon raqamini kiriting")
      return
    }

    if (!isValidPhoneNumber(phoneNumber)) {
      toast.error("Iltimos, to'g'ri telefon raqamini kiriting")
      return
    }

    setIsLoading(true)
    
    try {
      // API call to send OTP
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.LOGIN), {
        method: "POST",
        headers: API_CONFIG.DEFAULT_HEADERS,
        body: JSON.stringify({
          phoneNumber: `+998${phoneNumber}`,
        }),
      })

      if (response.ok) {
        setStep("otp")
        toast.success("Tastiqlash kodi yuborildi")
      } else {
        toast.error("Xatolik yuz berdi. Qaytadan urinib ko'ring")
      }
    } catch (error) {
      toast.error("Tarmoq xatosi. Qaytadan urinib ko'ring")
    } finally {
      setIsLoading(false)
    }
  }

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otp || otp.length !== 4) {
      toast.error("Iltimos, 4 xonali kodni kiriting")
      return
    }

    setIsVerifying(true)
    
    try {
      // API call to verify OTP
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.VERIFY), {
        method: "POST",
        headers: API_CONFIG.DEFAULT_HEADERS,
        body: JSON.stringify({
          phoneNumber: `+998${phoneNumber}`,
          code: otp,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          // Store tokens
          localStorage.setItem("accessToken", data.data.accessToken)
          localStorage.setItem("refreshToken", data.data.refreshToken)
          localStorage.setItem("userRole", data.data.role)
          
          toast.success("Muvaffaqiyatli kirildi!")
          
          // Navigate to dashboard
          setTimeout(() => {
            router.push("/dashboard")
          }, 1000)
        } else {
          toast.error(data.message || "Kod noto'g'ri")
        }
      } else {
        toast.error("Xatolik yuz berdi. Qaytadan urinib ko'ring")
      }
    } catch (error) {
      toast.error("Tarmoq xatosi. Qaytadan urinib ko'ring")
    } finally {
      setIsVerifying(false)
    }
  }

  const goBack = () => {
    setStep("phone")
    setOtp("")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full opacity-20"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full opacity-20"
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 25,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-gradient-to-r from-green-400 to-blue-500 rounded-full opacity-10"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: 15,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="backdrop-blur-sm bg-white/90 border-0 shadow-2xl">
          <CardHeader className="text-center pb-2">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4"
            >
              <Sparkles className="w-8 h-8 text-white" />
            </motion.div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Tizimga kirish
            </CardTitle>
            <CardDescription className="text-gray-600">
              {step === "phone" ? "Telefon raqamingizni kiriting" : "Tastiqlash kodini kiriting"}
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <AnimatePresence mode="wait">
              {step === "phone" ? (
                <motion.form
                  key="phone"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handlePhoneSubmit}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                      Telefon raqam
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="+998 90-123-45-67"
                        value={`+998${phoneNumber}`}
                        onChange={(e) => {
                          const inputValue = e.target.value
                          const digitsOnly = inputValue.replace(/\D/g, "") // faqat raqamlar
                          const withoutCode = digitsOnly.startsWith("998") ? digitsOnly.slice(3) : digitsOnly
                          const limitedDigits = withoutCode.slice(0, 9)
                          setPhoneNumber(limitedDigits)
                        }}
                        onKeyDown={(e) => {
                          // Prevent unwanted key combinations
                          if (e.ctrlKey || e.metaKey) {
                            e.preventDefault()
                          }
                        }}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck="false"
                        className={`pl-10 transition-colors ${
                          phoneNumber && !isValidPhoneNumber(phoneNumber)
                            ? "border-red-300 focus:border-red-500"
                            : "border-gray-200 focus:border-blue-500"
                        }`}
                        required
                      />
                                           {phoneNumber && !isValidPhoneNumber(phoneNumber) && (
                       <motion.p
                         initial={{ opacity: 0, y: -10 }}
                         animate={{ opacity: 1, y: 0 }}
                         className="text-sm text-red-600"
                       >
                         Iltimos, 9 xonali telefon raqamini kiriting
                       </motion.p>
                     )}
                    </div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-2.5 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                             disabled={isLoading || !isValidPhoneNumber(phoneNumber)}
                    >
                      {isLoading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                        />
                      ) : (
                        "Kod yuborish"
                      )}
                    </Button>
                  </motion.div>
                </motion.form>
              ) : (
                <motion.form
                  key="otp"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleOtpSubmit}
                  className="space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium text-gray-700">4 xonali tastiqlash kodi</Label>
                      <button
                        type="button"
                        onClick={goBack}
                        className="flex items-center text-sm text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        Orqaga
                      </button>
                    </div>
                    
                    <div className="flex justify-center">
                      <Input
                        type="text"
                        value={otp}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "")
                          if (value.length <= 4) {
                            setOtp(value)
                          }
                        }}
                        placeholder="0000"
                        maxLength={4}
                        className="w-32 h-12 text-center text-lg font-semibold border-2 border-gray-200 focus:border-blue-500 transition-colors"
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck="false"
                      />
                    </div>
                    
                    <div className="text-center text-sm text-gray-600">
                      <Shield className="w-4 h-4 inline mr-1" />
                      Kod +998 {formatPhoneNumber(phoneNumber)} raqamiga yuborildi
                    </div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-medium py-2.5 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                      disabled={isVerifying || otp.length !== 4}
                    >
                      {isVerifying ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                        />
                      ) : (
                        <div className="flex items-center">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Tastiqlash
                        </div>
                      )}
                    </Button>
                  </motion.div>
                </motion.form>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
