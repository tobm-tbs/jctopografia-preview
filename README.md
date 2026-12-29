# JC Topografia e Meio Ambiente

Site institucional focado em geração e qualificação de leads para o WhatsApp **(35) 99824-8013**.

## Hospedagem Oficial Recomendada: Registro.br + Cloudflare Pages

- **Domínio:** Registrar o `.com.br` no [Registro.br](https://registro.br).
- **Hospedagem (Plano Grátis / Free):**
  - Tráfego e requisições estáticas **ilimitados**
  - Uso comercial permitido no plano gratuito
  - SSL/HTTPS automático e proteção DDoS
  - Até 500 builds/mês e 100 domínios personalizados por projeto
  - **Email Routing gratuito** para redirecionar `contato@seudominio.com.br` para o Gmail da empresa

### Passo a passo de publicação na Cloudflare Pages
1. Acesse [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Selecione o repositório do projeto.
3. Em **Build settings**:
   - **Framework preset:** `None`
   - **Build command:** *(deixar vazio)*
   - **Build output directory:** `/` (raiz)
4. Após o deploy, vá em **Custom domains**, adicione o domínio `.com.br` e atualize os servidores DNS no Registro.br.
