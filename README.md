# Álbum de casamento — Andriellen & Felipe

Projeto mobile-first para Cloudflare Pages + Functions/Workers + D1 + R2. A galeria começa vazia. Não há contagem regressiva nem conteúdo fictício.

## Antes de publicar

Você precisa de contas gratuitas no GitHub e Cloudflare. **Não habilite plano pago, não cadastre cartão e não aceite upgrade.** O uso precisa permanecer dentro das cotas gratuitas. O R2 gratuito oferece 10 GB-mês de armazenamento; o limite pode ser atingido com vídeos.

## 1. Criar o repositório no GitHub

1. Entre em https://github.com e crie um repositório **album-andriellen-felipe** (Private ou Public).
2. Envie todos os arquivos desta pasta para a raiz do repositório. Pode usar **Add file → Upload files** e arrastar o conteúdo extraído do ZIP.
3. Faça Commit changes.

## 2. Criar recursos na Cloudflare

1. Entre em https://dash.cloudflare.com.
2. **Workers & Pages → D1 SQL Database → Create database**. Nome: `album-andriellen-felipe`.
3. Abra o banco, execute o conteúdo de `migrations/0001_init.sql` na aba **Console**.
4. **R2 Object Storage → Create bucket**. Nome: `album-andriellen-felipe-photos`. Mantenha no plano gratuito; não habilite recursos pagos.
5. **Workers & Pages → Create application → Pages → Connect to Git**. Autorize GitHub e selecione `album-andriellen-felipe`.
6. Configuração de build: Framework preset `Vite` (ou None), Build command `npm run build`, Build output directory `dist`.
7. Antes de concluir, abra as configurações avançadas e adicione bindings:
   - D1 database: Variable name `DB`, selecione `album-andriellen-felipe`.
   - R2 bucket: Variable name `PHOTOS`, selecione `album-andriellen-felipe-photos`.
8. Deploy. A Cloudflare mostrará o endereço real `*.pages.dev`. Use exatamente esse endereço depois de testar.

> Se a tela de criação não oferecer bindings antes do primeiro deploy, faça o primeiro deploy, depois vá em Pages → seu projeto → Settings → Functions → D1 database bindings / R2 bucket bindings e adicione os mesmos nomes. Faça novo deploy.

## 3. Segredos do projeto

Em Pages → seu projeto → Settings → Variables and Secrets → Production, crie **secrets** (não variáveis públicas):
- `ADMIN_SETUP_KEY`: uma chave aleatória longa que você mesmo cria e guarda. Exemplo de formato: 32+ caracteres aleatórios. Ela será digitada apenas uma vez na tela de primeiro acesso.
- `SESSION_SECRET`: outra chave aleatória longa e diferente, usada para assinar sessões. Não reutilize a chave de configuração.

Não coloque essas chaves no GitHub, no código, em mensagens públicas ou em variáveis expostas ao navegador. Depois de salvar os secrets, faça novo deploy.

## 4. Primeiro acesso administrativo

1. Abra `https://SEU-PROJETO.pages.dev` e clique em **Administração** no rodapé.
2. Na primeira visita, informe `ADMIN_SETUP_KEY`, escolha um usuário (3–40 caracteres) e uma senha forte de pelo menos 12 caracteres. O casal define as próprias credenciais.
3. Depois do cadastro, a chave de configuração deixa de funcionar. Guarde usuário e senha em local seguro.
4. Para trocar a senha: Administração → entrar → Trocar senha.

A senha é armazenada com PBKDF2-SHA-256 e salt; a sessão usa cookie HttpOnly, Secure e SameSite=Strict. O segredo de sessão nunca é enviado ao navegador.

## 5. Funcionalidades

- Envio público sem cadastro: nome e recado opcionais; até 10 arquivos por envio; 20 MB por arquivo; JPG, PNG, HEIC/HEIF, MP4 e MOV.
- Galeria pública com contador, busca, filtros e visualização ampliada.
- Modo telão só exibe itens visíveis.
- Admin: editar nome/recado, ocultar/mostrar, excluir, baixar item e baixar ZIP de todos os arquivos.
- Mídias e metadados persistidos em R2 e D1.

## 6. Testes obrigatórios antes de compartilhar o QR

1. Abrir o endereço `pages.dev` no celular e conferir a aparência.
2. Enviar uma foto real de teste e verificar contador/galeria.
3. Enviar vídeo e, se possível, HEIC de iPhone.
4. Entrar no Admin, editar texto, ocultar e mostrar o item; confirmar que oculto some da galeria e do telão.
5. Testar download individual, ZIP, exclusão e troca de senha.
6. Apagar os arquivos de teste antes do casamento.

## Limites e observações importantes

- O navegador envia cada arquivo em uma requisição separada para respeitar os limites de tamanho de corpo da plataforma; até 10 arquivos podem ser selecionados na mesma operação. Se a conexão cair no meio, alguns arquivos anteriores podem já ter sido recebidos.
- HEIC/HEIF é aceito e armazenado original; o navegador tenta gerar uma prévia JPEG com heic2any. Se a conversão não funcionar naquele aparelho, o original continua salvo, mas alguns navegadores não exibem HEIC diretamente.
- MOV pode não tocar em todos os navegadores; MP4 H.264 é o formato de vídeo mais compatível.
- O endpoint de mídia pública serve arquivos visíveis; itens ocultos são bloqueados.
- A chave `ADMIN_SETUP_KEY` protege o primeiro cadastro. Configure-a antes de divulgar o endereço.
- Não existe garantia de uso ilimitado gratuito. Monitore os limites do plano Free. Se a conta mostrar cobrança, pare e não confirme.
- O domínio antigo `mobilefalcon.chatgpt.site` não é transferido automaticamente. A Cloudflare atribui um endereço `pages.dev`; domínio próprio exigiria acesso ao DNS do domínio.
