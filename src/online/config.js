// Endereço do projeto no Firebase. Não é segredo: quem protege os dados é o firestore.rules.
// Se for null, o site funciona só neste navegador, sem login.
const PROJETO = {
  apiKey: 'AIzaSyB0WDLfANsedg_PTt-9AASzDHoPtEEGQVg',
  authDomain: 'bolao-c195e.firebaseapp.com',
  projectId: 'bolao-c195e',
}

// `npm run dev -- --mode simulador` usa o simulador local, sem dados reais.
export const SIMULADOR = import.meta.env.MODE === 'simulador'
export const CONFIG = SIMULADOR ? { apiKey: 'demo', projectId: 'demo-bolao', authDomain: 'localhost' } : PROJETO
