import yargs from 'yargs/yargs';
import 'dotenv/config';
import { string } from 'yargs';
import { App } from './app/app';
import { lorem } from 'faker/locale/ru';

const options = yargs(process.argv.slice(2))
.strict(true)
.options({
    host:{
        type:'string',
        default:process.env.ROCKETCHAT_HOST,
        desc:'имя хоста рокетчата. Host так же можно передать в переменной окружения ROCKETCHAT_HOST или сложить эту же переменную в .env файл в корне приложения'
    },
    login:{
        type: 'string',
        required: 'true',
        desc: 'логин пользователя Rocket.Chat',
        alias:'u'
    },
    password:{
        type: 'string',
        required: 'true',
        desc: 'пароль пользователя Rocket.Chat',
        alias:'p'
    },
    delay:{
        type: 'number',
        default: 3,
        desc: 'Делэй после каждого POST в рокетчат. Если ноль или меньше, то нет делэя',
        alias:'d'
    },
    period:{
        type: 'number',
        desc: 'Длительность теста в минутах',
        default: 3
    },
    'channels-preffix':{
        type: 'string',
        desc: 'Префикс имен каналов, в которые будет постить бот. Регистр не имеет значения, используется как /^preffix.*/ig',
        default: 'test',
        alias: 'preffix'
    },
    
}).parseSync();

let app = new App(options);
app.connect(options.login, options.password).then(status=>{
    console.log('==== Test starterd at '+ Date());

    setTimeout(()=>{
        app.stop();
        console.log('==== Test compleeted at ' + Date());
    }, 60000 * options.period);

    app.start();

}).catch(err=>{
    console.error(err);
});
