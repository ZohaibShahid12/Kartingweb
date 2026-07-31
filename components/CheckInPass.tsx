"use client";

import { useMemo } from "react";

function tokenCells(token: string) {
  const values = Array.from({ length: 121 }, (_, index) => {
    const code = token.charCodeAt(index % Math.max(token.length, 1)) || 37;
    return ((code * (index + 11) + index * 17) % 7) < 3;
  });
  const addFinder = (startRow: number, startColumn: number) => {
    for (let row = 0; row < 3; row += 1) for (let column = 0; column < 3; column += 1) values[(startRow + row) * 11 + startColumn + column] = row === 0 || row === 2 || column === 0 || column === 2 || (row === 1 && column === 1);
  };
  addFinder(0, 0); addFinder(0, 8); addFinder(8, 0);
  return values;
}

export default function CheckInPass({ reference, small = false }: { reference: string; small?: boolean }) {
  const cells = useMemo(() => tokenCells(reference), [reference]);
  return <div className={`checkin-pass ${small ? "checkin-pass-small" : ""}`} aria-label={`QR check-in pass for ${reference}`}>
    <div className="checkin-grid">{cells.map((filled, index) => <i className={filled ? "filled" : ""} key={index}/>)}</div>
    {!small && <div><span>Digital check-in pass</span><strong>{reference}</strong><small>Present this QR pass at Race Control.</small></div>}
  </div>;
}
