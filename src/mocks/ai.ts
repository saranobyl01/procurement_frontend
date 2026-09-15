/**
 * Simulated AI layer.
 *
 * Every response here is generated locally from the workspace's own mock data
 * (suppliers, RFQs, quotations, orders, shipments, inventory and spend). No
 * external model is called. When a real model is wired up, these four functions
 * are the only call sites that need to change.
 */
import { mockApi } from "./api";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import type {
  AiReference,
  EmailDraft,
  EmailDraftInput,
  ProcurementSummary,
  ProcurementSummarySection,
  QuoteAnalysis,
  QuoteAnalysisRow,
  Supplier,
} from "@/types";

const latency = (ms = 420) => new Promise((resolve) => setTimeout(resolve, ms));

const nowIso = () => new Date().toISOString();

function shortDate(value: string) {
  return new Date(value).toLocaleDateString("en-IE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export interface AssistantReply {
  content: string;
  refs: AiReference[];
}

const CAPABILITIES = [
  "supplier performance and contact details",
  "RFQ status and which suppliers have responded",
  "quotation comparison and award recommendations",
  "purchase order and shipment status",
  "spend, savings and low stock",
];

/* ------------------------------- Assistant ------------------------------- */

export async function askAssistant(question: string): Promise<AssistantReply> {
  await latency(520);
  const q = question.toLowerCase();

  const has = (...words: string[]) => words.some((w) => q.includes(w));

  if (has("late", "delay", "on time", "on-time", "performance", "risk")) {
    return supplierPerformanceAnswer();
  }
  if (has("rfq", "request for quote", "sourcing")) {
    return rfqAnswer(q);
  }
  if (has("quote", "quotation", "compare", "cheapest", "best price")) {
    return quotationAnswer();
  }
  if (has("shipment", "shipping", "in transit", "delivery", "track")) {
    return shipmentAnswer();
  }
  if (has("order", "po ", "purchase")) {
    return orderAnswer();
  }
  if (has("spend", "budget", "cost", "saving", "savings")) {
    return spendAnswer();
  }
  if (has("stock", "inventory", "reorder")) {
    return inventoryAnswer();
  }
  if (has("supplier", "vendor")) {
    return supplierLookupAnswer(question);
  }
  if (has("summary", "brief", "overview", "how are we", "status")) {
    const summary = await generateProcurementSummary();
    return {
      content: [`**${summary.headline}**`, ...summary.sections.map((s) => `**${s.title}** — ${s.body}`)].join(
        "\n\n",
      ),
      refs: [{ label: "Open reports", href: "/reports" }],
    };
  }

  return {
    content: [
      "I can't answer that one yet — I only read what's in this workspace.",
      "",
      "Try asking me about:",
      ...CAPABILITIES.map((c) => `- ${c}`),
    ].join("\n"),
    refs: [],
  };
}

async function supplierPerformanceAnswer(): Promise<AssistantReply> {
  const { items } = await mockApi.listSuppliers({ pageSize: 100 });
  const risky = [...items].sort((a, b) => a.onTimeRate - b.onTimeRate).slice(0, 3);
  const best = [...items].sort((a, b) => b.onTimeRate - a.onTimeRate)[0];
  const lines = [
    "Here's where delivery performance is weakest right now:",
    "",
    ...risky.map(
      (s, i) =>
        `${i + 1}. **${s.name}** — ${formatPercent(s.onTimeRate)} on time, rating ${s.rating.toFixed(1)}, ${s.openOrders} open order(s).`,
    ),
  ];
  if (best) {
    lines.push(
      "",
      `For contrast, **${best.name}** is your most reliable supplier at ${formatPercent(best.onTimeRate)} on time.`,
    );
  }
  return { content: lines.join("\n"), refs: risky.map(supplierRef) };
}

function supplierRef(s: Supplier): AiReference {
  return { label: s.name, sub: `${s.category} · ${s.country}`, href: "/suppliers" };
}

async function supplierLookupAnswer(question: string): Promise<AssistantReply> {
  const { items } = await mockApi.listSuppliers({ pageSize: 100 });
  const match = items.find((s) => question.toLowerCase().includes(s.name.toLowerCase().split(" ")[0]!.toLowerCase()));
  if (match) {
    return {
      content: [
        `**${match.name}** (${match.category}, ${match.country})`,
        "",
        `- Contact: ${match.contactName} — ${match.contactEmail}`,
        `- Status: ${match.status} · rating ${match.rating.toFixed(1)}`,
        `- On-time delivery: ${formatPercent(match.onTimeRate)}`,
        `- Open orders: ${match.openOrders}`,
      ].join("\n"),
      refs: [supplierRef(match)],
    };
  }
  const active = items.filter((s) => s.status === "active");
  return {
    content: [
      `You have **${items.length} suppliers** on file, ${active.length} of them active across ${new Set(items.map((s) => s.category)).size} categories.`,
      "",
      "Top rated:",
      ...[...items]
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3)
        .map((s) => `- **${s.name}** — ${s.rating.toFixed(1)} rating, ${formatPercent(s.onTimeRate)} on time`),
    ].join("\n"),
    refs: [{ label: "Open supplier CRM", href: "/suppliers" }],
  };
}

async function rfqAnswer(q: string): Promise<AssistantReply> {
  const rfqs = await mockApi.listRfqs();
  const open = rfqs.filter((r) => r.status !== "closed" && r.status !== "draft");
  const awaiting = open.filter((r) => r.responses.length === 0);
  const lines = [
    `There are **${open.length} live RFQs** (${rfqs.filter((r) => r.status === "draft").length} still in draft).`,
    "",
    ...open
      .slice(0, 5)
      .map(
        (r) =>
          `- **${r.reference} — ${r.title}**: ${r.status}, ${r.responses.length}/${r.supplierIds.length} responses, due ${shortDate(r.dueDate)}.`,
      ),
  ];
  if (awaiting.length) {
    lines.push("", `${awaiting.length} of them have no responses yet — worth a chaser email.`);
  }
  if (q.includes("close")) lines.push("", "Say the word and I can draft the chaser for you in the Email tab.");
  return {
    content: lines.join("\n"),
    refs: open.slice(0, 3).map((r) => ({ label: r.reference, sub: r.title, href: `/rfqs/${r.id}` })),
  };
}

async function quotationAnswer(): Promise<AssistantReply> {
  const quotations = await mockApi.listQuotations();
  const pending = quotations.filter((quote) => quote.status === "pending");
  const cheapest = [...pending].sort((a, b) => a.totalPrice - b.totalPrice)[0];
  const lines = [
    `**${pending.length} quotations** are awaiting a decision, worth ${formatCurrency(
      pending.reduce((sum, quote) => sum + quote.totalPrice, 0),
    )} in total.`,
    "",
    ...pending
      .slice(0, 5)
      .map(
        (quote) =>
          `- **${quote.reference}** from ${quote.supplierName} — ${formatCurrency(quote.totalPrice, quote.currency)}, ${quote.leadTimeDays} day lead time, valid to ${shortDate(quote.validUntil)}.`,
      ),
  ];
  if (cheapest) {
    lines.push(
      "",
      `Lowest price on the table is **${cheapest.supplierName}** at ${formatCurrency(cheapest.totalPrice, cheapest.currency)}. Open the RFQ to see the full AI comparison.`,
    );
  }
  return {
    content: lines.join("\n"),
    refs: pending.slice(0, 3).map((quote) => ({
      label: quote.reference,
      sub: quote.supplierName,
      href: `/quotations/${quote.id}`,
    })),
  };
}

async function orderAnswer(): Promise<AssistantReply> {
  const orders = await mockApi.listPurchaseOrders();
  const openOrders = orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled");
  const value = openOrders.reduce((sum, o) => sum + o.totalPrice, 0);
  return {
    content: [
      `**${openOrders.length} open purchase orders** worth ${formatCurrency(value)}.`,
      "",
      ...openOrders
        .slice(0, 5)
        .map(
          (o) =>
            `- **${o.reference}** — ${o.supplierName}, ${o.status.replace(/_/g, " ")}, ${formatCurrency(o.totalPrice, o.currency)}, due ${shortDate(o.expectedDelivery)}.`,
        ),
    ].join("\n"),
    refs: openOrders.slice(0, 3).map((o) => ({
      label: o.reference,
      sub: o.supplierName,
      href: `/purchase-orders/${o.id}`,
    })),
  };
}

async function shipmentAnswer(): Promise<AssistantReply> {
  const shipments = await mockApi.listShipments();
  const active = shipments.filter((s) => s.status !== "delivered");
  const exceptions = shipments.filter((s) => s.status === "exception");
  const lines = [
    `**${active.length} shipments** are still in motion.`,
    "",
    ...active.map(
      (s) =>
        `- **${s.reference}** (${s.carrier}) — ${s.status.replace(/_/g, " ")}, ${s.origin} → ${s.destination}, ETA ${shortDate(s.estimatedDelivery)}.`,
    ),
  ];
  if (exceptions.length) lines.push("", `⚠︎ ${exceptions.length} shipment(s) flagged as an exception — check those first.`);
  return {
    content: lines.join("\n"),
    refs: active.slice(0, 3).map((s) => ({ label: s.reference, sub: s.carrier, href: `/shipments/${s.id}` })),
  };
}

async function spendAnswer(): Promise<AssistantReply> {
  const [spend, sourcing] = await Promise.all([mockApi.getSpendAnalysis(), mockApi.getSourcingAnalytics()]);
  const top = spend.bySupplier.slice(0, 3);
  return {
    content: [
      `Total committed spend is **${formatCurrency(spend.totalSpend)}**, averaging ${formatCurrency(spend.avgMonthlySpend)} a month.`,
      "",
      "Largest suppliers by spend:",
      ...top.map((s) => `- **${s.supplierName}** — ${formatCurrency(s.spend)}`),
      "",
      `Sourcing has saved ${formatCurrency(sourcing.totalSavings)} against target prices so far, with a ${formatPercent(sourcing.responseRate)} supplier response rate.`,
    ].join("\n"),
    refs: [{ label: "Open spend report", href: "/reports" }],
  };
}

async function inventoryAnswer(): Promise<AssistantReply> {
  const valuation = await mockApi.getInventoryValuation();
  const lines = [
    `Stock on hand is valued at **${formatCurrency(valuation.totalValue)}**, with ${valuation.lowStockCount} item(s) at or below their reorder point.`,
  ];
  if (valuation.lowStock.length) {
    lines.push(
      "",
      ...valuation.lowStock.map(
        (item) =>
          `- **${item.sku} ${item.name}** — ${formatNumber(item.quantity)} ${item.unit} left (reorder at ${formatNumber(item.reorderPoint)}, suggested order ${formatNumber(item.reorderQuantity)}).`,
      ),
    );
  }
  return { content: lines.join("\n"), refs: [{ label: "Open inventory", href: "/inventory" }] };
}

/* ---------------------------- Email generator ---------------------------- */

const TONE_OPENERS: Record<EmailDraftInput["tone"], (name: string) => string> = {
  formal: (name) => `Dear ${name},`,
  direct: (name) => `Hi ${name},`,
  warm: (name) => `Hello ${name},`,
};

const TONE_SIGNOFF: Record<EmailDraftInput["tone"], string> = {
  formal: "Kind regards,",
  direct: "Thanks,",
  warm: "Warm regards,",
};

export async function generateEmail(input: EmailDraftInput): Promise<EmailDraft> {
  await latency(600);
  const supplier = await mockApi.getSupplier(input.supplierId);
  const rfq = input.rfqId ? await mockApi.getRfq(input.rfqId).catch(() => null) : null;
  const po = input.purchaseOrderId
    ? await mockApi.getPurchaseOrder(input.purchaseOrderId).catch(() => null)
    : null;

  const opener = TONE_OPENERS[input.tone](supplier.contactName.split(" ")[0] ?? supplier.contactName);
  const signoff = `${TONE_SIGNOFF[input.tone]}\n${input.senderName ?? "Amelia Hart"}\nHeath & Keane Procurement`;

  let subject = "";
  const body: string[] = [opener, ""];

  switch (input.purpose) {
    case "rfq_invitation": {
      subject = rfq ? `Request for quotation — ${rfq.reference}: ${rfq.title}` : `Request for quotation — ${supplier.category}`;
      body.push(
        rfq
          ? `We're inviting ${supplier.name} to quote on ${rfq.reference} (${rfq.title}), covering ${rfq.items.length} line item(s) in ${rfq.category}.`
          : `We're preparing a new requirement in ${supplier.category} and would like ${supplier.name} to quote.`,
      );
      if (rfq) {
        body.push(
          "",
          "Requirement summary:",
          ...rfq.items.map(
            (item) => `• ${item.description} — ${formatNumber(item.quantity)} ${item.unit} (target ${formatCurrency(item.targetPrice, rfq.currency)}/unit)`,
          ),
          "",
          `Delivery terms: ${rfq.deliveryTerms}. Responses are due by ${shortDate(rfq.dueDate)}.`,
        );
      }
      body.push("", "Please include unit pricing, lead time, incoterms and quote validity in your response.");
      break;
    }
    case "quote_chaser": {
      subject = rfq ? `Following up on ${rfq.reference}` : `Following up on our quotation request`;
      body.push(
        rfq
          ? `I'm following up on ${rfq.reference} (${rfq.title}), which was due back on ${shortDate(rfq.dueDate)}. We haven't received your pricing yet.`
          : `I'm following up on the quotation request we sent through recently — we haven't received your pricing yet.`,
        "",
        "Could you confirm whether you'll be quoting, and if so when we can expect the numbers? If anything in the specification is unclear, I'm happy to talk it through.",
      );
      break;
    }
    case "negotiation": {
      subject = rfq ? `${rfq.reference} — pricing discussion` : `Pricing discussion`;
      body.push(
        `Thank you for your quotation. Your technical response is strong, but the pricing sits above the level we need to proceed at.`,
        "",
        rfq
          ? `Against our target for ${rfq.reference}, we'd need to close a gap of roughly 6–8% to move to a purchase order. In return we can commit to a firmer volume and a longer forecast horizon.`
          : `If you can improve the commercial terms we're in a position to commit to firmer volumes and a longer forecast.`,
        "",
        "Is there scope to revisit the unit price, payment terms or lead time?",
      );
      break;
    }
    case "order_confirmation": {
      subject = po ? `Purchase order ${po.reference} — confirmation requested` : `Purchase order confirmation`;
      body.push(
        po
          ? `Please find purchase order ${po.reference} for ${formatCurrency(po.totalPrice, po.currency)}, covering ${po.items.length} line item(s), with delivery expected by ${shortDate(po.expectedDelivery)} on ${po.incoterm} terms.`
          : `Please find our purchase order attached for your confirmation.`,
        "",
        "Could you acknowledge receipt and confirm the delivery date within two working days?",
      );
      break;
    }
    case "delay_enquiry": {
      subject = po ? `${po.reference} — delivery status` : `Delivery status enquiry`;
      body.push(
        po
          ? `We were expecting ${po.reference} to be with us by ${shortDate(po.expectedDelivery)} and the current status is "${po.status.replace(/_/g, " ")}".`
          : `We're checking in on an outstanding delivery.`,
        "",
        "Could you confirm the revised shipping date and share tracking details as soon as the goods leave your facility? If there's a risk to the date, we'd like to know early so we can plan around it.",
      );
      break;
    }
    case "thank_you": {
      subject = `Thank you — ${supplier.name}`;
      body.push(
        `I wanted to thank you for your work with us recently. Your team has been running at ${formatPercent(supplier.onTimeRate)} on-time delivery, which makes a real difference to our planning.`,
        "",
        "We'd like to keep building on this and will include you in upcoming requirements in this category.",
      );
      break;
    }
  }

  if (input.instructions?.trim()) {
    body.push("", input.instructions.trim());
  }

  body.push("", signoff);

  return { subject, body: body.join("\n"), generatedAt: nowIso() };
}

/* --------------------------- Quote comparison ---------------------------- */

export async function analyseQuotes(rfqId: string): Promise<QuoteAnalysis | null> {
  await latency(560);
  const rfq = await mockApi.getRfq(rfqId);
  if (!rfq.responses.length) return null;

  const { items: suppliers } = await mockApi.listSuppliers({ pageSize: 100 });
  const prices = rfq.responses.map((r) => r.totalPrice);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const leadTimes = rfq.responses.map((r) => r.leadTimeDays);
  const minLead = Math.min(...leadTimes);
  const maxLead = Math.max(...leadTimes);
  const targetTotal = rfq.items.reduce((sum, item) => sum + item.targetPrice * item.quantity, 0);

  const ranked: QuoteAnalysisRow[] = rfq.responses
    .map((response) => {
      const supplier = suppliers.find((s) => s.id === response.supplierId);
      const priceScore = maxPrice === minPrice ? 1 : (maxPrice - response.totalPrice) / (maxPrice - minPrice);
      const leadScore = maxLead === minLead ? 1 : (maxLead - response.leadTimeDays) / (maxLead - minLead);
      const ratingScore = (supplier?.rating ?? 4) / 5;
      const reliabilityScore = (supplier?.onTimeRate ?? 90) / 100;
      const score =
        priceScore * 0.45 + leadScore * 0.2 + ratingScore * 0.15 + reliabilityScore * 0.2;
      const notes: string[] = [];
      if (response.totalPrice === minPrice) notes.push("lowest price");
      if (response.leadTimeDays === minLead) notes.push("fastest lead time");
      if (response.totalPrice > targetTotal * 1.05) notes.push("above target");
      if (supplier && supplier.onTimeRate < 90) notes.push("delivery risk");
      return {
        supplierId: response.supplierId,
        supplierName: response.supplierName,
        unitPrice: response.unitPrice,
        totalPrice: response.totalPrice,
        leadTimeDays: response.leadTimeDays,
        rating: supplier?.rating ?? 0,
        onTimeRate: supplier?.onTimeRate ?? 0,
        score: Math.round(score * 100),
        note: notes.join(" · ") || "balanced offer",
      };
    })
    .sort((a, b) => b.score - a.score);

  const winner = ranked[0]!;
  const runnerUp = ranked[1];
  const priceSpreadPct = minPrice === 0 ? 0 : ((maxPrice - minPrice) / minPrice) * 100;

  const insights: string[] = [
    `Price spread across ${ranked.length} responses is ${formatPercent(priceSpreadPct)} — ${formatCurrency(maxPrice - minPrice, rfq.currency)} between the highest and lowest offer.`,
    minPrice <= targetTotal
      ? `The best offer comes in ${formatCurrency(targetTotal - minPrice, rfq.currency)} under your target of ${formatCurrency(targetTotal, rfq.currency)}.`
      : `Every offer is above your target of ${formatCurrency(targetTotal, rfq.currency)} — the closest is ${formatCurrency(minPrice - targetTotal, rfq.currency)} over.`,
    `Lead times run from ${minLead} to ${maxLead} days.`,
  ];

  const risky = ranked.filter((r) => r.onTimeRate > 0 && r.onTimeRate < 90);
  if (risky.length) {
    insights.push(
      `Delivery risk: ${risky.map((r) => `${r.supplierName} (${formatPercent(r.onTimeRate)} on time)`).join(", ")}.`,
    );
  }
  const expiring = rfq.responses.filter(
    (r) => new Date(r.validUntil).getTime() - Date.now() < 1000 * 60 * 60 * 24 * 14,
  );
  if (expiring.length) {
    insights.push(
      `Expiring soon: ${expiring.map((r) => `${r.supplierName} (valid to ${shortDate(r.validUntil)})`).join(", ")}.`,
    );
  }

  const recommendation = [
    `**${winner.supplierName}** is the strongest overall offer at ${formatCurrency(winner.totalPrice, rfq.currency)} with a ${winner.leadTimeDays} day lead time`,
    winner.onTimeRate ? ` and ${formatPercent(winner.onTimeRate)} on-time delivery` : "",
    runnerUp
      ? `. ${runnerUp.supplierName} is the closest alternative at ${formatCurrency(runnerUp.totalPrice, rfq.currency)} — ${
          runnerUp.totalPrice > winner.totalPrice
            ? `${formatCurrency(runnerUp.totalPrice - winner.totalPrice, rfq.currency)} more`
            : `cheaper, but weaker on lead time or reliability`
        }.`
      : ".",
  ].join("");

  const nextStep =
    minPrice > targetTotal
      ? `Push ${winner.supplierName} on price before awarding — a ${formatPercent(((minPrice - targetTotal) / minPrice) * 100)} reduction brings you back to target.`
      : `Award to ${winner.supplierName} and convert the response into a purchase order.`;

  return {
    rfqId: rfq.id,
    rfqReference: rfq.reference,
    currency: rfq.currency,
    ranked,
    recommendedSupplierId: winner.supplierId,
    recommendation,
    insights,
    nextStep,
    targetTotal,
    bestTotal: minPrice,
    priceSpreadPct,
    generatedAt: nowIso(),
  };
}

/* ------------------------- Procurement summary --------------------------- */

export async function generateProcurementSummary(): Promise<ProcurementSummary> {
  await latency(640);
  const [spend, sourcing, valuation, shipments, rfqs, orders, documents] = await Promise.all([
    mockApi.getSpendAnalysis(),
    mockApi.getSourcingAnalytics(),
    mockApi.getInventoryValuation(),
    mockApi.listShipments(),
    mockApi.listRfqs(),
    mockApi.listPurchaseOrders(),
    mockApi.listDocuments(),
  ]);

  const months = spend.byMonth;
  const current = months[months.length - 1];
  const previous = months[months.length - 2];
  const delta = current && previous && previous.spend ? ((current.spend - previous.spend) / previous.spend) * 100 : 0;
  const topSupplier = spend.bySupplier[0];
  const openRfqs = rfqs.filter((r) => r.status !== "closed" && r.status !== "draft");
  const awaiting = openRfqs.filter((r) => r.responses.length === 0);
  const openOrders = orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled");
  const activeShipments = shipments.filter((s) => s.status !== "delivered");
  const exceptions = shipments.filter((s) => s.status === "exception");
  const expiringDocs = documents.filter(
    (d) => d.expiresAt && new Date(d.expiresAt).getTime() - Date.now() < 1000 * 60 * 60 * 24 * 60,
  );

  const sections: ProcurementSummarySection[] = [
    {
      title: "Spend",
      body: `Committed spend stands at ${formatCurrency(spend.totalSpend)}, averaging ${formatCurrency(spend.avgMonthlySpend)} a month. ${
        current && previous
          ? `${current.month} is ${delta >= 0 ? "up" : "down"} ${formatPercent(Math.abs(delta))} on ${previous.month}.`
          : ""
      }${topSupplier ? ` ${topSupplier.supplierName} is your largest supplier at ${formatCurrency(topSupplier.spend)}.` : ""}`,
      href: "/reports",
      linkLabel: "Spend report",
      tone: delta > 15 ? "warning" : "neutral",
    },
    {
      title: "Sourcing",
      body: `${openRfqs.length} RFQs are live with a ${formatPercent(sourcing.responseRate)} response rate, and negotiated pricing has saved ${formatCurrency(sourcing.totalSavings)} against target so far.${
        awaiting.length ? ` ${awaiting.length} RFQ(s) have had no responses at all — chase those suppliers.` : ""
      }`,
      href: "/rfqs",
      linkLabel: "Open RFQs",
      tone: awaiting.length ? "warning" : "positive",
    },
    {
      title: "Orders and delivery",
      body: `${openOrders.length} purchase orders worth ${formatCurrency(openOrders.reduce((sum, o) => sum + o.totalPrice, 0))} are open, with ${activeShipments.length} shipment(s) still in transit.${
        exceptions.length ? ` ${exceptions.length} shipment(s) are flagged as an exception and need attention today.` : ""
      }`,
      href: "/shipments",
      linkLabel: "Track shipments",
      tone: exceptions.length ? "warning" : "neutral",
    },
    {
      title: "Inventory",
      body: `Stock is valued at ${formatCurrency(valuation.totalValue)} across ${valuation.byCategory.length} categories.${
        valuation.lowStockCount
          ? ` ${valuation.lowStockCount} item(s) are at or below reorder point — ${valuation.lowStock
              .slice(0, 3)
              .map((i) => i.name)
              .join(", ")}.`
          : " No items are below their reorder point."
      }`,
      href: "/inventory",
      linkLabel: "Review inventory",
      tone: valuation.lowStockCount ? "warning" : "positive",
    },
  ];

  if (expiringDocs.length) {
    sections.push({
      title: "Compliance",
      body: `${expiringDocs.length} document(s) expire within 60 days, including ${expiringDocs
        .slice(0, 3)
        .map((d) => d.name)
        .join(", ")}. Request renewals before they lapse.`,
      href: "/documents",
      linkLabel: "Open documents",
      tone: "warning",
    });
  }

  const headline = exceptions.length
    ? "Delivery exceptions need attention today; spend and sourcing are otherwise on track."
    : awaiting.length
      ? "Sourcing needs a nudge — several RFQs are sitting without responses."
      : "Procurement is running to plan across spend, sourcing and delivery.";

  return { generatedAt: nowIso(), headline, sections };
}
