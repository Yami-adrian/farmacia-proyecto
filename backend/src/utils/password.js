// Fortaleza de contraseñas: débil, intermedio o fuerte
export const nivelPassword = (password = "") => {
    const tipos = [
        /[a-z]/.test(password),
        /[A-Z]/.test(password),
        /[0-9]/.test(password),
        /[^A-Za-z0-9]/.test(password)
    ].filter(Boolean).length;

    if (password.length >= 10 && tipos === 4) return "fuerte";
    if (password.length >= 8 && tipos >= 3) return "intermedio";
    return "débil";
};
