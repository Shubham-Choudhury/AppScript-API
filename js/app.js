const tableBody = document.getElementById("tableBody");
const statusElement = document.getElementById("status");
const loadingElement = document.getElementById("loading");
const errorElement = document.getElementById("error");


async function loadData(page = 1) {

    loadingElement.hidden = false;
    errorElement.hidden = true;
    statusElement.textContent = "Loading data...";

    tableBody.innerHTML = "";

    try {

        const result = await api.getData(
            CONFIG.DEFAULT_SHEET,
            page,
            CONFIG.PAGE_SIZE
        );

        const records = result.data;

        if (!records || records.length === 0) {

            statusElement.textContent = "No records found.";

            return;

        }

        // Generate table headers
        const headers = Object.keys(records[0]);

        const headerRow = document.createElement("tr");

        headers.forEach(header => {

            const th = document.createElement("th");
            th.textContent = header;

            headerRow.appendChild(th);

        });

        // Add headers to table
        const tableHead = document.getElementById("tableHead");

        tableHead.replaceChildren(headerRow);

        // Generate table rows
        records.forEach(record => {

            const tr = document.createElement("tr");

            headers.forEach(header => {

                const td = document.createElement("td");

                const value = record[header];

                td.textContent =
                    value === null || value === undefined
                    ? ""
                    : String(value);

                tr.appendChild(td);

            });

            tableBody.appendChild(tr);

        });

        statusElement.textContent =
            `Showing ${result.meta.returnedRecords} of ` +
            `${result.meta.totalRecords} records.`;

        console.log("API Response:", result);

    } catch (error) {

        console.error("API Error:", error);

        errorElement.textContent =
            `${error.code}: ${error.message}`;

        errorElement.hidden = false;

        statusElement.textContent = "Failed to load data.";

    } finally {

        loadingElement.hidden = true;

    }

}


// Initialize application
document.addEventListener("DOMContentLoaded", () => {
    loadData();
});
