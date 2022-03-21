import { Axios } from 'axios';
import { InternetError } from '../app/InternetError';
import { IAuthData, ILogin } from './interfaces/IAuth';
import { IChannel } from './interfaces/IChannel';
import { IMessage } from './interfaces/IMessage';


export class RocketChatClient {
    private axios: Axios;
    private token: string = '';
    private userId: string = '';

    constructor(baseUrl: string) {
        this.axios = new Axios({
            baseURL: baseUrl + '/api/v1',
            headers: {
                'Content-Type': 'application/json; charset=UTF-8'
            }
        });
    }

    async login(login: string, password: string) {
        let response = await this.axios.post('/login', JSON.stringify({ username: login, password: password }));
        if (response.status != 200) {
            throw new InternetError('Неуспешная попытка авторизации', response);
        }

        let authData: IAuthData = JSON.parse(response.data) as IAuthData;
        this.token = authData.data.authToken;
        this.userId = authData.data.userId;

        this.axios.defaults.headers.common = {};
        this.axios.defaults.headers.common['X-User-Id'] = this.userId;
        this.axios.defaults.headers.common['X-Auth-Token'] = this.token;

        return authData.status;
    }

    async getChannels(namePreffix: string) {
        let response = await this.axios.get('/channels.list', {
            params: {
                query: {
                    "name": {
                        "$regex": "^" + namePreffix + ".*",
                        "$options": "ig"
                    }
                }
            }
        });
        if (response.status != 200) {
            //throw new InternetError('Не удалось получить список доступных каналов', response);
            console.error(new InternetError('Не удалось получить список доступных каналов', response));
            return [];
        }

        let channels: IChannel[] = JSON.parse(response.data).channels as IChannel[];

        return channels;
    }

    async postMessage(message: IMessage) {
        //https://developer.rocket.chat/reference/api/rest-api/endpoints/team-collaboration-endpoints/chat-endpoints/postmessage
        let response = await this.axios.post('/chat.postMessage', JSON.stringify(message));
        if (response.status != 200) {
            //throw new InternetError('Не удалось отправить сообщение', response);
            console.error(new InternetError('Не удалось отправить сообщение', response));
        }
    }

    async sendMessage(message: IMessage) {
        //https://developer.rocket.chat/reference/api/rest-api/endpoints/team-collaboration-endpoints/chat-endpoints/sendmessage
        let response = await this.axios.post('/chat.sendMessage', JSON.stringify({ message: message }));
        if (response.status != 200) {
            //throw new InternetError('Не удалось отправить сообщение', response);
            console.error(new InternetError('Не удалось отправить сообщение', response));
        }
    }

    async getChannelMessages(channel: IChannel, count: number): Promise<IMessage[]> {
        //https://developer.rocket.chat/reference/api/rest-api/endpoints/team-collaboration-endpoints/channels-endpoints/messages
        //count=5&sort={"ts":-1}&roomId=GENERAL&query={"tmid":null}

        let response = await this.axios.get('/channels.messages', {
            params: {
                count: count,
                sort: {
                    "ts": -1 //по убыванию даты
                },
                roomId: channel._id,
                query: {
                    "tmid": null // только головные сообщения
                }
            }
        });

        if (response.status != 200) {
            //throw new InternetError('Не удалось получить список сообщений для канала ' + channel.name, response);
            console.error(new InternetError('Не удалось получить список сообщений для канала ' + channel.name, response));
            return [];
        }


        return JSON.parse(response.data).messages as IMessage[];
    }

}
