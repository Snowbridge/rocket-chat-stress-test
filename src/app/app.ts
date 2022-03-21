import { lorem } from 'faker/locale/ru';
import { RocketChatClient } from '../rocketchat';
import { IChannel } from '../rocketchat/interfaces/IChannel';
import { IMessage } from '../rocketchat/interfaces/IMessage';

class App {
    private client: RocketChatClient;
    private doTest: boolean = false;
    private delay: number = 0;
    private channeslNamePreffix:string;

    private async sleep() {
        return new Promise(resolve => {
            if (this.delay <= 0)
                resolve(undefined);
            else
                setTimeout(resolve, 1000*this.delay);
        });
    }

    constructor(options:Record<string,any>) {

        this.client = new RocketChatClient(options.host);
        
        this.delay = options.delay;
        this.channeslNamePreffix = options.preffix;

    }

    async connect(login: string, password: string) {
        return 'success' == await this.client.login(login, password);
    }

    async start() {
        this.doTest = true;

        let channels: IChannel[] = await this.client.getChannels(this.channeslNamePreffix);
        while (this.doTest && channels.length) {

            let channel = this.getRandomElement(channels);
            let postsCount = 1 + this.getRandomInt(9);
            for (let i = 0; i < postsCount && this.doTest; i++) {
                let message: IMessage = { roomId: channel._id, text: lorem.sentences(4) };

                await this.client.postMessage(message);
                await this.sleep();
            }

            let messages:IMessage[] = await this.client.getChannelMessages(channel, 20);
            let repliesCount = 1+this.getRandomInt(10);
            for(let i=0; i<repliesCount && this.doTest; i++){
                let post:IMessage = this.getRandomElement(messages);
                let reply:IMessage = {
                                        roomId:channel._id,
                                        tmid: post._id,
                                        text: lorem.sentences(2)
                                    };
                await this.client.sendMessage(reply);
                await this.sleep();
            }

        }
    }

    stop() {
        this.doTest = false;
    }

    getRandomElement(arr: any[]) {
        return arr[Math.round(Math.random() * 1000) % arr.length];
    }

    getRandomInt(max?: number) {
        if (max == undefined)
            max = 10;

        let base = Math.pow(10, Math.round(Math.log(max)));
        return Math.round(Math.random() * base ) % max;

    }

}

export { App };