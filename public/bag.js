const bagLooks = [];

function refreshBag() {
  document.querySelector('[data-bag-count]').textContent = bagLooks.length;
  const list = document.querySelector('[data-bag-items]');
  list.replaceChildren(
    ...bagLooks.map((look) => {
      const item = document.createElement('li');
      item.textContent = look.title;
      return item;
    }),
  );
}

export function addToBag(look) {
  if (bagLooks.some((saved) => saved.id === look.id)) return;
  bagLooks.push(look);
  refreshBag();
}

async function submitOrder(event) {
  event.preventDefault();
  const message = document.querySelector('[data-form-message]');
  if (!bagLooks.length) {
    message.textContent = 'Сагс хоосон байна.';
    return;
  }
  const form = new FormData(event.target);
  try {
    const response = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.get('name'),
        phone: form.get('phone'),
        lookIds: bagLooks.map((look) => look.id),
      }),
    });
    const result = await response.json();
    message.textContent = result.message ?? result.error;
  } catch {
    message.textContent = 'Илгээж чадсангүй. Дахин оролдоно уу.';
  }
}

export function setupBag() {
  const dialog = document.querySelector('[data-bag]');
  document.querySelector('[data-open-bag]').addEventListener('click', () => dialog.showModal());
  document.querySelector('[data-close-bag]').addEventListener('click', () => dialog.close());
  document.querySelector('[data-order-form]').addEventListener('submit', submitOrder);
}
