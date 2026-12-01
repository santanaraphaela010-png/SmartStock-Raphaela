import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NaoEncontrada() {
  return (
    <div className="estado-vazio" style={{ paddingTop: 80 }}>
      <Compass size={36} aria-hidden="true" />
      <b style={{ fontSize: 20 }}>Página não encontrada</b>
      <p>O endereço acessado não existe no SmartStock.</p>
      <Link className="btn btn-primario" to="/dashboard">
        Voltar ao dashboard
      </Link>
    </div>
  );
}
