# Aplicativo Windows — Escala TJCE 9.0

O diretório `desktop/` contém o cliente Windows institucional da **Escala TJCE – Procuradorias Cíveis**.

O aplicativo é uma interface desktop para a mesma aplicação web institucional. Ele **não duplica a base de dados**: utiliza o mesmo backend FastAPI, o mesmo PostgreSQL, os mesmos usuários e a mesma auditoria.

## Experiência do usuário

Depois de instalado, o usuário abre **Escala TJCE - Procuradorias Cíveis** pelo Menu Iniciar ou pelo atalho da Área de Trabalho.

O usuário final **não precisa informar endereço de servidor**. O endereço HTTPS é gravado no pacote durante a geração do instalador pela TI.

Se um pacote de produção for gerado sem endereço institucional, o aplicativo bloqueia a configuração manual e orienta o usuário a solicitar um instalador correto à TI.

## Gerar o instalador pela GitHub Actions

O workflow `.github/workflows/desktop-windows.yml` gera dois pacotes x64:

- `.exe` — instalador NSIS por usuário;
- `.msi` — pacote MSI para implantação institucional.

A TI deve cadastrar no repositório a variável de Actions:

`ESCALA_TJCE_SERVER_URL=https://endereco-real-da-intranet/`

O workflow também pode ser executado manualmente informando `server_url`.

A geração é interrompida se o endereço estiver vazio ou se não usar HTTPS.

## Build local para desenvolvimento

Em desenvolvimento, é permitido informar manualmente um endereço para teste:

```powershell
cd desktop
npm install
npm start
```

Para empacotar localmente, preencha `desktop/app-config.json` com um endereço HTTPS válido e execute:

```powershell
npm run check
npm run dist:win
```

Os arquivos serão gravados em `desktop/dist/`.

## Segurança

O cliente:

- mantém `nodeIntegration` desabilitado;
- usa `contextIsolation` e sandbox;
- nega solicitações de permissão do Chromium;
- impede navegação da janela principal para outra origem;
- abre links HTTPS externos no navegador padrão;
- não aceita URL com usuário, senha ou fragmento embutidos;
- não desabilita validação TLS.

Antes da distribuição institucional, a TI deve testar, assinar digitalmente o instalador conforme a política do MPCE e validar o endereço de produção.
