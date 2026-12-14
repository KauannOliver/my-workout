import { expect, it } from "vitest";
import { formatWeight } from "@/lib/utils";
it("R2 converte os quilos para a unidade de exibição sem mudar os registros", () => {
  expect(formatWeight(75)).toBe("75 kg");
  expect(formatWeight(75, "lb")).toBe("165,35 lb");
});
