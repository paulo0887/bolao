const Icone = ({ children }) => <svg className="desenho" viewBox="0 0 24 24" aria-hidden="true">{children}</svg>;

export const IconeJogos = () => <Icone><path d="M3 5h18v14H3zM12 5v14" /><circle cx="12" cy="12" r="3" /></Icone>;
export const IconePalpitar = () => <Icone><path d="M4 20l1-5L16 4l4 4L9 19z" /></Icone>;
export const IconeClassificacao = () => <Icone><path d="M4 20v-7h5v7M9 20V5h6v15M15 20V10h5v10" /></Icone>;
export const IconeConta = () => <Icone><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 4-7 8-7s7 2 8 7" /></Icone>;
export const IconeOpcoes = () => <Icone><path d="M12 5v.01M12 12v.01M12 19v.01" strokeWidth="3.5" strokeLinecap="round" /></Icone>;
export const IconeCerto = () => <Icone><path d="M5 12.5l4.500 4.500L19 7.500" /></Icone>;
export const IconeFiltro = () => <Icone><path d="M4 7h16M7 12h10M10 17h4" /></Icone>;
export const IconeSeta = () => <Icone><path d="M9 6l6 6-6 6" /></Icone>;
export const IconeFechar = () => <Icone><path d="M6 6l12 12M18 6L6 18" /></Icone>;
