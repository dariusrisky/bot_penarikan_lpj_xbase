const dbfService = require('./services/dbfService.js');

async function test() {
    try {
        console.log('Getting the first supplier record to identify field names...');
        const suppliers = await dbfService.getSuppliers();
        if (suppliers && suppliers.length > 0) {
            console.log('First supplier record:', suppliers[0]);
        } else {
            console.log('No suppliers found.');
        }
    } catch (error) {
        console.error('Error during testing:', error);
    }
}

test();
