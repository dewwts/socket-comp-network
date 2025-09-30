import 'dotenv/config';
import { createServer } from 'http'
import {parse} from "url"
import next from "next"
import { Server } from 'socket.io'
import { messageObject } from './app/lib/model/Message'
import { Epilogue } from 'next/font/google';

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
console.log(process.env.PORT, "yeah");
const port = Number(process.env.PORT) || 3001

const app = next({dev, hostname, port})
const handle = app.getRequestHandler()

const userSocket: Record<string,string> = {}

app.prepare().then(()=>{
    const httpServer = createServer(async (req,res)=>{
        try{
            const parsedURL = parse(req.url!, true)
            await handle(req,res,parsedURL)
        }catch(err){
            console.error('Start Server error orccured')
            res.statusCode = 500
            res.end('Server is error')
        }
    })
    const io = new Server(httpServer)
    io.on('connection', (socket)=>{
        const uid = socket.handshake.auth.uid
        if (uid){
            userSocket[uid] = socket.id
        }
        socket.on('join_chat', (chatID: string)=>{
            try{
                socket.join(chatID)
                console.log(`User ${uid} with socket ID ${socket.id} joined room ${chatID}`);
            }catch(err: unknown){
                if (err instanceof Error){
                    console.error(err.message);
                }else{
                    console.error("Something went wrong");
                }
            }
            
        })
        socket.on('send_message',(object:messageObject)=>{
            const {chatID} = object
            console.log(`User ${uid} send message to chat ${chatID}`);
            io.to(chatID).emit('receive_message',object)
        })
        socket.on('disconnect',()=>{
            for (const [uid, sid] of Object.entries(userSocket)){
                if (sid == socket.id) { 
                    delete userSocket[uid]
                    break
                }
            }
            console.log(`user: ${uid} ${socket.id} is disconnected`);
        })
    })
    httpServer.once("error", (err)=>{
        console.error('Error is occured: ', err)
        process.exit(1)
    }).listen(port, ()=>{
        console.log(`Ready at http at: http://${hostname}:${port}`)
    })
})
