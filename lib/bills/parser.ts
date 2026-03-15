export type ParsedBillDraft = {
  billingPeriodStart?: string;
  billingPeriodEnd?: string;
  totalAmount?: number;
  totalKwh?: number;
  billedDemandKw?: number;
  energyCharge?: number;
  demandCharge?: number;
  fixedCharges?: number;
  taxesFees?: number;
  utilityName?: string;
  accountNumber?: string;
  confidence: "low" | "medium" | "high";
  notes: string[];
};

export interface BillParser {
  parse(params: { fileName: string; bytes: Buffer }): Promise<ParsedBillDraft>;
}

export class StubBillParser implements BillParser {
  async parse({ fileName }: { fileName: string; bytes: Buffer }): Promise<ParsedBillDraft> {
    return {
      confidence: "low",
      notes: [
        `No utility-specific parser matched ${fileName}.`,
        "Review all extracted fields before saving.",
      ],
    };
  }
}
