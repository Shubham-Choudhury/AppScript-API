
/************************************************************
 * EXCEL TO JSON REST API
 * Backend: Google Apps Script
 * Database: Google Sheets
 * Method: GET only
 ************************************************************/

// ================= CONFIGURATION =================

const CONFIG = {
  SPREADSHEET_ID: "YOUR_SPREADSHEET_ID",

  DEFAULT_SHEET: "Sheet1",

  DEFAULT_PAGE_SIZE: 100,

  MAX_PAGE_SIZE: 500,

  // Set false to prevent listing sheet names publicly.
  ALLOW_SHEET_LIST: true
};


// ================= MAIN API HANDLER =================

function doGet(e) {

  try {

    // Validate request
    if (!e || !e.parameter) {
      return errorResponse(
        "INVALID_REQUEST",
        "Invalid request parameters."
      );
    }

    const params = e.parameter;

    // List available sheets
    if (params.action === "sheets") {

      if (!CONFIG.ALLOW_SHEET_LIST) {
        return errorResponse(
          "FORBIDDEN",
          "Sheet listing is disabled."
        );
      }

      return getSheetList();

    }

    // Select sheet
    const sheetName =
      params.sheet || CONFIG.DEFAULT_SHEET;

    if (typeof sheetName !== "string" ||
        sheetName.trim() === "") {

      return errorResponse(
        "INVALID_SHEET",
        "Sheet name cannot be empty."
      );

    }

    // Read spreadsheet
    const spreadsheet = SpreadsheetApp.openById(
      CONFIG.SPREADSHEET_ID
    );

    const sheet = spreadsheet.getSheetByName(sheetName);

    if (!sheet) {
      return errorResponse(
        "SHEET_NOT_FOUND",
        "The requested sheet does not exist.",
        { requestedSheet: sheetName }
      );
    }

    // Read data
    const values = sheet.getDataRange().getValues();

    if (values.length === 0 ||
        values.every(row => row.every(cell => cell === ""))) {

      return successResponse([], {
        sheet: sheetName,
        totalRecords: 0,
        page: 1,
        limit: 0,
        totalPages: 0
      });

    }

    // Validate headers
    if (values.length < 1) {
      return errorResponse(
        "INVALID_DATA",
        "Spreadsheet does not contain headers."
      );
    }

    const headers = createHeaders(values[0]);

    // Convert rows into JSON
    const records = values.slice(1)
      .filter(row =>
        row.some(cell => cell !== "" && cell !== null)
      )
      .map(row => {

        const record = {};

        headers.forEach((header, index) => {

          record[header] = normalizeValue(
            row[index]
          );

        });

        return record;

      });

    // Pagination validation
    const page = parsePositiveInteger(
      params.page,
      1,
      "page"
    );

    const limit = parsePositiveInteger(
      params.limit,
      CONFIG.DEFAULT_PAGE_SIZE,
      "limit"
    );

    if (page === null || limit === null) {
      return errorResponse(
        "INVALID_PAGINATION",
        "Page and limit must be positive integers."
      );
    }

    if (limit > CONFIG.MAX_PAGE_SIZE) {
      return errorResponse(
        "LIMIT_EXCEEDED",
        "Maximum records per request is " +
          CONFIG.MAX_PAGE_SIZE
      );
    }

    // Calculate pagination
    const totalRecords = records.length;

    const totalPages = Math.ceil(
      totalRecords / limit
    );

    const startIndex = (page - 1) * limit;

    const paginatedData = records.slice(
      startIndex,
      startIndex + limit
    );

    // Return JSON
    return successResponse(paginatedData, {

      sheet: sheetName,

      totalRecords: totalRecords,

      page: page,

      limit: limit,

      totalPages: totalPages,

      returnedRecords: paginatedData.length,

      hasNextPage: page < totalPages,

      hasPreviousPage: page > 1

    });

  } catch (error) {

    // Log actual error for debugging
    console.error(error.stack || error.message || error);

    return errorResponse(
      "INTERNAL_SERVER_ERROR",
      "An unexpected server error occurred."
    );

  }

}


// ================= HEADER PROCESSING =================

function createHeaders(headerRow) {

  const used = {};

  return headerRow.map((value, index) => {

    let header = String(value).trim();

    if (!header) {
      header = "column_" + (index + 1);
    }

    // Make duplicate headers unique
    const base = header;

    let counter = 2;

    while (used[header]) {
      header = base + "_" + counter;
      counter++;
    }

    used[header] = true;

    return header;

  });

}


// ================= VALUE CONVERSION =================

function normalizeValue(value) {

  if (value instanceof Date) {

    if (isNaN(value.getTime())) {
      return null;
    }

    return value.toISOString();

  }

  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value === "number" && !isFinite(value)) {
    return null;
  }

  return value;

}


// ================= PAGINATION VALIDATION =================

function parsePositiveInteger(value, defaultValue, name) {

  if (value === undefined || value === "") {
    return defaultValue;
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 1) {

    return null;

  }

  return parsed;

}


// ================= SHEET LIST =================

function getSheetList() {

  try {

    const spreadsheet = SpreadsheetApp.openById(
      CONFIG.SPREADSHEET_ID
    );

    const sheets = spreadsheet.getSheets().map(sheet => ({
      name: sheet.getName(),
      rows: sheet.getLastRow(),
      columns: sheet.getLastColumn()
    }));

    return successResponse(sheets, {
      totalSheets: sheets.length
    });

  } catch (error) {

    console.error(error.stack || error.message || error);

    return errorResponse(
      "SHEET_LIST_ERROR",
      "Unable to retrieve sheet information."
    );

  }

}


// ================= SUCCESS RESPONSE =================

function successResponse(data, meta = {}) {

  const response = {

    success: true,

    data: data,

    meta: meta,

    timestamp: new Date().toISOString()

  };

  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);

}


// ================= ERROR RESPONSE =================

function errorResponse(code, message, details = {}) {

  const response = {

    success: false,

    error: {

      code: code,

      message: message,

      details: details

    },

    timestamp: new Date().toISOString()

  };

  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);

}
