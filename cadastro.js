const baseURL = "https://lupafit.vercel.app";

const nomeInput = document.getElementById("nome");
const cpfInput = document.getElementById("cpf");
const cadastrarBtn = document.getElementById("cadastrar-btn");

const token = localStorage.getItem("token");

// =========================
// PROTEÇÃO (SEM TOKEN NÃO ENTRA)
// =========================
if (!token) {
    alert("Faça login primeiro");
    window.location.href = "admin.html";
}

// =========================
// CADASTRAR USUÁRIO
// =========================
cadastrarBtn.addEventListener("click", async () => {
    const nome = nomeInput.value.trim();
    const cpf = limparCPF(cpfInput.value);

    if (!nome || !cpf) {
        alert("Preencha todos os campos");
        return;
    }

    if (cpf.length !== 11) {
        alert("CPF inválido");
        return;
    }

    try {
        const res = await fetch(`${baseURL}/usuarios`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                nome: nome,
                cpf: cpf,
                ativo: true
            })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.error);
            return;
        }

        alert("Usuário cadastrado com sucesso!");

        nomeInput.value = "";
        cpfInput.value = "";

    } catch (err) {
        console.error(err);
        alert("Erro ao cadastrar usuário");
    }
});

// =========================
// LIMPAR CPF
// =========================
function limparCPF(cpf) {
    return cpf.replace(/\D/g, "");
}

// =========================
// MÁSCARA CPF
// =========================
cpfInput.addEventListener("input", () => {
    let cpf = limparCPF(cpfInput.value);

    if (cpf.length > 11) cpf = cpf.slice(0, 11);

    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
    cpf = cpf.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

    cpfInput.value = cpf;
});