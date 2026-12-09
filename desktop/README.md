# Aplicativo Windows autônomo — Escala TJCE 9.1

O diretório `desktop/` contém a versão Windows **autônoma** da **Escala TJCE – Procuradorias Cíveis**.

## Como funciona

A aplicação da Área Cível é incorporada ao próprio instalador. Depois da instalação:

- não precisa de internet;
- não precisa de intranet;
- não precisa de servidor FastAPI;
- não precisa de PostgreSQL;
- não pede endereço de servidor;
- abre diretamente pela Área de Trabalho ou Menu Iniciar.

Os dados são mantidos localmente pelo perfil do aplicativo no Windows. A versão autônoma é indicada para uso individual ou em uma única estação responsável pela escala.

## Importante sobre sincronização

Por ser autônoma, esta versão **não sincroniza automaticamente** dados entre computadores. Se a unidade precisar de acesso simultâneo por vários usuários, a versão institucional cliente-servidor continua sendo a arquitetura adequada.

A aplicação local já permite exportar dados da escala em CSV. Recomenda-se manter cópias periódicas dos arquivos exportados.

## Conteúdo incorporado

O instalador empacota os arquivos de `area-civel/` diretamente nos recursos do aplicativo:

- `index.html`;
- `app.js`;
- `styles.css`;
- `mpce-logo.svg`.

Nenhum conteúdo principal é carregado da internet.

## Gerar os instaladores

No Windows:

```powershell
cd desktop
npm install
npm run check
npm run dist:win
```

São produzidos:

- instalador `.exe` (NSIS);
- pacote `.msi`.

## GitHub Actions

O workflow `.github/workflows/desktop-windows.yml` gera automaticamente os dois instaladores em Windows e publica um artefato temporário para download.

Antes de distribuição institucional, recomenda-se assinatura digital do instalador e homologação pela TI.
