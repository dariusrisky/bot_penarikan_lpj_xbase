const dayjs = require("dayjs");
const rupiah = (n) => n.toLocaleString("id-ID", { maximumFractionDigits: 0 });

const generateDetailedReportPage = (
  doc,
  supplier,
  startDate,
  endDate,
  salesByDate,
  globalQty,
  globalTotal
) => {
  let pageNum = 1;
  const pageHeader = () => {
    if (!supplier.DESC) {
      const itemname = supplier.map((i) => i.DESC1);
      doc.fontSize(10).text(`${itemname}`, doc.page.margins.left, 50);
    } else doc.fontSize(10).text(`${supplier.DESC}`, doc.page.margins.left, 50);

    doc.fontSize(12).text("LAPORAN PENJUALAN HARIAN", { align: "center" });
    doc.fontSize(10).text(`${startDate} - ${endDate}`, { align: "center" });
    doc.text(
      `Halaman: ${pageNum}`,
      doc.page.width - doc.page.margins.right - 50,
      50,
      { width: 50, align: "right" }
    );
    doc.moveDown(2);
  };

  pageHeader();

  let y = 120;

  for (const date in salesByDate) {
    if (y > 700) {
      doc.addPage();
      pageNum++;
      pageHeader();
      y = 120;
    }

    doc.fontSize(10).text(date, doc.page.margins.left, y, { underline: true });
    y += 15;

    if (salesByDate[date].dailyQty > 0) {
      const tableTop = y;
      doc.fontSize(8).text("Item Code", 50, tableTop);
      doc.text("Description", 150, tableTop);
      doc.text("Qty", 350, tableTop, { width: 50, align: "right" });
      doc.text("Price", 400, tableTop, { width: 50, align: "right" });
      doc.text("Total", 450, tableTop, { width: 50, align: "right" });
      y = tableTop + 15;

      for (const itemCode in salesByDate[date].items) {
        if (y > 720) {
          doc.addPage();
          pageNum++;
          pageHeader();
          y = 120;
        }
        const item = salesByDate[date].items[itemCode];
        const startY = y;
        doc.fontSize(8).text(itemCode, 50, y, { width: 90 });
        doc.text(item.name, 150, y, { width: 190 });
        const endY = doc.y;
        doc.text(item.qty, 350, startY, { width: 50, align: "right" });
        doc.text(rupiah(item.price), 400, startY, {
          width: 50,
          align: "right",
        });
        doc.text(rupiah(item.total), 450, startY, {
          width: 50,
          align: "right",
        });
        y = Math.max(y + 15, endY + 5);
      }
      doc.fontSize(8).text(`Total Sales`, 150, y);
      doc.text(rupiah(salesByDate[date].dailyQty), 350, y, {
        width: 50,
        align: "right",
      });
      doc.text(rupiah(salesByDate[date].dailyTotal), 450, y, {
        width: 50,
        align: "right",
      });
      y += 20;
    } else {
      doc.fontSize(8).text("No sales on this day.", 50, y);
      y += 20;
    }
  }

  if (y > 650) {
    doc.addPage();
    pageNum++;
    pageHeader();
    y = 120;
  }

  // # Dalam tahap development

  doc.fontSize(8).text("TOTAL KESELURUHAN:", 50, y, { align: "center" });
  doc.text(rupiah(globalQty), 350, y, { width: 50, align: "right" });
  doc.text(`Rp. ${rupiah(globalTotal)}`, 450, y, {  align: "left" });
  y += 15;
  doc
    .fontSize(8)
    .text(`Tgl. cetak: ${dayjs().format("DD MMMM YYYY HH:mm:ss")}`, 50, y, {
      align: "center",
    });

  return pageNum;
};

const generateSummaryPage = (
  doc,
  supplier,
  startDate,
  endDate,
  salesByDate,
  globalTotal,
  pageNum
) => {
  doc.addPage();
  const summaryPageNum = pageNum + 1;

  doc.fontSize(10).text(`${supplier.DESC}`, doc.page.margins.left, 50);
  doc.fontSize(12).text("RANGKUMAN PENJUALAN HARIAN", { align: "center" });
  doc.fontSize(10).text(`${startDate} - ${endDate}`, { align: "center" });
  doc.text(
    `Halaman: ${summaryPageNum}`,
    doc.page.width - doc.page.margins.right - 50,
    50,
    { width: 50, align: "right" }
  );

  doc.moveDown(2);

  const dates = Object.keys(salesByDate);
  const mid = Math.ceil(dates.length / 2);
  const firstHalf = dates.slice(0, mid);
  const secondHalf = dates.slice(mid);

  let y = 120;

  doc.fontSize(10).text("Tanggal", 50, y, { width: 120 });
  doc.text("Nominal", 180, y, { width: 90, align: "right" });

  doc.text("Tanggal", 300, y, { width: 120 });
  doc.text("Nominal", 430, y, { width: 120, align: "right" });

  y += 20;

  for (let i = 0; i < mid; i++) {
    const date1 = firstHalf[i];
    if (date1) {
      doc.text(date1, 50, y, { width: 120 });
      doc.text(rupiah(salesByDate[date1].dailyTotal), 180, y, {
        width: 90,
        align: "right",
      });
    }

    const date2 = secondHalf[i];
    if (date2) {
      doc.text(date2, 300, y, { width: 120 });
      doc.text(rupiah(salesByDate[date2].dailyTotal), 430, y, {
        width: 120,
        align: "right",
      });
    }

    y += 15;
  }

  y += 25;

  doc.fontSize(12).text("TOTAL KESELURUHAN:", 300, y, {
    width: 180,
    align: "left",
  });

  doc.text(`Rp. ${rupiah(globalTotal)}`, 480, y, {
    width: 80,
    align: "right",
  });

  y += 20;

  doc
    .fontSize(8)
    .text(`Tgl. cetak: ${dayjs().format("DD MMMM YYYY HH:mm:ss")}`, 300, y, {
      width: 270,
      align: "left",
    });
};

module.exports = {
  generateDetailedReportPage,
  generateSummaryPage,
};
