# Nexus Empresarial AI - Guia de Início Rápido

## ✅ PASSO 1: Colocar o Site no Ar (Comece AQUI)

Este é o passo imediato para você começar a vender sua ideia. Vamos colocar a parte visual (Frontend) online para que seus clientes possam acessar.

**Você não precisa de servidor (Backend) agora.** O app está configurado para funcionar em "Modo Demonstração" com dados fictícios nas tabelas, mas com a IA (Gemini) funcionando de verdade no chat e ferramentas.

### Como fazer (Grátis via Vercel):

1.  Crie uma conta em [vercel.com](https://vercel.com) (é grátis).
2.  Conecte seu GitHub e importe este projeto.
3.  Nas configurações de Deploy da Vercel, procure por **"Environment Variables"** (Variáveis de Ambiente).
4.  **IMPORTANTE:** Você precisa adicionar a chave da IA para ela funcionar no site online:
    *   Name (Nome): `API_KEY`
    *   Value (Valor): `Sua_Chave_do_Google_Gemini_Aqui`
5.  Clique em Deploy.
6.  **Pronto!** Você terá um link (ex: `nexus-ai.vercel.app`) funcional para enviar aos clientes.

---

## 🚀 PASSO 2: Criar o Servidor Real (Fase Futura)

Só faça isso quando tiver clientes pagantes e precisar salvar dados reais (login real, histórico salvo no banco de dados, cadastro de usuários).

1.  Crie uma nova pasta no seu computador para o backend.
2.  Copie o arquivo `backend/server.js` deste projeto para lá.
3.  Hospede esse arquivo em serviços como **Render**, **Railway** ou **Fly.io**.
4.  Volte neste código (Frontend) e atualize o arquivo `config.ts`:
    *   Mude `USE_MOCK_DATA` para `false`
    *   Mude `API_BASE_URL` para a `'Url_Do_Seu_Servidor_Novo'`

---

## Estrutura do Código

*   `/src`: Todo o visual do aplicativo.
*   `/services`: Conexão com Google Gemini e API.
*   `/backend`: Código de exemplo para quando você for para o Passo 2.
