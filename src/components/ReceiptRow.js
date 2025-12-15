import React from 'react';

const ReceiptRow = ({ label, value }) => (
    <div className="flex justify-between items-center text-sm">
        <span className="text-gray-400">{label}</span>
        <span className="font-semibold text-gray-200">{value}</span>
    </div>
);

export default ReceiptRow;
