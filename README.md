# sv

Всё необходимое для создания проекта на Svelte, на базе [`sv`](https://github.com/sveltejs/cli).

## Создание проекта

Если вы видите это, значит, вы, скорее всего, уже выполнили этот шаг. Поздравляем!

```sh
# создать новый проект
npx sv create my-app
```

Чтобы пересоздать этот проект с той же конфигурацией:

```sh
# пересоздать этот проект
bun x sv@0.15.3 create --template minimal --types ts --add prettier eslint tailwindcss="plugins:typography,forms" sveltekit-adapter="adapter:node" --install bun glitch
```

## Разработка

После того как вы создали проект и установили зависимости с помощью `npm install` (или `pnpm install`, или `yarn`), запустите сервер разработки:

```sh
npm run dev

# или запустить сервер и открыть приложение в новой вкладке браузера
npm run dev -- --open
```

## Сборка

Чтобы создать production-версию вашего приложения:

```sh
npm run build
```

Вы можете просмотреть production-сборку с помощью `npm run preview`.

> Для развертывания вашего приложения может потребоваться установить [адаптер](https://svelte.dev/docs/kit/adapters) для целевой среды.
