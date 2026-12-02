# IdadeExata

Site gratuito para calcular idade, comparar nascimentos e explorar diferenças entre datas.

## Desenvolvimento

Requer Node.js 22 ou superior.

```bash
npm install
npm run dev
```

## Verificação

```bash
npm test
npm run build
```

## Publicação na Cloudflare Pages

Conecte este repositório (`conceicaorodney56-del/idadeexata`) à Cloudflare Pages usando a integração Git.

- **Branch de produção:** `main`
- **Comando de build:** `npm run build`
- **Diretório de saída:** `dist`
- **Diretório raiz:** `/`
- **Versão do Node.js:** `22`

Depois da primeira publicação, cada push na branch `main` gera uma nova implantação automaticamente.

Aplicação client-side em React, TypeScript e Vite. Nomes e datas são processados localmente no navegador. Nenhum backend ou banco de dados é necessário.


## Publicação automática na Cloudflare Workers

O projeto publica os arquivos estáticos do Vite no Worker `idadeexatacombr26` usando `wrangler.jsonc`.

Configure estes dois secrets no repositório GitHub em **Settings → Secrets and variables → Actions → New repository secret**:

- `CLOUDFLARE_API_TOKEN`: token da Cloudflare com permissão para editar Workers.
- `CLOUDFLARE_ACCOUNT_ID`: ID da conta Cloudflare.

Depois de salvar os secrets, cada push na branch `main` executa testes, build e publicação automática.
