import React from 'react';

const ReceiptRow = ({ label, value }) => (
    <div className="flex justify-between items-center text-sm py-2">
        <span className="text-slate-500">{label}</span>
        <span className="font-semibold text-slate-700">{value}</span>
    </div>
);

export default ReceiptRow;
