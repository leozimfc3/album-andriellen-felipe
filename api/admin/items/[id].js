// Rotas aninhadas (items/:id) nao casam com [...path] nas funcoes da Vercel,
// que trata o catch-all como um unico segmento. Este arquivo explicito
// encaminha para o handler admin compartilhado (PATCH/DELETE do item).
export { default } from "../[...path].js";
