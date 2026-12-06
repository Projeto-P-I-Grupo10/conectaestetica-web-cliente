import axios from "axios";
import { configurarAutenticacao } from "../utils/sessao";

const apiPag = axios.create({
  baseURL: "http://100.51.219.135:8081/api-pagamento",
});

configurarAutenticacao(apiPag);

export default apiPag;