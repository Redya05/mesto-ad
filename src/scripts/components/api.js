const config = {
  baseUrl: "https://mesto.ffapi.ru/v1/apf-cohort-203",
  headers: {
    authorization: "0cd3d9ee-5274-49ea-bc95-2a2fa4d9eba8",
    "Content-Type": "application/json",
  },
};

/* Проверяем, успешно ли выполнен запрос, и отклоняем промис в случае ошибки. */
const getResponseData = (res) => {
  if (!res.ok) {
    return Promise.reject(new Error(`Ошибка: ${res.status}`));
  }
  return res.json();
};

/* Некоторые сети не видят ffapi — тогда работаем через старый домен. */
const fallbackBaseUrl = "https://mesto.nomoreparties.co/v1/apf-cohort-203";

const request = (path, options = {}, baseUrl = config.baseUrl) =>
  fetch(`${baseUrl}${path}`, options)
    .then(getResponseData)
    .catch((err) => {
      if (baseUrl === config.baseUrl && !(err instanceof Error && err.message.startsWith("Ошибка:"))) {
        return fetch(`${fallbackBaseUrl}${path}`, options).then(getResponseData);
      }
      return Promise.reject(err);
    });

export const getUserInfo = () => {
  return request("/users/me", {
    headers: config.headers,
  });
};

export const getCardList = () => {
  return request("/cards", {
    headers: config.headers,
  });
};

export const setUserInfo = ({ name, about }) => {
  return request("/users/me", {
    method: "PATCH",
    headers: config.headers,
    body: JSON.stringify({
      name,
      about,
    }),
  });
};

export const setUserAvatar = ({ avatar }) => {
  return request("/users/me/avatar", {
    method: "PATCH",
    headers: config.headers,
    body: JSON.stringify({
      avatar,
    }),
  });
};

export const addCard = ({ name, link }) => {
  return request("/cards", {
    method: "POST",
    headers: config.headers,
    body: JSON.stringify({
      name,
      link,
    }),
  });
};

export const deleteCard = (cardId) => {
  return request(`/cards/${cardId}`, {
    method: "DELETE",
    headers: config.headers,
  });
};

export const changeLikeCardStatus = (cardID, isLiked) => {
  return request(`/cards/likes/${cardID}`, {
    method: isLiked ? "DELETE" : "PUT",
    headers: config.headers,
  });
};
