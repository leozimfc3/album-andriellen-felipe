# Álbum de casamento — Andriellen & Felipe

Álbum mobile-first do casamento em 13 de fevereiro de 2027, às 17h. Frontend Vite, funções serverless da Vercel e Supabase Database + Storage privado.

## Stack e publicação

- Vercel Hobby: hospedagem e funções API.
- Supabase Free: banco de dados e bucket privado `album-casamento`.
- Upload direto do navegador para o Supabase com URL temporária assinada. O arquivo não passa pelo limite de corpo de requisição das funções Vercel.
- Não é necessário cartão ou plano pago para o caminho inicial. Os limites gratuitos de armazenamento e uso continuam valendo.

## Variáveis de ambiente na Vercel

Cadastre em Project → Settings → Environment Variables, para Production, Preview e Development:

- `SUPABASE_URL`: Project URL do Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: chave service_role do Supabase. **Segredo exclusivo do servidor; nunca use prefixo VITE_ nem coloque no frontend.**
- `SESSION_SECRET`: segredo aleatório forte com pelo menos 32 caracteres.
- `ADMIN_SETUP_KEY`: chave aleatória forte usada uma única vez para criar o primeiro usuário administrador.

Não coloque valores reais em commits, issues ou neste README.

## Supabase

O SQL da Parte 1 cria as tabelas `album_media`, `album_admin`, `album_settings`, ativa RLS e cria o bucket privado `album-casamento`. Confirme que o bucket aceita JPG, PNG, HEIC, HEIF, MP4 e MOV e que o limite por arquivo é 50 MB (máximo do Supabase Free); a API limita fotos a 20 MB e vídeos a 50 MB, e tenta ajustar o bucket automaticamente no primeiro upload. A chave service_role é usada somente nas funções API.

## Desenvolvimento

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```

## Administração

No site, abra Administração. No primeiro acesso, informe `ADMIN_SETUP_KEY`, usuário e senha (mínimo 12 caracteres). A senha é armazenada como hash PBKDF2 com salt; a sessão usa cookie HttpOnly, Secure e SameSite. Depois é possível alterar a senha, editar nome/recado, ocultar/mostrar, excluir, baixar mídias e editar os textos públicos.

## Limites e cuidados

- Fotos têm limite de 20 MB e vídeos de 50 MB (teto do plano gratuito do Supabase; 100 MB exigiria plano pago ou outro armazenamento) e cada seleção aceita até 10 arquivos. Cada pessoa pode enviar no máximo 2 vídeos: o navegador guarda um contador no aparelho e, quando o nome é informado, o servidor também conta os vídeos já enviados com o mesmo nome. Fotos não têm esse limite por pessoa.
- O plano gratuito do Supabase tem cota de armazenamento e pode pausar projetos gratuitos sem atividade por um período. Monitore o uso no painel.
- O ZIP de todas as mídias é montado em memória pela função serverless; para bibliotecas muito grandes, prefira baixar individualmente.
- A galeria gera URLs assinadas temporárias; ao expirar, a página deve ser recarregada para obter URLs novas.
- Faça um teste real em celular antes de divulgar o QR Code.
