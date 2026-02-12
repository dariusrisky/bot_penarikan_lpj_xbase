const _ = require("lodash");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const dbfService = require("../services/dbfService");
const salesService = require("../services/salesService");
const pdfGenerator = require("../utils/pdfGenerator");
const { fields } = require("../index");
const { type } = require("os");

const getSupplier = async (supplierCode) => {
  const suppliers = await dbfService.getSuppliers();
  const supplier = _.find(
    suppliers,
    (s) => s.CODE.trim().toLowerCase() === supplierCode.toLowerCase()
  );
  if (!supplier) {
    throw new Error(`Supplier with code "${supplierCode}" not found.`);
  }
  return supplier;
};

const getItem = async (supplierCode) => {
  const inventory = await dbfService.getInventory();
  return _.filter(
    inventory,
    (item) => item.CODE.trim().toLowerCase() === supplierCode.toLowerCase()
  );
};

const getSupplierItems = async (supplierCode) => {
  const inventory = await dbfService.getInventory();
  return _.filter(
    inventory,
    (item) => item.SUPCODE.trim().toLowerCase() === supplierCode.toLowerCase()
  );
};

const getDeptItems = async (deptCode) => {
  const inventory = await dbfService.getInventory();
  return _.filter(inventory, (item) => item.DEPNO == deptCode);
};

const generateReportItems = async (
  bot,
  chatId,
  itemcode,
  startDate,
  endDate
) => {
  try {
    await bot.sendMessage(chatId, "Generating report suplier, please wait...");
    const item = await getItem(itemcode);

    const { salesByDate, globalTotal, globalQty } =
      await salesService.getSalesDataForReport(item, startDate, endDate);
    const doc = new PDFDocument({
      layout: "portrait",
      size: "A4",
      margins: { top: 20, bottom: 20, left: 72, right: 72 },
    });
    const reportPath = path.resolve(
      process.cwd(),
      `./${itemcode}_${startDate}_${endDate}.pdf`
    );
    const stream = fs.createWriteStream(reportPath);
    doc.pipe(stream);

    const lastPageNum = pdfGenerator.generateDetailedReportPage(
      doc,
      item,
      startDate,
      endDate,
      salesByDate,
      globalQty,
      globalTotal
    );
    pdfGenerator.generateSummaryPage(
      doc,
      item,
      startDate,
      endDate,
      salesByDate,
      globalTotal,
      lastPageNum
    );

    doc.end();

    stream.on("finish", () => {
      bot
        .sendDocument(chatId, reportPath)
        .then(() => {
          fs.unlink(reportPath, (err) => {
            if (err) console.error("Error deleting report file:", err);
          });
        })
        .catch((err) => {
          console.error("Error sending document:", err);
          fs.unlink(reportPath, (unlinkErr) => {
            if (unlinkErr)
              console.error(
                "Error deleting report file after send failure:",
                unlinkErr
              );
          });
        });
    });
  } catch (error) {
    console.error("An error occurred while generating the report:", error);
    await bot.sendMessage(
      chatId,
      error.message || "An error occurred while generating the report."
    );
  }
};

const generateReportSuplier = async (
  bot,
  chatId,
  supplierCode,
  startDate,
  endDate
) => {
  try {
    await bot.sendMessage(chatId, "Generating report suplier, please wait...");
    const supplier = await getSupplier(supplierCode);
    const supplierItems = await getSupplierItems(supplierCode);

    const { salesByDate, globalTotal, globalQty } =
      await salesService.getSalesDataForReport(
        supplierItems,
        startDate,
        endDate
      );

    const doc = new PDFDocument({
      layout: "portrait",
      size: "A4",
      margins: { top: 20, bottom: 20, left: 72, right: 72 },
    });
    const reportPath = path.resolve(
      process.cwd(),
      `./${supplierCode}_${startDate}_${endDate}.pdf`
    );
    const stream = fs.createWriteStream(reportPath);
    doc.pipe(stream);

    const lastPageNum = pdfGenerator.generateDetailedReportPage(
      doc,
      supplier,
      startDate,
      endDate,
      salesByDate,
      globalQty,
      globalTotal
    );
    pdfGenerator.generateSummaryPage(
      doc,
      supplier,
      startDate,
      endDate,
      salesByDate,
      globalTotal,
      lastPageNum
    );

    doc.end();

    stream.on("finish", () => {
      bot
        .sendDocument(chatId, reportPath)
        .then(() => {
          fs.unlink(reportPath, (err) => {
            if (err) console.error("Error deleting report file:", err);
          });
        })
        .catch((err) => {
          console.error("Error sending document:", err);
          fs.unlink(reportPath, (unlinkErr) => {
            if (unlinkErr)
              console.error(
                "Error deleting report file after send failure:",
                unlinkErr
              );
          });
        });
    });
  } catch (error) {
    console.error("An error occurred while generating the report:", error);
    await bot.sendMessage(
      chatId,
      error.message || "An error occurred while generating the report."
    );
  }
};

const generateReportDept = async (bot, chatId, depno, startDate, endDate) => {
  try {
    await bot.sendMessage(chatId, "Sedang membuat laporan...");

    const depItem = await getDeptItems(depno);

    if (!depItem || depItem.length === 0) {
      await bot.sendMessage(chatId, "Tidak ada item di departemen tersebut.");
      return;
    }

    const { salesByDate, globalTotal, globalQty } =
      await salesService.getSalesDataForReport(depItem, startDate, endDate);

    const doc = new PDFDocument({
      layout: "portrait",
      size: "A4",
      margins: { top: 20, bottom: 20, left: 72, right: 72 },
    });
    const reportPath = path.resolve(
      process.cwd(),
      `./${depno}_${startDate}_${endDate}.pdf`
    );
    const stream = fs.createWriteStream(reportPath);
    doc.pipe(stream);

    const lastPageNum = pdfGenerator.generateDetailedReportPage(
      doc,
      depno,
      startDate,
      endDate,
      salesByDate,
      globalQty,
      globalTotal
    );

    pdfGenerator.generateSummaryPage(
      doc,
      depno,
      startDate,
      endDate,
      salesByDate,
      globalTotal,
      lastPageNum
    );

    doc.end();

    stream.on("finish", async () => {
      try {
        await bot.sendDocument(chatId, reportPath);
      } catch (err) {
        console.error("Error sending document:", err);
      } finally {
        fs.unlink(reportPath, (unlinkErr) => {
          if (unlinkErr) {
            console.error("Error deleting report file:", unlinkErr);
          }
        });
      }
    });

    stream.on("error", (err) => {
      console.error("Error writing PDF:", err);
      bot.sendMessage(chatId, "Gagal membuat file PDF.");
    });
  } catch (error) {
    console.error("An error occurred while generating the report:", error);
    await bot.sendMessage(
      chatId,
      error.message || "An error occurred while generating the report."
    );
  }
};

module.exports = { generateReportDept, generateReportSuplier, getDeptItems, generateReportItems };
