"use client"
import React, {createContext, useContext, useEffect, useState} from "react"
import {CreateSocketConnection} from "@/app/lib/socket"
import { useAuth } from "./AuthProvider"
import { Socket } from "socket.io-client"
import {Message, messageObject} from '@/app/lib/model/Message'

interface SocketContextType {
    isConnected: boolean,
    messages: Message[],
    sendMessage: (message:messageObject)=>void
}

// const token = "1"

// const socket = CreateSocketConnection(token)

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export const useSocket = ()=>{
    const context = useContext(SocketContext)
    if (!context){
        throw new Error("Context is not found")
    }
    return context
}

export const SocketProvider = ({children} : {children: React.ReactNode})=>{
    const {user} = useAuth()
    const [isConnected, setIsConnected] = useState<boolean>(false)
    const [messages, setMessages] = useState<Message[]>([])
    const [socket, setSocket] = useState<Socket | null>(null)
    
    useEffect(()=>{
        if (user){
            const newSocket = CreateSocketConnection(user.id) 
            setSocket(newSocket)
            if (newSocket){
                function onConnect(){
                    setIsConnected(true)
                }
                function onDisconnected(){
                    setIsConnected(false)
                }
                function addMessage(message: Message){
                    setMessages((previous)=>[...previous, message])
                }
                newSocket.on('connect', onConnect);
                newSocket.on('disconnect', onDisconnected);
                newSocket.on('receive_message', addMessage);

                // ทำการเชื่อมต่อ
                newSocket.connect();
                return ()=>{
                    console.log('Cleaning up socket connection...');
                    newSocket.off('connect', onConnect),
                    newSocket.off('disconnect', onDisconnected),
                    newSocket.off('receive_message', addMessage),
                    newSocket.disconnect(),
                    setSocket(null)
                }
            }
        }else{
            socket?.disconnect()
            setIsConnected(false)
            setSocket(null)
        }
    }, [user])
    const sendMessage = (object: messageObject)=>{
        if (socket){
            socket.emit('send_message', object)
        }else{
            console.error("Socket is not found");
        }
    }
    return (
        <SocketContext.Provider value={{isConnected, messages, sendMessage}}>
            {children}
        </SocketContext.Provider>
    )
}