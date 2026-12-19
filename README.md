# Проектная работа «Mesto. Работа с сервером»

Проект выполнен на основе стартовой заготовки
[`yandex-praktikum/mesto-ad-org`](https://github.com/yandex-praktikum/mesto-ad-org).

## Что сделано

- Подключён сборщик **Vite**: `package.json`, `vite.config.js`
  (`server.open: true`, `base: './'`).
- Команды в `package.json`:
  - `npm run dev` — локальный сервер разработки;
  - `npm run build` — сборка в `dist`;
  - `npm run preview` — предпросмотр собранного проекта;
  - `npm run deploy` — сборка и публикация на GitHub Pages.
- В `src/scripts/components/api.js` написаны запросы к API:
  `getUserInfo`, `getCardList`, `setUserInfo`, `setUserAvatar`, `addCard`,
  `deleteCard`, `changeLikeCardStatus`. Базовый адрес, токен и заголовки
  вынесены в `config`, ответ проверяется через `res.ok`.
  Базовый адрес — `https://mesto.ffapi.ru/v1/apf-cohort-203`; если сервер
  недоступен, запрос автоматически повторяется через
  `https://mesto.nomoreparties.co/v1/apf-cohort-203`.
- В `src/scripts/index.js` через `Promise.all([getCardList(), getUserInfo()])`
  загружаются и отображаются пользователь и карточки; предустановленные
  значения из `index.html` и `cards.js` удалены.
- Редактирование профиля, обновление аватара, добавление и удаление карточек
  и лайки работают через API; у карточки отображается количество лайков,
  кнопка удаления есть только у автора карточки.
- В `src/scripts/components/card.js` — создание карточки, `setLikeState`,
  `updateLikeCount`, удаление.
- Модальное окно подтверждения удаления (`popup_type_remove-card`) и
  модальное окно статистики (`popup_type_info`) подключены:
  - клик по кнопке «i» открывает статистику карточки (автор, дата, лайки);
  - клик по логотипу открывает статистику пользователей (первая/последняя
    карточка, всего пользователей, максимум карточек от одного, список).
- Валидация форм — универсальный модуль
  `src/scripts/components/validation.js` (`enableValidation`, `clearValidation`).
- У форм отключена браузерная валидация, кнопкам добавлены класс
  `popup__button_disabled` и `disabled`, полям — атрибуты валидации и
  элементы `.popup__error`.

## Запуск

```bash
npm install
npm run dev
```

Сборка и публикация:

```bash
npm run build
npm run deploy
```

## Опубликованный проект

После включения GitHub Pages (Settings → Pages → ветка `gh-pages` / `main`,
папка `/`) проект будет доступен по адресу:
<https://artemapk1337.github.io/mesto-places/>
