const reportHandler = require('./handlers/reportHandler.js');
const fs = require('fs');

const mockBot = {
    sendMessage: (chatId, message) => {
        console.log(`Message to chatId ${chatId}:`);
        console.log(message);
    },
    sendDocument: (chatId, filePath) => {
        console.log(`Sending document to chatId ${chatId}:`);
        console.log(`File path: ${filePath}`);
        return Promise.resolve();
    }
};

const chatId = 12345;
const supplierCode = 'SA000002';
const startDate = '20251001';
const endDate = '20251003';

async function test() {
    console.log(`Testing report generation for supplier ${supplierCode} from ${startDate} to ${endDate}`);
    await reportHandler.generateReportSuplier(mockBot, chatId, supplierCode, startDate, endDate);
}

test();