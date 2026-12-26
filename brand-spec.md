# Gesso Ilumi: direção visual

**Ideia:** a mesma sala, da laje crua à sanca acesa, conduzida pela rolagem.

- **Leitura do projeto:** landing, dono de imóvel no ABC, reconstrução completa. Variação 6, movimento 7, densidade 3, dependência de imagem 9, fidelidade à marca 8.
- **Logo:** `img/logo.png`, sempre sobre branco.
- **Tipografia:** Poppins (400, 500, 600), próxima da geometria da logo. Hospedada em `fonts/`.
- **Cor:** verde é ação, âmbar é luz, preto e branco sustentam o resto. Tokens em `css/style.css`.
- **Movimento:** GSAP e ScrollTrigger (`vendor/`), Lenis como único motor de rolagem suave. Sem Three.js: o vídeo já cumpre o papel.
- **Contato e ação única:** pedido de orçamento no WhatsApp.

## Origem das imagens

| Arquivo | Origem |
|---|---|
| `video/hero.mp4`, `img/obra-crua.jpg`, `img/sala-pronta.jpg`, `img/detalhe-*.jpg`, `img/compartilhar-*.jpg` | Geradas no Runway. São ilustrativas e a página avisa isso. |
| `img/obra-*.jpg` (exceto `obra-crua.jpg`) | Fotos reais de trabalhos da Gesso Ilumi. |

Vídeo: 1920 x 1080, 48 fps, todo quadro é keyframe. Se trocar o arquivo, atualize `HERO_BYTES` em `js/main.js`.
