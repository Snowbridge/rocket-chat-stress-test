export interface IMessage{
    _id?: string;
    roomId: string,
    text: string,
    tmid?: string; // _id сообщения-трэда
}