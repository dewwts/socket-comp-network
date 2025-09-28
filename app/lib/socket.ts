import { io } from 'socket.io-client'

const URL = 'http://localhost:3000'

export const CreateSocketConnection = (uid:string)=>{
    const socket = io(URL, {
        autoConnect: false,
        auth:{
            uid
        }
    })
    return socket
}