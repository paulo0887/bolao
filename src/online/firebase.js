import { initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider, connectAuthEmulator, getAuth, onAuthStateChanged, signInWithCredential, signInWithPopup, signOut,
} from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'
import { connectFirestoreEmulator as conectarAvulso, getFirestore as abrirAvulso } from 'firebase/firestore/lite'
import { CONFIG, SIMULADOR } from './config'

const app = initializeApp(CONFIG)
const auth = getAuth(app)
auth.languageCode = 'pt-BR'
export const db = getFirestore(app)
// Consultas avulsas, fora da conexão ao vivo. Veja buscarPalpites em banco.js.
export const dbAvulso = abrirAvulso(app)

if (SIMULADOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8085)
  conectarAvulso(dbAvulso, '127.0.0.1', 8085)
  // Entra com uma conta de mentira, para testar com várias pessoas.
  window.entrarTeste = (nome) =>
    signInWithCredential(auth, GoogleAuthProvider.credential(
      JSON.stringify({ sub: nome, email: `${nome}@exemplo.test`, email_verified: true, name: nome })
    ))
}

export const observarConta = (avisar) => onAuthStateChanged(auth, avisar)
export const sairDaConta = () => signOut(auth)

const ERROS = {
  'auth/popup-closed-by-user': null,
  'auth/cancelled-popup-request': null,
  'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Permita janelas deste site e tente de novo.',
  'auth/network-request-failed': 'Sem conexão. Confira a internet e tente de novo.',
}

// Devolve a mensagem de erro, ou null se entrou ou se a pessoa desistiu.
export async function entrarComGoogle() {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider())
    return null
  } catch ({ code }) {
    return code in ERROS ? ERROS[code] : 'Não deu para entrar com o Google. Tente de novo.'
  }
}
