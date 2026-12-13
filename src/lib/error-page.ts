export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="uz">
  <head>
    <meta charset="utf-8" />
    <title>Sahifa yuklanmadi</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; color-scheme: dark; background: #0B0B0C; color: #FFFFFF; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #b8b8bc; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #C6F432; color: #0B0B0C; }
      .secondary { background: #29292b; color: #FFFFFF; border-color: #77777c; }
      :focus-visible { outline: 2px solid #C6F432; outline-offset: 3px; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Sahifa yuklanmadi</h1>
      <p>Xatolik yuz berdi. Sahifani yangilang yoki bosh sahifaga qayting.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Qayta urinish</button>
        <a class="secondary" href="/">Bosh sahifaga</a>
      </div>
    </div>
  </body>
</html>`;
}
