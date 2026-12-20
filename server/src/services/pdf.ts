import PDFDocument from "pdfkit";
import type { IQuotation } from "../models/Quotation";
import type { ISettings } from "../models/Settings";

const NAVY = "#0B2545";
const BLUE = "#1D6FB8";
const LIGHT = "#F1F7FC";
const MUTED = "#5B6B7C";
const BORDER = "#DDE8F2";

function inr(value: number): string {
  return `INR ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Math.round(value)
  )}`;
}

function formatDate(value: Date | string | undefined): string {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Builds a professional A4 quotation PDF and returns the PDFKit document
 * (call `.end()` on it after piping to the response).
 */
export function buildQuotationPdf(
  quotation: IQuotation,
  settings: ISettings
): PDFKit.PDFDocument {
  const doc = new PDFDocument({
    size: "A4",
    margin: 50,
    bufferPages: true,
    info: {
      Title: `Quotation ${quotation.quotationNo}`,
      Author: settings.businessName,
      Subject: "CCTV installation estimate",
    },
  });

  const pageWidth = doc.page.width;
  const left = 50;
  const right = pageWidth - 50;
  const contentWidth = right - left;

  // ---------- Header ----------
  doc.rect(0, 0, pageWidth, 118).fill(NAVY);

  // Brand mark
  doc.save();
  doc.translate(left, 32);
  doc.roundedRect(0, 0, 30, 30, 8).fill("#FFFFFF");
  doc.path("M15 6l7.5 3v5.4c0 5-3.2 8.8-7.5 10-4.3-1.2-7.5-5-7.5-10V9z").fill(NAVY);
  doc.circle(15, 14.8, 4.4).fill("#FFFFFF");
  doc.circle(15, 14.8, 2.5).fill(BLUE);
  doc.restore();

  doc
    .fillColor("#FFFFFF")
    .font("Helvetica-Bold")
    .fontSize(21)
    .text(settings.businessName.toUpperCase(), left + 42, 34, {
      characterSpacing: 1.2,
      width: contentWidth - 220,
    });
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor("#BFD7EE")
    .text(settings.tagline, left + 42, 62, { width: contentWidth - 220 });

  doc.fontSize(8).fillColor("#DCE9F5");
  const contactLines = [
    settings.address,
    [settings.phone, settings.email].filter(Boolean).join("  |  "),
  ].filter(Boolean);
  contactLines.forEach((line, index) => {
    doc.text(line, left, 84 + index * 11, { width: contentWidth, align: "right" });
  });

  // ---------- Quotation meta ----------
  doc.fillColor(NAVY).font("Helvetica-Bold").fontSize(16).text("QUOTATION", left, 142);
  doc.font("Helvetica").fontSize(9).fillColor(MUTED);
  doc.text(`Quotation No: ${quotation.quotationNo}`, left, 166);
  doc.text(`Date: ${formatDate(quotation.createdAt)}`, left, 179);
  doc.text(`Valid until: ${formatDate(quotation.validUntil)}`, left, 192);

  doc
    .font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(BLUE)
    .text("ESTIMATE SUMMARY", left, 166, { width: contentWidth, align: "right" });
  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(MUTED)
    .text(
      `${quotation.config.cameraQty} cameras · ${quotation.config.resolutionName} · ${quotation.config.recorderName} · ${quotation.config.storageName}`,
      left,
      180,
      { width: contentWidth, align: "right" }
    );

  // ---------- Customer ----------
  const boxY = 218;
  doc.roundedRect(left, boxY, contentWidth, 82, 8).fill(LIGHT);
  doc
    .fillColor(BLUE)
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .text("PREPARED FOR", left + 16, boxY + 13);
  doc
    .fillColor(NAVY)
    .font("Helvetica-Bold")
    .fontSize(11)
    .text(quotation.customer.name, left + 16, boxY + 27);
  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(MUTED)
    .text(
      [quotation.customer.mobile, quotation.customer.email].filter(Boolean).join("  ·  "),
      left + 16,
      boxY + 43
    );
  if (quotation.customer.address) {
    doc.text(quotation.customer.address, left + 16, boxY + 56, {
      width: contentWidth - 32,
      height: 22,
      ellipsis: true,
    });
  }

  // ---------- Items table ----------
  let y = boxY + 104;
  const colQty = 370;
  const colRate = 440;
  const colAmount = right - 10;

  function tableHeader(): void {
    doc.rect(left, y, contentWidth, 22).fill(NAVY);
    doc.fillColor("#FFFFFF").font("Helvetica-Bold").fontSize(8);
    doc.text("DESCRIPTION", left + 10, y + 7);
    doc.text("QTY", colQty - 30, y + 7, { width: 36, align: "right" });
    doc.text("RATE", colRate - 50, y + 7, { width: 60, align: "right" });
    doc.text("AMOUNT", colAmount - 70, y + 7, { width: 70, align: "right" });
    y += 30;
  }

  function ensureSpace(height: number): void {
    if (y + height > 700) {
      doc.addPage();
      y = 60;
      tableHeader();
    }
  }

  tableHeader();

  quotation.items.forEach((item, index) => {
    ensureSpace(34);
    if (index % 2 === 1) {
      doc.rect(left, y - 4, contentWidth, 32).fill("#F8FBFE");
    }
    doc.fillColor(NAVY).font("Helvetica-Bold").fontSize(9).text(item.label, left + 10, y, {
      width: 280,
      ellipsis: true,
    });
    doc.fillColor(MUTED).font("Helvetica").fontSize(7.5).text(item.detail || "", left + 10, y + 11, {
      width: 280,
      ellipsis: true,
    });
    doc.fillColor(NAVY).font("Helvetica").fontSize(8.5);
    doc.text(String(item.qty), colQty - 30, y, { width: 36, align: "right" });
    doc.text(inr(item.unitPrice), colRate - 50, y, { width: 60, align: "right" });
    doc
      .font("Helvetica-Bold")
      .text(inr(item.amount), colAmount - 70, y, { width: 70, align: "right" });
    y += 26;
    doc
      .moveTo(left, y - 6)
      .lineTo(right, y - 6)
      .strokeColor(BORDER)
      .lineWidth(0.5)
      .stroke();
  });

  // ---------- Totals ----------
  ensureSpace(110);
  y += 8;
  const totalsX = 330;
  const totalsWidth = right - totalsX;

  function totalRow(label: string, value: string, bold = false): void {
    doc
      .fillColor(bold ? NAVY : MUTED)
      .font(bold ? "Helvetica-Bold" : "Helvetica")
      .fontSize(9)
      .text(label, totalsX, y, { width: 100 });
    doc
      .fillColor(NAVY)
      .font(bold ? "Helvetica-Bold" : "Helvetica")
      .text(value, totalsX + 100, y, { width: totalsWidth - 100, align: "right" });
    y += 17;
  }

  totalRow(quotation.taxIncluded ? "Taxable value" : "Subtotal", inr(quotation.subtotal));
  totalRow(
    quotation.taxIncluded
      ? `GST included (${quotation.taxPercent}%)`
      : `GST (${quotation.taxPercent}%)`,
    inr(quotation.taxAmount)
  );

  y += 3;
  doc.rect(totalsX, y, totalsWidth, 30).fill(NAVY);
  doc.fillColor("#FFFFFF").font("Helvetica-Bold").fontSize(10).text("Grand Total", totalsX + 10, y + 10);
  doc.text(inr(quotation.total), totalsX + 100, y + 10, {
    width: totalsWidth - 110,
    align: "right",
  });
  y += 44;

  // ---------- Notes ----------
  doc
    .roundedRect(left, y, contentWidth, 34, 6)
    .fill("#FFF8E8")
    .strokeColor("#F0DFB5")
    .lineWidth(0.5)
    .stroke();
  doc
    .fillColor("#7A5B11")
    .font("Helvetica-Oblique")
    .fontSize(7.8)
    .text(
      "Note: Final quotation may vary depending on site inspection, cable length, installation complexity and actual requirements.",
      left + 10,
      y + 10,
      { width: contentWidth - 20 }
    );
  y += 46;

  // ---------- Terms ----------
  doc.fillColor(NAVY).font("Helvetica-Bold").fontSize(9).text("Terms & Conditions", left, y);
  y += 15;
  doc.font("Helvetica").fontSize(7.5).fillColor(MUTED);
  const terms = settings.terms.length
    ? settings.terms
    : [
        `This quotation is valid for ${quotation.validityDays} days from the date of issue.`,
        "Prices are indicative and subject to a physical site inspection.",
        "GST is charged as applicable. Payment terms: 50% advance, balance on completion.",
        "Warranty is as per the manufacturer's policy. Cabling work carries a 1 year service warranty.",
      ];
  terms.slice(0, 8).forEach((term, index) => {
    doc.text(`${index + 1}. ${term}`, left, y, { width: contentWidth });
    y = doc.y + 3;
  });

  // ---------- Footer on every page ----------
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    const footerY = doc.page.height - 46;
    doc
      .moveTo(left, footerY - 8)
      .lineTo(right, footerY - 8)
      .strokeColor(BORDER)
      .lineWidth(0.5)
      .stroke();
    doc
      .fillColor(MUTED)
      .font("Helvetica")
      .fontSize(7)
      .text(
        `${settings.businessName} · ${settings.phone} · ${settings.email}`,
        left,
        footerY,
        { width: contentWidth - 90 }
      );
    doc.text(`Page ${i + 1} of ${range.count}`, right - 90, footerY, {
      width: 90,
      align: "right",
    });
  }

  return doc;
}
