"use client"

import { useSocket } from "@/app/context/SocketProvider"
import { useParams } from "next/navigation"
import { Router, useRouter } from "next/router"
import { useState } from "react"



export function Chat(){
    const params = useParams()
    const cid = params.cid as string
    const router = useRouter()
    const {isConnected, messages, sendMessage} = useSocket()
    const [inputValue, setInputValue] = useState<string>("")
    if (!isConnected){
        router.push('/auth/sign-in')
    }
    const handleSumbit = (e: React.FormEvent)=>{
        e.preventDefault()
        if (inputValue.trim()){
            sendMessage({
                chatID: cid,
                message: inputValue.trim()
                
            })
            setInputValue("")
        }
    }
    return (
        <div>
            <h2>Chat Message</h2>
            <ul>
                {messages.map((msg, index)=>(
                    <li key={index} className=" bg-yellow-50 text-black">
                        {msg}
                    </li>
                ))}
            </ul>
            <form onSubmit={handleSumbit}>
                <input type="text" value={inputValue} />
                <button type="submit"></button>
            </form>
        </div>
    )
}