export const ORDER_STATUS_LABEL: Record<string, string> = {
  new: "Новая",
  confirmed: "Подтверждена",
  processing: "В работе",
  ready: "Готова к выдаче",
  done: "Выполнена",
  cancelled: "Отменена",
};

export const ORDER_STATUS_HINT: Record<string, string> = {
  new: "Мы получили заявку и скоро свяжемся",
  confirmed: "Заявка подтверждена",
  processing: "Собираем и готовим заказ",
  ready: "Можно забирать или ждите доставку",
  done: "Заказ завершён",
  cancelled: "Заявка отменена",
};

export function statusLabel(s: string) {
  return ORDER_STATUS_LABEL[s] || s;
}
