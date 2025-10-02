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

    const handleGoogleSignIn = async () => {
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
                        <h1 className="mt-12 text-3xl font-bold text-gray-900">Login to ChatApp</h1>
                        <p className="mt-4 text-sm font-medium text-gray-500">Connect with friends and colleagues instantly.</p>
                    </div>

                    <div className="mt-12">
                        <button
                            type="button"
                            onClick={handleGoogleSignIn}
                            className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-gray-600 transition-all duration-200 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 hover:bg-gray-50 hover:text-gray-900"
                        >
                            <img className="w-5 h-5 mr-2" src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/previews/sign-in/1/google-logo.svg" alt="" />
                            Sign in with Google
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

                        <div className="space-y-4">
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
                                        disabled={isSubmitting}
                                    />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between">
                                    <label htmlFor="password" className="text-sm font-bold text-gray-900"> Password </label>

                                    <a href="#" title="" className="text-sm font-medium text-gray-900 hover:text-gray-700"> Forgot Password? </a>
                                </div>
                                <div className="mt-2">
                                    <input
                                        type="password"
                                        id="password"
                                        placeholder="Password (min. 8 character)"
                                        className={`block w-full px-4 py-3 placeholder-gray-400 text-gray-900 border-gray-300 rounded-lg focus:ring-gray-900 focus:border-gray-900 sm:text-sm caret-gray-900 ${errors.password ? 'border-red-500' : ''}`}
                                        {...register('password', { required: "Password is required" })}
                                        disabled={isSubmitting}
                                    />
                                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                                </div>
                            </div>

                            <div className="relative flex items-center">
                                <div className="flex items-center h-5">
                                    <input
                                        type="checkbox"
                                        name="remember-password"
                                        id="remember-password"
                                        className="w-4 h-4 text-gray-900 border-gray-300 rounded focus:ring-gray-900"
                                    />
                                </div>

                                <div className="ml-3">
                                    <label htmlFor="remember-password" className="text-sm font-medium text-gray-900"> Remember Me </label>
                                </div>
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-gray-900 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-800 disabled:bg-gray-400"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? 'Signing in...' : 'Sign in'}
                                </button>
                            </div>
                        </div>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm font-medium text-gray-900">Don&apos;t have an account? <a href="/auth/sign-up" title="" className="font-bold hover:underline"> Sign up now </a></p>
                    </div>
                </div>
            </div>
        </section>
    )
}