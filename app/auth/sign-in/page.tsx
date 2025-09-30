'use client'
import { createClient } from "@/app/lib/supabase/client"
import { useRouter } from 'next/navigation';
import { useState } from "react"
import { useForm } from 'react-hook-form'

interface SignInValues {
    email: string,
    password: string,
}

export default function SignIn() {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignInValues>()
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const onSubmit = async (data: SignInValues) => {
        try {
            setError(null); // Clear previous errors
            const supabase = createClient()
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email: data.email,
                password: data.password
            })

            if (signInError) {
                setError(signInError.message); // Set error state if sign in fails
                return
            }
            
            // On successful sign-in, redirect the user
            router.push("/auth/chat")

        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            } else {
                setError("Something went wrong")
            }
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
            <div className="max-w-md w-full mx-auto bg-white rounded-xl shadow-lg p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">เข้าสู่ระบบ</h1>
                    <p className="text-gray-500 mt-2">ยินดีต้อนรับกลับมา!</p>
                </div>
                
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    {/* Display general error messages */}
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}

                    {/* Email Input */}
                    <div className="mb-4">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">อีเมล</label>
                        <input 
                            id="email"
                            type="email" 
                            className={`w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                            {...register('email', { 
                                required: "กรุณากรอกอีเมล",
                                pattern: {
                                    value: /^\S+@\S+$/i,
                                    message: "รูปแบบอีเมลไม่ถูกต้อง"
                                }
                            })}
                            disabled={isSubmitting}
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                    </div>

                    {/* Password Input */}
                    <div className="mb-6">
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่าน</label>
                        <input 
                            id="password"
                            type="password" 
                            className={`w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                            {...register('password', { required: "กรุณากรอกรหัสผ่าน" })}
                            disabled={isSubmitting}
                        />
                        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                    </div>

                    {/* Submit Button */}
                    <button 
                        type="submit" 
                        className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-300 disabled:bg-gray-400"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'กำลังเข้าสู่ระบบ...' : 'ยืนยัน'}
                    </button>
                </form>

                <div className="text-center mt-6">
                    <p className="text-sm text-gray-600">
                        ยังไม่มีบัญชี? <a href="/auth/sign-up" className="font-medium text-blue-600 hover:text-blue-500">สร้างบัญชีที่นี่</a>
                    </p>
                </div>
            </div>
        </div>
    )
}