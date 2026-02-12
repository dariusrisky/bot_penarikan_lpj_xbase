const dayjs = require("dayjs");
const _ = require("lodash");
const dbfService = require("./dbfService");
const { file } = require("pdfkit");

const processSalesData = (
  salesData,
  supplierItems,
  salesByDate,
  formattedDate
) => {
  const supplierItemCodes = _.map(supplierItems, "CODE");

  const validSales = _.filter(
    salesData,
    (sale) =>
      (sale.FLAG === "PLU" || sale.FLAG === "RTN") &&
      supplierItemCodes.includes(sale.CODE)
  );

  validSales.forEach((sale) => {
    const item = _.find(supplierItems, { CODE: sale.CODE });
    const itemName = item ? item.DESC1 : "Unknown";

    const isReturn = sale.FLAG === "RTN";

    const itemQty = isReturn ? -Math.abs(sale.QTY) : sale.QTY;
    const itemTotal = isReturn
      ? -Math.abs(sale.PRICE * sale.QTY)
      : sale.PRICE * sale.QTY;

    if (!salesByDate[formattedDate].items[sale.CODE]) {
      salesByDate[formattedDate].items[sale.CODE] = {
        name: itemName,
        price: Math.abs(sale.PRICE),
        qty: 0,
        total: 0,
      };
    }

    salesByDate[formattedDate].items[sale.CODE].qty += itemQty;
    salesByDate[formattedDate].items[sale.CODE].total += itemTotal;
    salesByDate[formattedDate].dailyTotal += itemTotal;
    salesByDate[formattedDate].dailyQty += itemQty;
  });
};

const getSalesDataForReport = async (supplierItems, startDate, endDate) => {
  const salesByDate = {};
  let globalTotal = 0;
  let globalQty = 0;

  let currentDate = dayjs(startDate, "YYYYMMDD");
  const lastDate = dayjs(endDate, "YYYYMMDD");

  while (currentDate.isBefore(lastDate) || currentDate.isSame(lastDate)) {
    const formattedDate = currentDate.format("DD/MM/YYYY");
    salesByDate[formattedDate] = { items: {}, dailyTotal: 0, dailyQty: 0 };
    const monthDay = currentDate.format("MMDD");

    for (let i = 1; i <= 3; i++) {
      const cashierId = i.toString().padStart(2, "0");
      const fileName = `CP${cashierId}${monthDay}.DBF`;
      try {
        const salesData = await dbfService.getSalesData(fileName);
        if (!salesData) continue;
        processSalesData(salesData, supplierItems, salesByDate, formattedDate);
      } catch (error) {
        if (error.code !== "ENOENT") {
          console.error(`Error processing file ${fileName}:`, error);
        }
      }
    }

    globalTotal += salesByDate[formattedDate].dailyTotal;
    globalQty += salesByDate[formattedDate].dailyQty;
    currentDate = currentDate.add(1, "day");
  }

  return { salesByDate, globalTotal, globalQty };
};

module.exports = { getSalesDataForReport };
