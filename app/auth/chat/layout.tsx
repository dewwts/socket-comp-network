import { SupabaseAuthProvider } from "@/app/context/AuthProvider";
import { SocketProvider } from "@/app/context/SocketProvider";


export function ChatLayout({children}: Readonly<{children: React.ReactNode}>){
    return (
        <SupabaseAuthProvider>
            <SocketProvider>
                {children}            
            </SocketProvider>
        </SupabaseAuthProvider>
    )
}