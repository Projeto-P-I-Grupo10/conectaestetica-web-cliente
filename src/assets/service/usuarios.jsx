import api from "./api";

export async function cadastrarUsuario(dados) {
  return await api.post("/usuarios", {
    nome: dados.nome,
    email: dados.email,
    senha: dados.senha,
    telefone: dados.telefone,
    tipoUsuario: "CLIENTE",
    endereco: [
      {
        cep: dados.cep,
        cidade: dados.cidade,
        numero: dados.numero,
        uf: dados.estado,
        rua: dados.logradouro,
        complemento: dados.complemento,
      },
    ],
  });
}

export async function cadastrarFuncionario(dados) {
  const response = await api.post("/usuarios/funcionarios", {
    nome: dados.nome,
    email: dados.email,
    senha: dados.senha,
    telefone: dados.telefone,
  });

  return response.data;
}

export async function listarFuncionarios(page = 0, size = 20) {
  const response = await api.get("/usuarios/funcionarios", {
    params: { page, size },
  });

  return response.data;
}

export async function atualizarFuncionario(id, dados) {
  const response = await api.put(`/usuarios/funcionarios/${id}`, {
    nome: dados.nome,
    email: dados.email,
    telefone: dados.telefone,
  });

  return response.data;
}

export async function excluirFuncionario(id) {
  await api.delete(`/usuarios/funcionarios/${id}`);
}

export async function loginService({ email, senha }) {
  try {
    const response = await api.post("/usuarios/login", {
      email,
      senha,
    });
    return response.data;
  } catch (error) {
    console.error("Erro:", error.response?.data || error.message);
    throw error;
  }
}

export async function detalharUsuario(id) {
  return await api
    .get(`/usuarios/${id}`)
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.error("Erro:", error.response?.data || error.message);
    });
}

export async function atualizarUsuario(usuario, id) {
  return await api
    .put(`/usuarios/${id}`, {
      nome: usuario?.nome,
      email: usuario?.email,
      telefone: usuario?.telefone,
    })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.error("Erro:", error.response?.data || error.message);
    });
}

export async function verificarSenhaUsuario(senhaAtual, id) {
  return await api
    .post(`/usuarios/${id}/verificar-senha`, {
      senhaAtual: senhaAtual,
    })
    .then((response) => {
      return response;
    })
    .catch((error) => {
      console.error("Erro:", error.response?.data || error.message);
    });
}

export async function atualizarSenhaUsuario(novaSenha, id) {
  return await api
    .patch(`/usuarios/${id}/senha`, {
      novaSenha: novaSenha,
    })
    .then((response) => {
      return response;
    })
    .catch((error) => {
      console.error("Erro:", error.response?.data || error.message);
    });
}

export async function listarTurmasCompradasPorUsuario(id) {
  return await api
    .get(`/usuarios/${id}/turmas-compradas-por-usuario`)
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.error("Erro:", error.response?.data || error.message);
    });
}

export async function listarUsuarios(page = 0, size = 20) {
  return await api
    .get("/usuarios", {
      params: {
        page,
        size,
      },
    })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.error("Erro:", error.response?.data || error.message);
    });
}

export async function listarClientes(page = 0, size = 20) {
  const response = await api.get("/usuarios/clientes", {
    params: { page, size },
  });

  return response.data;
}

export async function excluirCliente(id) {
  await api.delete(`/usuarios/clientes/${id}`);
}

export async function atualizarCliente(id, dados) {
  const response = await api.put(`/usuarios/clientes/${id}`, {
    nome: dados.nome,
    email: dados.email,
    telefone: dados.telefone,
  });

  return response.data;
}

export async function logoutUsuario() {
  await api.post("/usuarios/logout");
}

// Recuperação de senha por e-mail (rotas públicas, usuário não está logado).
// Aqui o erro é propagado de propósito, para a tela decidir a mensagem.
export async function solicitarRecuperacaoSenha(email) {
  return await api.post("/usuarios/esqueci-senha", { email });
}

export async function redefinirSenhaComToken(token, novaSenha) {
  return await api.post("/usuarios/redefinir-senha", { token, novaSenha });
}

export async function listarUsuariosQueCompraramCurso() {
  return await api
    .get("/usuarios/usuarios-que-compraram-curso")
    .then((response) => {

      if (response.status === 204) return [];
      return response.data;
    })
    .catch((error) => {
      console.error("Erro:", error.response?.data || error.message);
      return [];
    });
}
