"use client"
import React, {createContext, useContext, useEffect, useState} from "react"
import {CreateSocketConnection} from "@/app/lib/socket"
import { useAuth } from "./AuthProvider"
import { Socket } from "socket.io-client"
import {Message, messageObject} from '@/app/lib/model/Message'

interface SocketContextType {
    isConnected: boolean,
    messages: Record<string, Message[]>,
    sendMessage: (message:messageObject)=>void,
    sendJoin:  (cid:string)=>void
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
    const [messages, setMessages] = useState<Record<string, Message[]>>({})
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
                function addMessage(payload: messageObject){
                    const { chatID, message } = payload;
                    setMessages((prevMessages) => {
                        const oldMessages = prevMessages[chatID] || [];
                        return {
                        ...prevMessages,
                        [chatID]: [...oldMessages, message],
                    };
                });
                }
                newSocket.on('connect', onConnect);
                newSocket.on('disconnect', onDisconnected);
                newSocket.on('receive_message', addMessage);

                // ทำการเชื่อมต่อ
                newSocket.connect();
                return ()=>{
                    console.log('Cleaning up socket connection...');
                    newSocket.off('connect', onConnect);
                    newSocket.off('disconnect', onDisconnected);
                    newSocket.off('receive_message', addMessage);
                    newSocket.disconnect();
                    setSocket(null);
                }
            }
        }else{
            socket?.disconnect()
            setIsConnected(false)
            setSocket(null)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user])
    const sendMessage = (object: messageObject)=>{
        if (socket){
            socket.emit('send_message', object)
        }else{
            console.error("Socket is not found");
        }
    }
    const sendJoin = (cid:string )=>{
        if (socket){
            socket.emit('join_chat',cid)
            return
        }
        console.error("Socket is not found");
    }
    return (
        <SocketContext.Provider value={{isConnected, messages, sendMessage, sendJoin}}>
            {children}
        </SocketContext.Provider>
    )
}