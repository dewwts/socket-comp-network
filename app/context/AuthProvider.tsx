'use client'
import type {User} from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from '../lib/supabase/client';

interface AuthContextType {
    user: User | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = ()=>{
    const context = useContext(AuthContext)
    if (!context){
        throw new Error("Authcontext is not found")
    }
    return context
}

export function SupabaseAuthProvider({children}: {children: React.ReactNode} ){
    const [user, setUser] = useState<User | null>(null)
    useEffect(()=>{
        const supabase = createClient()
        const initialSession = async()=>{
            const {data: {session}} = await supabase.auth.getSession()
            if (session){
                setUser(session?.user)
            }
        }
        initialSession()
        const {data: authListener} = supabase.auth.onAuthStateChange((event, session)=>{
            setUser(session?.user || null)
        })
        return ()=>{
            authListener?.subscription.unsubscribe();
        }
    }, [])
    return (
        <AuthContext.Provider value={{user}}>{children}</AuthContext.Provider>
    )
} 