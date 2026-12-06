import axios from "axios";
import { configurarAutenticacao } from "../utils/sessao";

const api = axios.create({
  baseURL: "http://100.51.219.135:8080/api",
});

configurarAutenticacao(api);

export default api;
