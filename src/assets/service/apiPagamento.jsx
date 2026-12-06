import axios from "axios";

const apiPag = axios.create({
  baseURL: "http://100.51.219.135:8081/api-pagamento",
});

apiPag.interceptors.request.use(config => {
  const token = sessionStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiPag;