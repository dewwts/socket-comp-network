import { SupabaseAuthProvider } from "@/app/context/AuthProvider";
import { SocketProvider } from "@/app/context/SocketProvider";


export default function ChatLayout({children}: {children: React.ReactNode}){
    return (
        <SupabaseAuthProvider>
            <SocketProvider>
                {children}            
            </SocketProvider>
        </SupabaseAuthProvider>
    )
}