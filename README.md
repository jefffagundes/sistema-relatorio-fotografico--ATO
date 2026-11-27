# Sistema de Relatório Fotográfico

Aplicação web em React + Vite para montar relatórios fotográficos e gerar PDF diretamente no navegador.

## Funcionalidades
- Protocolo/processo, assunto, rua, localização e data.
- Upload de várias imagens de uma vez (JPG, PNG e WEBP).
- Legenda individual e remoção de fotografias.
- Até 4 fotografias por página (2 colunas x 2 linhas); o sistema cria automaticamente quantas páginas forem necessárias.
- Informações complementares.
- Exportação em PDF A4.
- Não possui banco de dados nem salva histórico: os dados ficam temporariamente no navegador durante a montagem. O PDF é baixado para que o usuário salve na rede da empresa.

## Executar localmente
Requer Node.js 18 ou superior.

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente http://localhost:5173).

## Publicar na Vercel
1. Extraia o ZIP.
2. Envie a pasta `relatorio-fotografico` para um repositório GitHub.
3. Na Vercel, selecione **Add New → Project** e importe o repositório.
4. Framework Preset: **Vite**.
5. Build Command: `npm run build`.
6. Output Directory: `dist`.
7. Clique em **Deploy**.

A configuração `vercel.json` já está incluída. Não é necessário configurar banco de dados, variáveis de ambiente ou armazenamento.

## Privacidade e observações
As fotografias são carregadas e processadas localmente no navegador para montar a prévia e gerar o PDF. Esta versão não envia imagens para uma API própria nem mantém histórico no servidor. Ao fechar ou atualizar a página, os dados da montagem podem ser perdidos; baixe o PDF antes de sair.

O cabeçalho contém identificações textuais provisórias. Para reproduzir os logotipos oficiais com fidelidade, substitua os elementos de marca no arquivo `src/main.jsx` pelas imagens institucionais autorizadas.
