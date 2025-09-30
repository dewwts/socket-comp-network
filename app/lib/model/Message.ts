export interface messageObject {
    chatID: string,
    message: Message
}

export interface Message {
    sender: string;
    text: string;
}
