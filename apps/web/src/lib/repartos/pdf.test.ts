import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";

import {
  generarPDFReparto,
  type RepartoPDFData,
} from "@/lib/repartos/pdf";

function crearDatosRecibo(
  overrides: Partial<RepartoPDFData> = {},
): RepartoPDFData {
  return {
    id: "pedido-1",
    pedido: {
      id: "pedido-1",
      productos: [
        {
          productoId: "producto-1",
          code: "PAPA-001",
          nombre: "Papa criolla",
          cantidad: 2,
          precioUnitario: 5000,
          subtotal: 10000,
          unidad: "kg",
        },
      ],
      subtotal: 10000,
      total: 12000,
      estado: "entregado",
      IdMunicipalidad: "municipalidad-1",
      direccionEntrega: "Calle 1 # 2-3",
      telefonoEntrega: "3000000000",
      fechaCreacion: "2026-11-27T10:00:00.000Z",
      fechaRecibido: "2026-11-27T11:00:00.000Z",
      completadoEn: "2026-11-27T11:00:00.000Z",
      tipoEntrega: "domicilio",
      puntoRecogida: null,
      ventaCompletada: true,
      repartidorId: "repartidor-1",
    },
    cliente: {
      nombres: "Ana",
      apellidos: "Pérez",
      correo: "ana@example.com",
      telefono: "3000000000",
      direccion: "Calle 1 # 2-3",
    },
    repartidor: {
      nombres: "Luis",
      apellidos: "Díaz",
      correo: "luis@example.com",
      telefono: "3111111111",
    },
    municipalidad: {
      nombre: "Pasto",
    },
    costos: {
      subtotalProductos: 10000,
      entrega: 0,
      logistica: 1000,
      transporte: 1000,
      almacenamiento: 0,
      total: 12000,
    },
    tipoEntrega: "domicilio",
    firma: null,
    pago: null,
    ventaCompletada: true,
    ...overrides,
  };
}

describe("generarPDFReparto", () => {
  it("genera el PDF de una venta completada con fuentes estándar", async () => {
    const bytes = await generarPDFReparto(
      crearDatosRecibo(),
      { baseUrl: "http://localhost:3000" },
    );

    const pdf = await PDFDocument.load(bytes);

    expect(Buffer.from(bytes).subarray(0, 8).toString("ascii")).toBe(
      "%PDF-1.7",
    );
    expect(pdf.getPageCount()).toBeGreaterThan(0);
  });

  it("genera el PDF de un pedido de recogida con firma textual", async () => {
    const bytes = await generarPDFReparto(
      crearDatosRecibo({
        id: "pedido-2",
        tipoEntrega: "recogida",
        repartidor: null,
        pedido: {
          ...crearDatosRecibo().pedido,
          id: "pedido-2",
          tipoEntrega: "recogida",
          direccionEntrega: null,
          puntoRecogida: {
            nombre: "Finca Suyusama",
            direccion: "Vereda El Carmen",
          },
          repartidorId: null,
        },
        puntoRecogida: {
          id: "punto-1",
          nombre: "Finca Suyusama",
          direccion: "Vereda El Carmen",
          horario: "8:00 a. m. - 4:00 p. m.",
        },
        firma: {
          metodo: "texto",
          valor: "Ana Pérez",
          recibidoPor: "Ana Pérez",
          fechaRecibido: "2026-11-27T11:00:00.000Z",
        },
      }),
      { baseUrl: "http://localhost:3000" },
    );

    const pdf = await PDFDocument.load(bytes);

    expect(pdf.getPageCount()).toBeGreaterThan(0);
  });
});
