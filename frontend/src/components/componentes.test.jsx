import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Paginacao, SeloSituacao, Tabela, Botao } from "./ui";
import { paginasVisiveis } from "../utils/paginacao";

describe("componentes reutilizáveis", () => {
  it("SeloSituacao mostra ícone e texto (não depende só da cor)", () => {
    render(<SeloSituacao produto={{ quantidade: 0, estoqueMinimo: 10 }} />);
    expect(screen.getByText("Sem estoque")).toBeInTheDocument();
  });

  it("Tabela mostra o estado vazio", () => {
    render(<Tabela colunas={[{ chave: "nome", titulo: "Nome" }]} linhas={[]} vazio="Nada por aqui." />);
    expect(screen.getByText("Nada por aqui.")).toBeInTheDocument();
  });

  it("Paginacao navega entre páginas", async () => {
    const setPagina = vi.fn();
    render(<Paginacao pagina={1} totalPaginas={5} setPagina={setPagina} inicio={1} fim={10} total={43} nome="movimentações" />);
    expect(screen.getByText("Mostrando 1–10 de 43 movimentações")).toBeInTheDocument();
    expect(screen.getByLabelText("Página anterior")).toBeDisabled();
    await userEvent.click(screen.getByLabelText("Página 3"));
    expect(setPagina).toHaveBeenCalledWith(3);
  });

  it("paginasVisiveis usa reticências com muitas páginas", () => {
    expect(paginasVisiveis(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(paginasVisiveis(6, 12)).toEqual([1, "…5", 5, 6, 7, "…12", 12]);
  });

  it("Botao fica desabilitado enquanto carrega", () => {
    render(<Botao carregando>Salvar</Botao>);
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();
  });
});
