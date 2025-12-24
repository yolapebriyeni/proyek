export function exportToCSV(data: any[], filename: string) {
  const headers = Object.keys(data[0] || {})
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header]
          if (typeof value === "string" && value.includes(",")) {
            return `"${value}"`
          }
          return value
        })
        .join(","),
    ),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", `${filename}.csv`)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function exportToPDF(htmlContent: string, filename: string) {
  const printWindow = window.open("", "", "height=600,width=800")
  if (!printWindow) return

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${filename}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 20px;
            color: #333;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
          }
          th {
            background-color: #f5f5f5;
            font-weight: bold;
          }
          h1, h2 {
            color: #333;
          }
          .summary {
            display: flex;
            gap: 20px;
            margin: 20px 0;
          }
          .summary-item {
            flex: 1;
            padding: 15px;
            background-color: #f9f9f9;
            border: 1px solid #ddd;
            border-radius: 4px;
          }
          .summary-label {
            font-size: 12px;
            color: #666;
            margin-bottom: 5px;
          }
          .summary-value {
            font-size: 24px;
            font-weight: bold;
            color: #333;
          }
          @media print {
            body {
              margin: 0;
            }
          }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
    </html>
  `)
  printWindow.document.close()
  printWindow.print()
}

export function generateReportHTML(
  title: string,
  summary: { label: string; value: string }[],
  tableData: any[],
  tableHeaders: string[],
): string {
  const summaryHTML = summary
    .map(
      (item) => `
    <div class="summary-item">
      <div class="summary-label">${item.label}</div>
      <div class="summary-value">${item.value}</div>
    </div>
  `,
    )
    .join("")

  const tableHTML = `
    <table>
      <thead>
        <tr>
          ${tableHeaders.map((header) => `<th>${header}</th>`).join("")}
        </tr>
      </thead>
      <tbody>
        ${tableData
          .map(
            (row) => `
          <tr>
            ${tableHeaders.map((header) => `<td>${row[header] || "-"}</td>`).join("")}
          </tr>
        `,
          )
          .join("")}
      </tbody>
    </table>
  `

  return `
    <h1>${title}</h1>
    <p>Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}</p>
    <div class="summary">
      ${summaryHTML}
    </div>
    ${tableHTML}
  `
}
