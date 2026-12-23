import React from "react";
import { render, screen } from "@testing-library/react";
import { Rating } from "./Rating";

describe("Rating", () => {
  it("отображает значение с запятой", () => {
    render(<Rating value={8.5} />);
    expect(screen.getByText("8,5")).toBeInTheDocument();
  });

  it("применяет gold-класс для рейтинга >= 8.5", () => {
    const { container } = render(<Rating value={9.0} />);
    expect(container.firstChild).toHaveClass("gold");
  });

  it("применяет success-класс для рейтинга >= 7", () => {
    const { container } = render(<Rating value={7.5} />);
    expect(container.firstChild).toHaveClass("success");
  });

  it("применяет warning-класс для рейтинга >= 5", () => {
    const { container } = render(<Rating value={6.0} />);
    expect(container.firstChild).toHaveClass("warning");
  });

  it("применяет danger-класс для рейтинга < 5", () => {
    const { container } = render(<Rating value={3.0} />);
    expect(container.firstChild).toHaveClass("danger");
  });

  it("обрабатывает NaN и undefined", () => {
    render(<Rating value={NaN} />);
    expect(screen.getByText("0,0")).toBeInTheDocument();
  });

  it("применяет small-класс", () => {
    const { container } = render(<Rating value={8.0} size="small" />);
    expect(container.firstChild).toHaveClass("small");
  });
});
