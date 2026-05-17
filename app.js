const defaultServices = [
  {
    id: 1,
    title: "Создание лендинга под ключ",
    author: "Алексей В.",
    price: 9000,
    rating: 4.9,
    reviewsCount: 10,
  },
  {
    id: 2,
    title: "Настройка Docker контейнеров",
    author: "Михаил К.",
    price: 5500,
    rating: 5.0,
    reviewsCount: 3,
  },
  {
    id: 3,
    title: "Интерфейсы в Figma (UI/UX)",
    author: "Анна М.",
    price: 4000,
    rating: 4.2,
    reviewsCount: 15,
  },
];

let services =
  JSON.parse(localStorage.getItem("sf_services")) || defaultServices;
let orders = JSON.parse(localStorage.getItem("sf_orders")) || [];
let currentOrderId = null;

function switchTab(tabId) {
  document
    .querySelectorAll(".tab-content")
    .forEach((el) => el.classList.remove("active"));
  document
    .querySelectorAll(".tab-btn")
    .forEach((el) => el.classList.remove("active"));

  document.getElementById(tabId).classList.add("active");
  document.getElementById(`btn-${tabId}`).classList.add("active");
  render();
}

// Открытие сделки
function createOrder(serviceId) {
  const service = services.find((s) => s.id === serviceId);
  const newOrder = {
    id: Date.now(),
    serviceId: service.id,
    title: service.title,
    author: service.author,
    price: service.price,
    status: "В работе",
  };
  orders.unshift(newOrder);
  save();
  switchTab("orders");
}

// завершения работы
function openCompleteModal(orderId) {
  currentOrderId = orderId;
  document.getElementById("rating-modal").style.display = "flex";
}

function closeRatingModal() {
  document.getElementById("rating-modal").style.display = "none";
  currentOrderId = null;
}

function submitRating() {
  const order = orders.find((o) => o.id === currentOrderId);
  const ratingVal = parseFloat(document.getElementById("rating-value").value);
  const service = services.find((s) => s.id === order.serviceId);

  if (service) {
    let totalScore = service.rating * service.reviewsCount;
    service.reviewsCount += 1;
    service.rating = parseFloat(
      ((totalScore + ratingVal) / service.reviewsCount).toFixed(1),
    );
  }

  order.status = "Завершен";
  save();
  closeRatingModal();
  render();
}

// спор
function openDispute(orderId) {
  if (
    confirm(
      "Открыть официальный спор? Средства заблокируются до решения арбитра.",
    )
  ) {
    orders.find((o) => o.id === orderId).status = "Спор";
    save();
    render();
  }
}

function resolveDispute(orderId, decision) {
  const order = orders.find((o) => o.id === orderId);
  order.status = decision === "refund" ? "Возврат" : "Завершен";
  save();
  render();
}

// память браузера
function save() {
  localStorage.setItem("sf_services", JSON.stringify(services));
  localStorage.setItem("sf_orders", JSON.stringify(orders));
}

function render() {
  // Каталога услуг
  const sList = document.getElementById("services-list");
  sList.innerHTML = services
    .map(
      (s) => `
        <div class="card">
            <div>
                <div class="card-title">${s.title}</div>
                <div class="card-author">Исполнитель: ${s.author}</div>
                <div class="card-rating">★ ${s.rating} <span>(${s.reviewsCount})</span></div>
            </div>
            <div class="card-footer">
                <div class="price">${s.price.toLocaleString()} ₽</div>
                <button onclick="createOrder(${s.id})" class="btn">Заказать</button>
            </div>
        </div>
    `,
    )
    .join("");

  // Отрисовка Сделок
  const oList = document.getElementById("orders-list");
  if (orders.length === 0) {
    oList.innerHTML = `<tr><td colspan="4" class="empty-state" style="border:none;">У вас пока нет активных сделок.</td></tr>`;
  } else {
    oList.innerHTML = orders
      .map((o) => {
        let badge = `<span class="badge badge-work">В работе</span>`;
        if (o.status === "Завершен")
          badge = `<span class="badge badge-success">Выплачено</span>`;
        if (o.status === "Спор")
          badge = `<span class="badge badge-dispute">В арбитраже</span>`;
        if (o.status === "Возврат")
          badge = `<span class="badge badge-refund">Возвращено</span>`;

        let actions = "";
        if (o.status === "В работе") {
          actions = `
                    <button onclick="openCompleteModal(${o.id})" class="btn">Принять</button>
                    <button onclick="openDispute(${o.id})" class="btn btn-secondary btn-danger">Оспорить</button>
                `;
        }

        return `
                <tr>
                    <td><strong>${o.title}</strong><br><span style="font-size:12px; color:#6b7280">${o.author}</span></td>
                    <td style="font-weight:600;">${o.price.toLocaleString()} ₽</td>
                    <td>${badge}</td>
                    <td style="text-align: right;">${actions}</td>
                </tr>
            `;
      })
      .join("");
  }

  // панель Арбитража
  const aList = document.getElementById("disputes-list");
  const activeDisputes = orders.filter((o) => o.status === "Спор");

  if (activeDisputes.length === 0) {
    aList.innerHTML = `<div class="empty-state">Нет открытых споров.</div>`;
  } else {
    aList.innerHTML = activeDisputes
      .map(
        (o) => `
            <div class="dispute-box">
                <div class="dispute-info">
                    <div style="font-weight:600; font-size:14px;">Контракт: ${o.title}</div>
                    <p>Заморожено: <strong>${o.price} ₽</strong> | Подрядчик: ${o.author}</p>
                </div>
                <div>
                    <button onclick="resolveDispute(${o.id}, 'refund')" class="btn btn-secondary">Вернуть клиенту</button>
                    <button onclick="resolveDispute(${o.id}, 'payout')" class="btn" style="margin-left:6px;">Выдать автору</button>
                </div>
            </div>
        `,
      )
      .join("");
  }
}

render();
