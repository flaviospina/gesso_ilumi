# Gesso Ilumi — Landing Page

Página estática (HTML + CSS + JS puro) da **Gesso Ilumi** (gesso e iluminação — São Bernardo do Campo, ABC Paulista). O objetivo da página é converter a visita em um **pedido de orçamento pelo WhatsApp**.

Publicada em: **https://itthrive.com.br/ilumi**

## Estrutura

```
build/
├── index.html          # página única (header, hero, serviços, portfólio, diferenciais, transparência, CTA, footer)
├── css/style.css       # estilos (paleta via CSS custom properties: tema claro + herói escuro)
├── js/main.js          # ano no rodapé + lightbox da galeria
├── img/                # fotos reais das obras + logo.png
└── favicon.png         # gerado a partir da logo
scripts/
└── deploy_ftp.py       # deploy via FTPS para o HostGator
```

## Desenvolvimento

É estático — basta abrir `build/index.html` no navegador. Sem build tooling.

## Deploy (HostGator)

As credenciais **nunca** ficam no repositório. Defina as variáveis de ambiente e rode o script:

```bash
export ILUMI_FTP_HOST="ftp.itthrive.com.br"     # ou o hostname do servidor no cPanel
export ILUMI_FTP_USER="usuario_ftp"
export ILUMI_FTP_PASS="senha_ftp"
export ILUMI_FTP_DIR="/public_html/ilumi"        # ajuste se itthrive.com.br for addon domain
python3 scripts/deploy_ftp.py ./build
```

Alternativa sem FTP: **cPanel → File Manager**, subir o conteúdo de `build/` para a subpasta `ilumi/` do document root de itthrive.com.br.

Depois de publicar, verifique https://itthrive.com.br/ilumi: imagens carregando, botão do WhatsApp abrindo a conversa, layout no celular e cadeado de HTTPS.

## Marca

- Paleta: verde `#57AD23`, verde escuro `#3B7A16`, âmbar `#F2AE33`, grafite `#14181B`.
- Tagline: **"Gesso e luz que transformam ambientes."**
- WhatsApp: (11) 97677-0613 · Instagram: @gesso.ilumi
