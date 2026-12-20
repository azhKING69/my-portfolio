import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getCustomResumeAsset, getResumeDocument } from "@/lib/data";

function toWinAnsi(text: string): string {
  return text
    .replace(/₹/g, "INR ")
    .replace(/→/g, "->")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/·/g, "|")
    .replace(/≤/g, "<=")
    .replace(/²/g, "^2")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function wrapText(
  text: string,
  maxWidth: number,
  measure: (s: string) => number
): string[] {
  const words = toWinAnsi(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (measure(next) <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function GET(req: Request) {
  const inline = new URL(req.url).searchParams.get("inline") === "1";
  const customAsset = await getCustomResumeAsset();

  if (customAsset?.dataBase64) {
    const fileBytes = Buffer.from(customAsset.dataBase64, "base64");
    return new NextResponse(fileBytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${
          inline ? "inline" : "attachment"
        }; filename="Azizul_Hoque_Resume.pdf"`,
      },
    });
  }

  const resume = await getResumeDocument();

  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 46;
  const maxWidth = pageWidth - margin * 2;

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const ensureSpace = (needed: number) => {
    if (y - needed < margin) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
  };

  const drawText = (
    text: string,
    size: number,
    bold = false,
    color = rgb(0.1, 0.1, 0.12),
    indent = 0
  ) => {
    if (!text.trim()) return;
    const font = bold ? fontBold : fontRegular;
    const lines = wrapText(text, maxWidth - indent, (s) =>
      font.widthOfTextAtSize(s, size)
    );
    const lineHeight = size * 1.38;
    for (const line of lines) {
      ensureSpace(lineHeight);
      page.drawText(line, {
        x: margin + indent,
        y,
        size,
        font,
        color,
      });
      y -= lineHeight;
    }
  };

  const drawSectionHeader = (title: string) => {
    y -= 6;
    ensureSpace(22);
    page.drawText(toWinAnsi(title.toUpperCase()), {
      x: margin,
      y,
      size: 9.5,
      font: fontBold,
      color: rgb(0.15, 0.38, 0.85),
    });
    y -= 5;
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: 0.6,
      color: rgb(0.82, 0.82, 0.85),
    });
    y -= 13;
  };

  drawText(resume.fullName, 18, true, rgb(0.08, 0.08, 0.1));
  if (resume.subtitle) {
    drawText(resume.subtitle, 10, false, rgb(0.32, 0.32, 0.36));
  }
  if (resume.contactLine) {
    drawText(resume.contactLine, 8.8, false, rgb(0.4, 0.4, 0.44));
  }
  if (resume.summary) {
    y -= 4;
    drawText(resume.summary, 9, false, rgb(0.25, 0.25, 0.28));
  }

  for (const section of resume.sections.filter((s) => s.visible)) {
    drawSectionHeader(section.title);
    for (const entry of section.entries) {
      const heading = entry.period
        ? `${entry.title} (${entry.period})`
        : entry.title;
      if (heading) {
        drawText(heading, 10, true);
      }
      if (entry.subtitle) {
        drawText(entry.subtitle, 9, false, rgb(0.28, 0.28, 0.32));
      }
      for (const bullet of entry.bullets) {
        drawText(`- ${bullet}`, 8.6, false, rgb(0.25, 0.25, 0.28), 10);
      }
      if (entry.footer) {
        drawText(entry.footer, 8.2, false, rgb(0.42, 0.42, 0.46));
      }
      y -= 4;
    }
  }

  const bytes = await pdfDoc.save();
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${
        inline ? "inline" : "attachment"
      }; filename="Azizul_Hoque_Resume.pdf"`,
    },
  });
}
