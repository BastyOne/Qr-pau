# Regalo Navidad — Vale de Uñas para Pau

Proyecto completo listo para usar: **tarjeta web interactiva** (pase VIP sellado + gift card 3D holográfica + modal con WhatsApp) y **estudio de tarjeta QR imprimible** con la paleta oficial.

## Paleta de colores

| # | Color | Nombre | Hex | Uso principal |
|---|-------|--------|-----|---------------|
| 1 | Burdeo / Rojo oscuro | Vino Navidad | `#6D1A36` | Fondos protagonistas, tipografía y ojos del QR |
| 2 | Malva | Malva suave | `#B57C99` | Marcos suaves, detalles y degradados |
| 3 | Rosado / Fucsia | Fucsia vibrante | `#E03A7E` | Sello de lacre, acentos y botón principal |
| 4 | Amarillo mostaza | Mostaza cálido | `#D9A426` | Bordes finos, destellos y aro del monograma |
| 5 | Celeste | Celeste cielo | `#7EC8E3` | Contraste fresco y micro-destellos |

## Qué incluye la carpeta

```
regalo-navidad-unas/
├── web/                         ← La tarjeta que abre Pau al escanear el QR
│   ├── index.html               ← Pase VIP sellado + gift card 3D + modal de canje
│   ├── styles.css               ← Diseño elegante dark-burdeo con efecto 3D holográfico
│   ├── script.js                ← Animación de apertura, confeti, brillo 3D y WhatsApp
│   └── config.js                ← Aquí puedes poner tu número de WhatsApp y código del pase
│
└── imprimir-qr/                 ← Estudio para imprimir la tarjetita con el QR bonito
    ├── tarjeta-qr.html          ← Ábrelo en tu navegador (Chrome/Safari)
    ├── qr-engine.js             ← Generador QR offline (corrección alta nivel H)
    └── qr-styles.css            ← Estilos y medidas reales de impresión (mm)
```

## Cómo dejarlo listo en 3 pasos rápidos

### 1. (Opcional) Pon tu número de WhatsApp y tu nombre
Abre [`web/config.js`](web/config.js) con cualquier editor de texto:
- `whatsappNumber`: tu número con código de país y sin `+` ni espacios (ej. `"56912345678"`).
  - *Si lo dejas vacío, igual funciona:* abre WhatsApp con el mensaje listo para que ella elija tu chat.
- `senderName`: tu nombre si quieres firmar (ej. `"Bastián"`). Si lo dejas vacío dice *"Con cariño · Feliz Navidad"*.

### 2. Sube la carpeta `web/` a un link público
Para que el QR abra desde el celular de Pau, la forma más rápida y gratis es **Netlify Drop**:
1. Entra a https://app.netlify.com/drop
2. Arrastra la carpeta **`web/`** (solo esa carpeta).
3. Copia el link que te entrega (ej. `https://algo-bonito.netlify.app`).

*(También sirve Vercel, GitHub Pages o Cloudflare Pages.)*

### 3. Genera e imprime la tarjeta QR bonita
1. Abre [`imprimir-qr/tarjeta-qr.html`](imprimir-qr/tarjeta-qr.html) en tu navegador.
2. Pega tu link público en el campo **Link de la tarjeta web (URL)**.
3. Elige:
   - **Tamaño:** *Gift Card (9×6 cm)* ideal para esconder dentro de otro regalo, o *Postal A6 (10.5×14.8 cm)*.
   - **Tema:** *Burdeo elegante* o *Marfil editorial* (ahorra tinta).
4. Escanea la pantalla con tu celular para probar que abre tu link.
5. Haz clic en **Imprimir / Guardar PDF** (usa cartulina opalina/couché de 200–300 g si puedes, escala **100%**).
   - También puedes descargar el QR suelto en **SVG** o **PNG**.
