/**
 * OpenAPI 3.1.0 Reusable JSON Schema Definitions for Kharta v0.8.0 API Responses.
 */

export const KHARTA_OPENAPI_SCHEMAS: Readonly<Record<string, unknown>> = {
  HealthResponse: {
    type: "object",
    required: ["status", "version"],
    properties: {
      status: { type: "string", example: "ok" },
      version: { type: "string", example: "1.0.1" },
    },
  },
  PayrollBreakdown: {
    type: "object",
    required: ["year", "grossMonthlyMad", "cnssEmployeeMad", "amoEmployeeMad", "irNetMonthlyMad", "netMonthlyMad"],
    properties: {
      year: { type: "string", enum: ["2024", "2025", "2026"] },
      grossMonthlyMad: { type: "number" },
      exemptAllowancesMonthlyMad: { type: "number" },
      cnssEmployeeMad: { type: "number" },
      ipeEmployeeMad: { type: "number" },
      amoEmployeeMad: { type: "number" },
      cimrEmployeeMad: { type: "number" },
      irNetMonthlyMad: { type: "number" },
      marginalRatePct: { type: "number" },
      netMonthlyMad: { type: "number" },
      effectiveTaxRatePct: { type: "number" },
      belowSmigWarning: { type: "boolean" },
    },
  },
  CorporateIsResult: {
    type: "object",
    properties: {
      year: { type: "string" },
      isRatePct: { type: "number" },
      theoreticalIsMad: { type: "number" },
      cotisationMinimaleMad: { type: "number" },
      payableIsMad: { type: "number" },
      appliedRegime: { type: "string", enum: ["IS", "COTISATION_MINIMALE", "EXEMPT_LOSS"] },
      quarterlyAcompteMad: { type: "number" },
    },
  },
  AutoEntrepreneurResult: {
    type: "object",
    properties: {
      year: { type: "string" },
      activity: { type: "string", enum: ["services", "commerce_industry"] },
      annualRevenueMad: { type: "number" },
      annualCapMad: { type: "number" },
      totalAnnualTaxMad: { type: "number" },
      singleClientWhtMad: { type: "number" },
      exceedsCap: { type: "boolean" },
      alerts: { type: "array", items: { type: "string" } },
    },
  },
  MultiModalRoute: {
    type: "object",
    properties: {
      objective: { type: "string", enum: ["fastest", "cheapest", "lowest_co2", "shortest"] },
      totalDistanceKm: { type: "number" },
      totalDurationMin: { type: "number" },
      totalCostMad: { type: "number" },
      totalCo2Kg: { type: "number" },
      transfers: { type: "integer" },
      modesUsed: { type: "array", items: { type: "string" } },
    },
  },
  WarehouseOptimization: {
    type: "object",
    properties: {
      k: { type: "integer", minimum: 1, maximum: 8 },
      weightedAvgDistanceKm: { type: "number" },
      selectedHubs: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            regionCode: { type: "string" },
            lon: { type: "number" },
            lat: { type: "number" },
          },
        },
      },
    },
  },
  SolarEstimate: {
    type: "object",
    properties: {
      regionCode: { type: "string" },
      city: { type: "string" },
      systemKwp: { type: "number" },
      optimalTiltDeg: { type: "number" },
      annualYieldKwh: { type: "number" },
      annualSavingsMad: { type: "number" },
      paybackYears: { type: "number" },
      annualCo2OffsetKg: { type: "number" },
    },
  },
  ProvinceMasterRow: {
    type: "object",
    properties: {
      code: { type: "string", example: "06.141" },
      regionCode: { type: "string", example: "06" },
      type: { type: "string", enum: ["prefecture", "province"] },
      nameFr: { type: "string" },
      nameAr: { type: "string" },
      chefLieu: { type: "string" },
      plateCodes: { type: "array", items: { type: "string" } },
      cniePrefix: { type: "string" },
      postcodePrefix: { type: "string" },
      nearestAirportIata: { type: "string" },
      nearestPortCode: { type: "string" },
      commercialCourt: { type: "string" },
    },
  },
  GeoJsonDiffReport: {
    type: "object",
    properties: {
      baselineCount: { type: "integer" },
      candidateCount: { type: "integer" },
      addedIds: { type: "array", items: { type: "string" } },
      removedIds: { type: "array", items: { type: "string" } },
      modifiedIds: { type: "array", items: { type: "string" } },
      southernCoverageLost: { type: "boolean" },
    },
  },
  ErrorResponse: {
    type: "object",
    required: ["error"],
    properties: {
      error: { type: "string" },
    },
  },
};
