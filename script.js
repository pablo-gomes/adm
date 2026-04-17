const baseURL = "https://lupafit.vercel.app";

const loginBox = document.getElementById("loginBox");
const dashboard = document.getElementById("dashboard");

const usuarioInput = document.getElementById("usuario");
const senhaInput = document.getElementById("senha");
const loginBtn = document.getElementById("loginBtn");

const logoutBtn = document.getElementById("logoutBtn");
const tabela = document.getElementById("tabelaUsuarios");

// MODAL
const modal = document.getElementById("modal");
const editNome = document.getElementById("editNome");
const editCpf = document.getElementById("editCpf");
const editAtivo = document.getElementById("editAtivo");

const salvarBtn = document.getElementById("salvarBtn");
const fecharModal = document.getElementById("fecharModal");

let token = localStorage.getItem("token");
let usuarioEditando = null;

// =========================
// AUTO LOGIN
// =========================
if (token) mostrarDashboard();

// =========================
// LOGIN
// =========================
loginBtn.addEventListener("click", async () => {
    const res = await fetch(`${baseURL}/login`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            usuario: usuarioInput.value,
            senha: senhaInput.value
        })
    });

    const data = await res.json();

    if (!res.ok) {
        alert(data.error);
        return;
    }

    token = data.token;
    localStorage.setItem("token", token);
    mostrarDashboard();
});

// =========================
// DASHBOARD
// =========================
function mostrarDashboard() {
    loginBox.style.display = "none";
    dashboard.style.display = "block";
    carregarUsuarios();
}

// =========================
// LOGOUT
// =========================
logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    location.reload();
});

// =========================
// BUSCAR USUÁRIOS
// =========================
async function carregarUsuarios() {
    const res = await fetch(`${baseURL}/usuarios`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const data = await res.json();

    if (!res.ok) {
        alert(data.error);
        return;
    }

    renderUsuarios(data);
}

// =========================
// RENDER
// =========================
function renderUsuarios(lista) {
    tabela.innerHTML = "";

    lista.forEach(user => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${user.id}</td>
            <td>${user.nome}</td>
            <td>${formatCPF(user.cpf)}</td>
            <td>${user.ativo ? "🟢 Ativo" : "🔴 Inativo"}</td>
            <td>
                <button onclick="abrirModal('${user.id}', '${user.nome}', '${user.cpf}', ${user.ativo})">Editar</button>
                <button onclick="deletarUsuario('${user.id}')">Excluir</button>
            </td>
        `;

        tabela.appendChild(tr);
    });
}

// =========================
// ABRIR MODAL
// =========================
window.abrirModal = (id, nome, cpf, ativo) => {
    usuarioEditando = id;

    editNome.value = nome;
    editCpf.value = formatCPF(cpf); // mantém formatado
    editAtivo.checked = ativo;

    modal.style.display = "block";
};

// =========================
// FECHAR MODAL
// =========================
fecharModal.addEventListener("click", () => {
    modal.style.display = "none";
});

// =========================
// SALVAR EDIÇÃO (AGORA COM CPF)
// =========================
salvarBtn.addEventListener("click", async () => {
    const res = await fetch(`${baseURL}/usuarios/${usuarioEditando}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            nome: editNome.value,
            cpf: limparCPF(editCpf.value), // 🔥 AGORA ENVIA CPF
            ativo: editAtivo.checked
        })
    });

    const data = await res.json();

    if (!res.ok) {
        alert(data.error);
        return;
    }

    modal.style.display = "none";
    carregarUsuarios();
});

// =========================
// DELETAR
// =========================
window.deletarUsuario = async (id) => {
    if (!confirm("Deseja excluir?")) return;

    const res = await fetch(`${baseURL}/usuarios/${id}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const data = await res.json();

    if (!res.ok) {
        alert(data.error);
        return;
    }

    carregarUsuarios();
};

// =========================
// FORMATAR CPF
// =========================
function formatCPF(cpf) {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/,
        "$1.$2.$3-$4"
    );
}

// =========================
// LIMPAR CPF (NOVO)
// =========================
function limparCPF(cpf) {
    return cpf.replace(/\D/g, '');
}

// =========================
// MÁSCARA CPF (BÔNUS)
// =========================
editCpf.addEventListener("input", () => {
    let cpf = limparCPF(editCpf.value);

    if (cpf.length > 11) cpf = cpf.slice(0, 11);

    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
    cpf = cpf.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

    editCpf.value = cpf;
});
function irParaCadastro() {
    window.location.href = "login.html";
}