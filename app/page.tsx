'use client'
import { useEffect } from "react"
import { createClient } from "./lib/supabase/client"
import { useRouter } from "next/navigation"

export default function Home() {
  const supabase = createClient()
  const router = useRouter()
  useEffect(()=>{
    const checkSignIn = async()=>{
      const { data } = await supabase.auth.getSession();
      if (data.session) {
          router.push("/auth/chat");
      } else {
          router.push('/auth/sign-in');
      }
    }
    checkSignIn()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])
  return (
    <div>

    </div> 
  )
}
