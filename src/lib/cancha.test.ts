import { afterAll, describe, expect, it } from "vitest";
import {
  construirCalendario, elegirDias, escribirPeriodo, esquemaSolicitud, leerPeriodo, textoPeriodo, type Franja, resumenDeHoy } from "./cancha";
import { enElSalvador, esDia, instante, sumarDias, textoDia, textoHora, textoHoras, textoRango } from "./fechas";

const zonaOriginal = process.env.TZ;
afterAll(() => {
  process.env.TZ = zonaOriginal;
});

// El mismo resultado con el equipo en cualquier zona horaria.
describe.each(["UTC", "America/El_Salvador", "Asia/Tokyo"])("con el equipo en %s", (zona) => {
  const enZona = (prueba: () => void) => () => {
    process.env.TZ = zona;
    prueba();
  };

  it("sabe qué día es en El Salvador", enZona(() => {
    // 3 de la mañana del 21 en UTC: allá todavía es 20, 9 de la noche.
    expect(enElSalvador(new Date("2027-02-21T03:00:00Z"))).toEqual({ dia: "2027-02-20", hora: "21:00" });
  }));

  it("convierte ida y vuelta en cualquier época del año", enZona(() => {
    for (let i = 0; i < 366; i++) {
      const dia = sumarDias("2027-01-01", i);
      expect(enElSalvador(instante(dia, "06:00:00"))).toEqual({ dia, hora: "06:00" });
    }
  }));

  it("escribe y lee el periodo de la base de datos", enZona(() => {
    expect(escribirPeriodo("2027-02-20", { inicio: "12:00:00", fin: "14:00:00" })).toBe(
      "[2027-02-20T18:00:00.000Z,2027-02-20T20:00:00.000Z)",
    );
    const leido = leerPeriodo('["2027-02-20 18:00:00+00","2027-02-20 20:00:00+00")');
    expect(textoPeriodo(leido)).toEqual({ dia: "Sábado 20 de febrero", horas: "De 12 a 2 de la tarde" });
  }));
});

describe("textos", () => {
  it.each([
    ["06:00:00", "08:00:00", "6 a 8 de la mañana"],
    ["10:00:00", "12:00:00", "10 a 12 de la mañana"],
    ["12:00:00", "14:00:00", "12 a 2 de la tarde"],
    ["16:00:00", "18:00:00", "4 a 6 de la tarde"],
    ["18:00:00", "20:00:00", "6 a 8 de la noche"],
    ["11:00:00", "13:00:00", "11 de la mañana a 1 de la tarde"],
    ["06:30:00", "08:00:00", "6:30 a 8 de la mañana"],
  ])("%s a %s", (inicio, fin, texto) => {
    expect(textoHoras(inicio, fin)).toBe(texto);
  });

  it("una hora sola", () => {
    expect(["06:00:00", "12:00:00", "14:30", "18:00:00"].map(textoHora)).toEqual([
      "6 de la mañana", "12 del mediodía", "2:30 de la tarde", "6 de la noche",
    ]);
  });

  it("días y rangos", () => {
    expect(textoDia("2027-02-24")).toBe("Miércoles 24 de febrero");
    expect(textoRango("2027-02-20", "2027-02-25")).toBe("Del 20 al 25 de febrero de 2027");
    expect(textoRango("2027-02-26", "2027-03-03")).toBe("Del 26 de febrero al 3 de marzo de 2027");
    expect(textoRango("2026-12-28", "2027-01-02")).toBe("Del 28 de diciembre de 2026 al 2 de enero de 2027");
  });

  it("reconoce días que no existen", () => {
    expect(esDia("2027-02-28")).toBe(true);
    expect(esDia("2027-02-30")).toBe(false);
    expect(esDia("mañana")).toBe(false);
  });
});

describe("elegirDias", () => {
  const hoy = "2027-02-20";
  it("empieza hoy", () => {
    expect(elegirDias(hoy, undefined)).toMatchObject({ anterior: null, siguiente: "2027-02-26" });
    expect(elegirDias(hoy, undefined).dias).toHaveLength(6);
  });
  it("muestra el grupo que contiene el día pedido", () => {
    expect(elegirDias(hoy, "2027-02-28").dias).toContain("2027-02-28");
  });
  it("no sale de los 60 días", () => {
    expect(elegirDias(hoy, "2020-01-01").dias[0]).toBe(hoy);
    const final = elegirDias(hoy, "2030-01-01");
    expect(final.siguiente).toBeNull();
    expect(final.dias.at(-1)).toBe(sumarDias(hoy, 59));
  });
});

describe("resumenDeHoy", () => {
  const dia = (d: string, ...libres: string[]) => {
    const franjas = [{ id: 1, inicio: "12:00:00", fin: "13:00:00" }, { id: 2, inicio: "13:00:00", fin: "14:00:00" }, { id: 3, inicio: "16:00:00", fin: "18:00:00" }];
    const ocupados = franjas.filter((f) => !libres.includes(f.inicio.slice(0, 2)));
    return construirCalendario([d], franjas, ocupados.map((f) => ({ inicio: instante(d, f.inicio).toISOString(), fin: instante(d, f.fin).toISOString(), estado: "aprobada" as const, motivo: "Partido" as const, es_mia: false })), instante("2027-02-20", "08:00"))[0];
  };
  it("dice la primera hora libre de hoy", () => {
    expect(resumenDeHoy([dia("2027-02-20", "12", "16")])).toEqual({
      titulo: "Hoy hay cancha libre a las 12 del mediodía",
      texto: "Sábado 20 de febrero. También está libre de 4 a 6 de la tarde.",
    });
    expect(resumenDeHoy([dia("2027-02-20", "13")])).toEqual({ titulo: "Hoy hay cancha libre a la 1 de la tarde", texto: "Sábado 20 de febrero." });
  });
  it("si hoy no hay, busca el siguiente día", () => {
    expect(resumenDeHoy([dia("2027-02-20"), dia("2027-02-21", "16")]).titulo).toBe("Mañana hay cancha libre a las 4 de la tarde");
    expect(resumenDeHoy([dia("2027-02-20"), dia("2027-02-21"), dia("2027-02-22", "16")]).titulo).toBe("El lunes hay cancha libre a las 4 de la tarde");
    expect(resumenDeHoy([dia("2027-02-20")]).titulo).toBe("Reserva la cancha");
  });
});

describe("construirCalendario", () => {
  const franjas: Franja[] = [
    { id: 1, inicio: "06:00:00", fin: "08:00:00" },
    { id: 2, inicio: "08:00:00", fin: "10:00:00" },
    { id: 3, inicio: "10:00:00", fin: "12:00:00" },
  ];
  const dia = "2027-02-20";
  const ocupado = (inicio: string, fin: string, estado: "aprobada" | "pendiente", es_mia = false) => ({
    inicio: instante(dia, inicio).toISOString(),
    fin: instante(dia, fin).toISOString(),
    motivo: "Partido" as const,
    estado,
    es_mia,
  });
  const estados = (ocupados: ReturnType<typeof ocupado>[], ahora = "05:00") =>
    construirCalendario([dia], franjas, ocupados, instante(dia, ahora))[0].horas.map((h) => h.estado);

  it("distingue cada estado, sin tocar las horas vecinas", () => {
    expect(estados([])).toEqual(["libre", "libre", "libre"]);
    expect(estados([ocupado("08:00", "10:00", "aprobada")])).toEqual(["libre", "ocupada", "libre"]);
    expect(estados([ocupado("08:00", "10:00", "pendiente")])).toEqual(["libre", "en-revision", "libre"]);
    expect(estados([ocupado("08:00", "10:00", "pendiente", true)])).toEqual(["libre", "tuya", "libre"]);
  });
  it("un cierre largo cubre todas sus horas", () => {
    expect(estados([ocupado("07:00", "10:00", "aprobada")])).toEqual(["ocupada", "ocupada", "libre"]);
  });
  it("no ofrece horas que ya empezaron", () => {
    expect(estados([], "08:00")).toEqual(["pasada", "pasada", "libre"]);
  });
});

it("un vecino no puede pedir por mantenimiento", () => {
  const datos = { dia: "2027-02-20", franja: "4", motivo: "Partido" };
  expect(esquemaSolicitud.parse(datos).franja).toBe(4);
  expect(esquemaSolicitud.safeParse({ ...datos, motivo: "Mantenimiento" }).success).toBe(false);
  expect(esquemaSolicitud.safeParse({ ...datos, franja: "" }).success).toBe(false);
});
