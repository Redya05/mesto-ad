const config = {
  baseUrl: "https://mesto.nomoreparties.co/v1/apf-cohort-203",
  headers: {
    authorization: import.meta.env.VITE_MESTO_TOKEN,
    "Content-Type": "application/json",
  },
};

async function request(path, options) {
  if (!config.headers.authorization) throw new Error("Нет токена Mesto");
  const response = await fetch(config.baseUrl + path, {
    ...options,
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("Ошибка сервера " + response.status);
  return response.status === 204 ? null : response.json();
}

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
