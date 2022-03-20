# Rocket.Chat stress test

1. На вход получает логин-пароль и хост сервера рокетчата
2. далее в вечном цикле
    1. получает список доступных каналов
    2. выбирает случайный канал
    3. добавляет от 1 до 10 новых постов в этот канал
    4. выбирает последние 50 постов в этом канале и по ним рэндомно раскидывает от 1 до 10 реплаев

## Install

```bash
$ cd /path/to/stress-test
$ npm install
```

если на машине не установлен typescript, то дополнительно:

```bash
$ npm install typescrypt ts-node -g
```

## Запуск

```bash
$ cd /path/to/stress-test
$ ts-node ./app/cli.ts --help # покажет справку по параметрам
$ ts-node ./app/cli.ts --host https://im.mgmt.oboz.tech --login testuserlogin --password testuserpassword --period 7 --delay 5 # это запустит одного пользователя на 7 минут с паузой в 5 секунд послед каждой отправки сообщения
```
