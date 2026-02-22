const Parser = require('node-dbf').default;
const path = require('path');

// const dbfFilePath = './resource/';
// const dbfFilePath = '/home/iky/Desktop/kerja';
const dbfFilePath = '/home/riskyramdani/code/bot_penarikan_lpj_xbase/resources/';
// const dbfFilePath = '/home/iky/Desktop/kerja/eodkasir2025/';

const readDbfFile = (fileName) => {
    return new Promise((resolve, reject) => {
        const parser = new Parser(path.join(dbfFilePath, fileName));
        const records = [];

        parser.on('record', (record) => {
            records.push(record);
        });

        parser.on('end', () => {
            resolve(records);
        });

        parser.on('error', (err) => {
            reject(err);
        });

        parser.parse();
    });
};


module.exports = {
    getSuppliers: () => readDbfFile('sup.dbf'),
    getInventory: () => readDbfFile('inv.dbf'),
    // getSalesData: (fileName) => readDbfFile(path.join('eodkasir2026', fileName)),
    getSalesData: (fileName) => readDbfFile(path.join('EOD', fileName)),
};