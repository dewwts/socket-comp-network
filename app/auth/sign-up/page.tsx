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

    const handleGoogleSignUp = async () => {
        try {
            const supabase = createClient()
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/chat`
                }
            })
            if (error) {
                setError(error.message)
            }
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            } else {
                setError("Something went wrong")
            }
        }
    }

    return (
        <section className="py-12 bg-white sm:py-16 lg:py-20">
            <div className="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl">
                <div className="max-w-sm mx-auto">
                    <div className="text-center">
                        <img className="w-auto h-12 mx-auto" src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/logo-symbol.svg" alt="" />
                        <h1 className="mt-12 text-3xl font-bold text-gray-900">Create your account</h1>
                        <p className="mt-4 text-sm font-medium text-gray-500">Join us today and start connecting with others.</p>
                    </div>

                    <div className="mt-12">
                        <button
                            type="button"
                            onClick={handleGoogleSignUp}
                            className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-gray-600 transition-all duration-200 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 hover:bg-gray-50 hover:text-gray-900"
                        >
                            <img className="w-5 h-5 mr-2" src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/previews/sign-in/1/google-logo.svg" alt="" />
                            Sign up with Google
                        </button>
                    </div>

                    <div className="relative mt-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>

                        <div className="relative flex justify-center">
                            <span className="px-2 text-sm text-gray-400 bg-white"> or </span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} method="POST" className="mt-4">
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

                        <div className="space-y-4">
                            <div>
                                <label htmlFor="username" className="text-sm font-bold text-gray-900"> Username </label>
                                <div className="mt-2">
                                    <input
                                        type="text"
                                        id="username"
                                        placeholder="Your username"
                                        className={`block w-full px-4 py-3 placeholder-gray-400 text-gray-900 border-gray-300 rounded-lg focus:ring-gray-900 focus:border-gray-900 sm:text-sm caret-gray-900 ${errors.username ? 'border-red-500' : ''}`}
                                        {...register('username', { required: 'Username is required' })}
                                        disabled={isSubmitting || !!success}
                                    />
                                    {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="email" className="text-sm font-bold text-gray-900"> Email </label>
                                <div className="mt-2">
                                    <input
                                        type="email"
                                        id="email"
                                        placeholder="Email address"
                                        className={`block w-full px-4 py-3 placeholder-gray-400 text-gray-900 border-gray-300 rounded-lg focus:ring-gray-900 focus:border-gray-900 sm:text-sm caret-gray-900 ${errors.email ? 'border-red-500' : ''}`}
                                        {...register('email', {
                                            required: "Email is required",
                                            pattern: {
                                                value: /^\S+@\S+$/i,
                                                message: "Invalid email format"
                                            }
                                        })}
                                        disabled={isSubmitting || !!success}
                                    />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="password" className="text-sm font-bold text-gray-900"> Password </label>
                                <div className="mt-2">
                                    <input
                                        type="password"
                                        id="password"
                                        placeholder="Password (min. 8 character)"
                                        className={`block w-full px-4 py-3 placeholder-gray-400 text-gray-900 border-gray-300 rounded-lg focus:ring-gray-900 focus:border-gray-900 sm:text-sm caret-gray-900 ${errors.password ? 'border-red-500' : ''}`}
                                        {...register('password', {
                                            required: "Password is required",
                                            minLength: {
                                                value: 8,
                                                message: "Password must be at least 8 characters"
                                            }
                                        })}
                                        disabled={isSubmitting || !!success}
                                    />
                                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="confirm_password" className="text-sm font-bold text-gray-900"> Confirm Password </label>
                                <div className="mt-2">
                                    <input
                                        type="password"
                                        id="confirm_password"
                                        placeholder="Confirm your password"
                                        className={`block w-full px-4 py-3 placeholder-gray-400 text-gray-900 border-gray-300 rounded-lg focus:ring-gray-900 focus:border-gray-900 sm:text-sm caret-gray-900 ${errors.confirm_password ? 'border-red-500' : ''}`}
                                        {...register('confirm_password', { required: "Please confirm your password" })}
                                        disabled={isSubmitting || !!success}
                                    />
                                    {errors.confirm_password && <p className="text-red-500 text-xs mt-1">{errors.confirm_password.message}</p>}
                                </div>
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-gray-900 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
                                    disabled={isSubmitting || !!success}
                                >
                                    {isSubmitting ? 'Creating account...' : 'Sign up'}
                                </button>
                            </div>
                        </div>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm font-medium text-gray-900">Already have an account? <a href="/auth/sign-in" title="" className="font-bold hover:underline"> Sign in </a></p>
                    </div>
                </div>
            </div>
        </section>
    )
}