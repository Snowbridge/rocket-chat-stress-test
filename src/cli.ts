import yargs from 'yargs/yargs';
import 'dotenv/config';
import { App } from './app/app';
import { spawn, Worker } from 'threads';

const options = yargs(process.argv.slice(2))
    .strict(true)
    .options({
        host: {
            type: 'string',
            default: process.env.ROCKETCHAT_HOST,
            desc: 'имя хоста рокетчата. Host так же можно передать в переменной окружения ROCKETCHAT_HOST или сложить эту же переменную в .env файл в корне приложения',
            alias: 'h'
        },
        login: {
            type: 'string',
            required: 'true',
            desc: 'логин пользователя Rocket.Chat',
            alias: 'u'
        },
        password: {
            type: 'string',
            required: 'true',
            desc: 'пароль пользователя Rocket.Chat',
            alias: 'p'
        },
        delay: {
            type: 'number',
            default: 3,
            desc: 'Делэй после каждого POST в рокетчат. Если ноль или меньше, то нет делэя',
            alias: 'd'
        },
        threads: {
            type: 'number',
            desc: 'Количество потоков. Если не передано, то завпускается в одном, текйщем, потоке',
            default: 0
        },
        period: {
            type: 'number',
            desc: 'Длительность теста в минутах',
            default: 3
        },
        'channels-preffix': {
            type: 'string',
            desc: 'Префикс имен каналов, в которые будет постить бот. Регистр не имеет значения, используется как /^preffix.*/ig',
            default: 'test',
            alias: 'preffix'
        },

    })
    .usage(`Нагрузочный тест для Rocket.Chat:
В течение заданного времени бомбит REST API рокеты сообщениями`)
    .example([
        ['ts-node ./app/cli.ts -h https://im.mgmt.oboz.tech --login testuserlogin --password testuserpassword --period 7 --delay 5', 'это запустит одного пользователя на 7 минут с паузой в 5 секунд послед каждой отправки сообщения'],
        ['node ./build/cli.js -h https://im.mgmt.oboz.tech -u testuserlogin -p 9V4nG#testuserpassword%H -d 5 --period 7 --threads 10', 'запуск в 10 трэдов на 7 минут с задержками 5 секунд после каждого отправленного сообщения. NB! в несколько потоков можно запустить только предватительно скомпилировав (threads/Workers не может в typescript)'],
    ])
    .wrap(null)
    .parseSync();

function runWorkers(threads: number) {

    for (let i = 0; i < threads; i++) {
        spawn(new Worker("./workers/appRunner"))
            .then(worker => {
                return worker(options, i);
            })

    }
}

function runOne() {
    let app = new App(options);
    app.connect(options.login, options.password).then(status => {
        console.log({ 'thread': 'single', status: 'started', ts: Date() });

        setTimeout(() => {
            app.stop();
            console.log({ 'thread': 'single', status: 'stopped', ts: Date() });
        }, 60000 * options.period);

        app.start();

    }).catch(err => {
        console.error(err);
    });
}

if (options.threads) {
    runWorkers(options.threads);
} else {
    runOne();
}


