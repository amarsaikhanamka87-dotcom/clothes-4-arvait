export function assetUrl(path) {
  return path.startsWith('/') ? path : `/${path}`;
}

export function createMedia(look) {
  const image = new Image();
  image.alt = look.title;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.src = assetUrl(look.image);
  if (look.position) image.style.objectPosition = look.position;
  return image;
}

export function formatPrice(price) {
  if (!price) return 'Үнийг Instagram-аар асуух';
  return `${price.toLocaleString('mn-MN')}₮`;
}

export function renderLookList(container, looks, onSelect, onAdd) {
  container.replaceChildren(
    ...looks.map((look, index) => {
      const card = document.createElement('article');
      card.className = 'look-card';
      card.innerHTML = `
        <div class="look-card-media"><span class="look-card-heart">♡</span></div>
        <div class="look-card-row"><span></span><button class="add-button" type="button" aria-label="Сагсанд нэмэх">+</button></div>
        <p class="look-card-price"></p>
        <a class="look-card-link">Дэлгэрэнгүй →</a>`;
      card.querySelector('.look-card-link').href = `/looks/${look.id}`;
      card.querySelector('.look-card-media').prepend(createMedia(look));
      card.querySelector('.look-card-row span').textContent = look.title;
      card.querySelector('.look-card-price').textContent = `${look.category} · ${formatPrice(look.price)}`;
      card.addEventListener('click', (event) => {
        if (event.target.closest('a')) return;
        onSelect(index);
      });
      card.querySelector('.add-button').addEventListener('click', (event) => {
        event.stopPropagation();
        onAdd(look);
      });
      return card;
    }),
  );
}

export function renderInsta(container, looks) {
  const posts = [...looks, { title: 'Hüree Party', image: '/images/huree-party.jpg', position: '50% 60%', link: 'https://www.instagram.com/durvun_arvait_brand/reel/DgUhRMYDReq/' }];
  container.replaceChildren(
    ...posts.map((post) => {
      const link = document.createElement('a');
      link.href = post.link;
      link.target = '_blank';
      link.rel = 'noopener';
      link.append(createMedia(post));
      return link;
    }),
  );
}
