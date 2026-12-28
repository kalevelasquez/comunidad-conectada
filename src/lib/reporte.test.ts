import { expect, it } from "vitest";
import { crearCsv, rangoDelMes, ultimosMeses } from "./reporte";

it("el rango del mes cruza bien el año y febrero", () => {
  expect(rangoDelMes("2027-02")).toEqual({ primero: "2027-02-01", siguiente: "2027-03-01" });
  expect(rangoDelMes("2026-12")).toEqual({ primero: "2026-12-01", siguiente: "2027-01-01" });
  for (const malo of ["2027-13", "2027-2", "", undefined, ["2027-02"]]) expect(rangoDelMes(malo)).toBeNull();
});

it("ofrece los últimos 12 meses", () => {
  const meses = ultimosMeses("2027-02-20");
  expect(meses).toHaveLength(12);
  expect(meses[0]).toEqual({ valor: "2027-02", nombre: "Febrero de 2027" });
  expect(meses[2].valor).toBe("2026-12");
  expect(meses[11].valor).toBe("2026-03");
});

it("cuenta por tipo y estado, con reservas primero", () => {
  const csv = crearCsv([
    { que: "Eventos", tipo: "Partido", estado: "Programado" },
    { que: "Reservas", tipo: "Torneo", estado: "Aprobada" },
    { que: "Reservas", tipo: "Partido", estado: "Aprobada" },
    { que: "Reservas", tipo: "Partido", estado: "Aprobada" },
  ]);
  expect(csv).toBe("\uFEFFQué,Tipo,Estado,Cantidad\r\nReservas,Partido,Aprobada,2\r\nReservas,Torneo,Aprobada,1\r\nEventos,Partido,Programado,1\r\n");
});
