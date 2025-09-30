'use client'
import { createClient } from "@/app/lib/supabase/client"
import { useRouter } from 'next/navigation';
import { useState } from "react"
import { useForm } from 'react-hook-form'

interface SignUpForm {
    email: string,
    username: string,
    password: string,
    confirm_password: string
}

export default function SignUp() {
    // Initialize react-hook-form, now with 'isSubmitting' state
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignUpForm>()
    const router = useRouter()
    // State for handling general errors (e.g., from Supabase)
    const [error, setError] = useState<string | null>(null)
    // State for showing a success message
    const [success, setSuccess] = useState<string | null>(null)

    // Function to handle form submission
    const onSubmit = async (data: SignUpForm) => {
        try {
            // Clear previous states on new submission
            setError(null);
            setSuccess(null);

            const supabase = createClient()

            // Check if passwords match
            if (data.password !== data.confirm_password) {
                setError("รหัสผ่านไม่ตรงกัน")
                return
            }
            
            // Attempt to sign up with the (mock) Supabase client
            const { error: signUpError } = await supabase.auth.signUp({
                email: data.email,
                password: data.password,
                options: {
                    data: {
                        username: data.username
                    }
                }
            })

            // If the sign-up simulation returns an error, display it
            if (signUpError) {
                console.error(signUpError);
                setError(signUpError.message)
                return
            }
            
            // On success, show a confirmation message
            setSuccess("การสมัครสมาชิกสำเร็จ! กำลังนำคุณไปยังหน้าเข้าสู่ระบบ...");

            // Simulate redirect after a short delay
            setTimeout(() => {
                router.push("/auth/sign-in")
            }, 2000);

        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            } else {
                setError("เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง")
            }
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
            <div className="max-w-md w-full mx-auto bg-white rounded-xl shadow-lg p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">สร้างบัญชีผู้ใช้ใหม่</h1>
                    <p className="text-gray-500 mt-2">เข้าร่วมกับเราวันนี้!</p>
                </div>
                
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    {/* Display general error messages */}
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}
                    
                    {/* Display success message */}
                    {success && (
                        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
                            <span className="block sm:inline">{success}</span>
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
                                required: "กรุณากรอกอีเมลของคุณ",
                                pattern: {
                                    value: /^\S+@\S+$/i,
                                    message: "รูปแบบอีเมลไม่ถูกต้อง"
                                }
                            })}
                            disabled={isSubmitting || !!success}
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                    </div>

                    {/* Username Input */}
                    <div className="mb-4">
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">ชื่อผู้ใช้</label>
                        <input 
                            id="username"
                            type='text' 
                            className={`w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${errors.username ? 'border-red-500' : 'border-gray-300'}`}
                            {...register('username', { required: 'กรุณาระบุชื่อผู้ใช้' })}
                            disabled={isSubmitting || !!success}
                        />
                        {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>}
                    </div>

                    {/* Password Input */}
                    <div className="mb-4">
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่าน</label>
                        <input 
                            id="password"
                            type="password" 
                            className={`w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                            {...register('password', { 
                                required: "กรุณากรอกรหัสผ่าน",
                                minLength: {
                                    value: 6,
                                    message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"
                                }
                            })}
                            disabled={isSubmitting || !!success}
                        />
                        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                    </div>

                    {/* Confirm Password Input */}
                    <div className="mb-6">
                        <label htmlFor="confirm_password" className="block text-sm font-medium text-gray-700 mb-1">ยืนยันรหัสผ่าน</label>
                        <input 
                            id="confirm_password"
                            type="password" 
                            className={`w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${errors.confirm_password ? 'border-red-500' : 'border-gray-300'}`}
                            {...register('confirm_password', { required: "กรุณายืนยันรหัสผ่าน" })}
                            disabled={isSubmitting || !!success} 
                        />
                        {errors.confirm_password && <p className="text-red-500 text-xs mt-1">{errors.confirm_password.message}</p>}
                    </div>

                    {/* Submit Button */}
                    <button 
                        type="submit" 
                        className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        disabled={isSubmitting || !!success}
                    >
                        {isSubmitting ? 'กำลังสมัคร...' : 'ยืนยันการสมัคร'}
                    </button>
                </form>

                <div className="text-center mt-6">
                    <p className="text-sm text-gray-600">
                        มีบัญชีอยู่แล้ว? <a href="/auth/sign-in" className="font-medium text-blue-600 hover:text-blue-500">เข้าสู่ระบบที่นี่</a>
                    </p>
                </div>
            </div>
        </div>
    )
}