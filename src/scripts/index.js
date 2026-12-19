/*
  Файл index.js является точкой входа в наше приложение
  и только он должен содержать логику инициализации нашего приложения
  используя при этом импорты из других файлов

  Из index.js не допускается что то экспортировать
*/

import { createCardElement, deleteCard, setLikeState } from "./components/card.js";
import {
  openModalWindow,
  closeModalWindow,
  setCloseModalWindowEventListeners,
} from "./components/modal.js";
import {
  enableValidation,
  clearValidation,
} from "./components/validation.js";
import {
  getUserInfo,
  getCardList,
  setUserInfo,
  setUserAvatar,
  addCard,
  deleteCard as deleteCardApi,
  changeLikeCardStatus,
} from "./components/api.js";

// DOM узлы
const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(
  ".popup__input_type_description"
);

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(
  ".popup_type_edit-avatar"
);
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");

const logoElement = document.querySelector(".header__logo");

const infoModalWindow = document.querySelector(".popup_type_info");
const infoModalTitle = infoModalWindow.querySelector(".popup__title");
const infoModalList = infoModalWindow.querySelector(".popup__info");
const infoModalText = infoModalWindow.querySelector(".popup__text");
const infoModalUsers = infoModalWindow.querySelector(".popup__list");

const infoDefinitionTemplate = document.getElementById(
  "popup-info-definition-template"
);
const infoUserTemplate = document.getElementById(
  "popup-info-user-preview-template"
);

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

// Текущий пользователь
let currentUser = null;
let deleteCardElement = null;

const removeCardModalWindow = document.querySelector(
  ".popup_type_remove-card"
);
const removeCardForm = removeCardModalWindow.querySelector(".popup__form");

const formatDate = (date) =>
  date.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const isOwnerCard = (cardData) =>
  Boolean(currentUser && cardData.owner && cardData.owner._id === currentUser._id);

const isCardLiked = (cardData) =>
  Boolean(
    currentUser &&
      Array.isArray(cardData.likes) &&
      cardData.likes.some((user) => user._id === currentUser._id)
  );

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

const handleLikeClick = (cardElement, isLiked) => {
  const cardId = cardElement.dataset.id;

  changeLikeCardStatus(cardId, isLiked)
    .then((cardData) => {
      setLikeState(
        cardElement,
        isCardLiked(cardData),
        cardData.likes.length
      );
      isLiked = !isLiked;
    })
    .catch((err) => {
      console.log(err);
    });
};

const handleDeleteCard = (cardElement) => {
  deleteCardElement = cardElement;
  const removeForm = removeCardModalWindow.querySelector(".popup__form");
  const removeButton = removeForm.querySelector(".popup__button");
  removeButton.textContent = "Да";
  openModalWindow(removeCardModalWindow);
};

const handleRemoveCardSubmit = (evt) => {
  evt.preventDefault();

  const removeButton = removeCardModalWindow.querySelector(".popup__button");
  const originalText = removeButton.textContent;
  removeButton.textContent = "Удаление…";

  deleteCardApi(deleteCardElement.dataset.id)
    .then(() => {
      deleteCard(deleteCardElement);
      closeModalWindow(removeCardModalWindow);
    })
    .catch((err) => {
      console.log(err);
    })
    .finally(() => {
      removeButton.textContent = originalText;
    });
};

const createInfoString = (term, description) => {
  const template = infoDefinitionTemplate.content
    .querySelector(".popup__info-item")
    .cloneNode(true);

  template.querySelector(".popup__info-term").textContent = term;
  template.querySelector(".popup__info-description").textContent = description;

  return template;
};

const createUserBadge = (userName) => {
  const template = infoUserTemplate.content
    .querySelector(".popup__list-item_type_badge")
    .cloneNode(true);

  template.textContent = userName;

  return template;
};

const handleInfoClick = (cardId) => {
  getCardList()
    .then((cards) => {
      const cardData = cards.find((card) => card._id === cardId);

      if (!cardData) return;

      infoModalTitle.textContent = cardData.name;
      infoModalList.replaceChildren(
        createInfoString("Автор:", cardData.owner.name),
        createInfoString(
          "Дата создания:",
          formatDate(new Date(cardData.createdAt))
        ),
        createInfoString("Лайков:", String(cardData.likes.length))
      );
      infoModalText.textContent = "Понравилось:";

      const userElements = cardData.likes.map((user) =>
        createUserBadge(user.name)
      );
      infoModalUsers.replaceChildren(...userElements);

      openModalWindow(infoModalWindow);
    })
    .catch((err) => {
      console.log(err);
    });
};

const handleLogoClick = () => {
  getCardList()
    .then((cards) => {
      const sortedCards = [...cards].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
      const usersMap = new Map();

      cards.forEach((card) => {
        const owner = card.owner;
        if (!owner) return;
        if (!usersMap.has(owner._id)) {
          usersMap.set(owner._id, { name: owner.name, count: 0 });
        }
        usersMap.get(owner._id).count += 1;
      });

      const users = Array.from(usersMap.values());
      const maxCards = users.reduce(
        (max, user) => Math.max(max, user.count),
        0
      );

      infoModalTitle.textContent = "Статистика пользователей";
      infoModalList.replaceChildren(
        createInfoString(
          "Первая создана:",
          sortedCards.length ? formatDate(new Date(sortedCards[0].createdAt)) : "—"
        ),
        createInfoString(
          "Последняя создана:",
          sortedCards.length
            ? formatDate(new Date(sortedCards[sortedCards.length - 1].createdAt))
            : "—"
        ),
        createInfoString("Всего пользователей:", String(users.length)),
        createInfoString("Максимум карточек от одного:", String(maxCards))
      );
      infoModalText.textContent = "Все пользователи";
      infoModalUsers.replaceChildren(
        ...users.map((user) => createUserBadge(user.name))
      );

      openModalWindow(infoModalWindow);
    })
    .catch((err) => {
      console.log(err);
    });
};

const handleProfileFormSubmit = (evt) => {
  evt.preventDefault();

  setUserInfo({
    name: profileTitleInput.value,
    about: profileDescriptionInput.value,
  })
    .then((userData) => {
      profileTitle.textContent = userData.name;
      profileDescription.textContent = userData.about;
      closeModalWindow(profileFormModalWindow);
    })
    .catch((err) => {
      console.log(err);
    });
};

const handleAvatarFromSubmit = (evt) => {
  evt.preventDefault();

  setUserAvatar({ avatar: avatarInput.value })
    .then((userData) => {
      profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
      closeModalWindow(avatarFormModalWindow);
    })
    .catch((err) => {
      console.log(err);
    });
};

const handleCardFormSubmit = (evt) => {
  evt.preventDefault();

  addCard({
    name: cardNameInput.value,
    link: cardLinkInput.value,
  })
    .then((cardData) => {
      placesWrap.prepend(
        createCardElement(cardData, {
          onPreviewPicture: handlePreviewPicture,
          onLikeIcon: handleLikeClick,
          onDeleteCard: handleDeleteCard,
          onInfoClick: handleInfoClick,
          isOwner: isOwnerCard(cardData),
          isLiked: isCardLiked(cardData),
        })
      );
      closeModalWindow(cardFormModalWindow);
    })
    .catch((err) => {
      console.log(err);
    });
};

// EventListeners
profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFromSubmit);
removeCardForm.addEventListener("submit", handleRemoveCardSubmit);

openProfileFormButton.addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  clearValidation(profileForm, validationSettings);
  openModalWindow(profileFormModalWindow);
});

profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  clearValidation(avatarForm, validationSettings);
  openModalWindow(avatarFormModalWindow);
});

openCardFormButton.addEventListener("click", () => {
  cardForm.reset();
  clearValidation(cardForm, validationSettings);
  openModalWindow(cardFormModalWindow);
});

if (logoElement) {
  logoElement.addEventListener("click", handleLogoClick);
}

// отображение карточек и профиля с сервера
const status = document.createElement("p");
status.setAttribute("role", "status");
status.style.textAlign = "center";
status.textContent = "Загружаем профиль и карточки…";
placesWrap.before(status);
Promise.all([getCardList(), getUserInfo()])
  .then(([cards, userData]) => {
    status.remove();
    currentUser = userData;

    profileTitle.textContent = userData.name;
    profileDescription.textContent = userData.about;
    profileAvatar.style.backgroundImage = `url(${userData.avatar})`;

    cards.forEach((cardData) => {
      placesWrap.append(
        createCardElement(cardData, {
          onPreviewPicture: handlePreviewPicture,
          onLikeIcon: handleLikeClick,
          onDeleteCard: handleDeleteCard,
          onInfoClick: handleInfoClick,
          isOwner: isOwnerCard(cardData),
          isLiked: isCardLiked(cardData),
        })
      );
    });
  })
  .catch((err) => {
    status.textContent = "Не удалось загрузить данные. Обновите страницу, чтобы повторить.";
  });

// настраиваем обработчики закрытия попапов
const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});

enableValidation(validationSettings);
